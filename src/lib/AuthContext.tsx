"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User, signOut as firebaseSignOut } from "firebase/auth";
import { auth, db } from "./firebase";
import { useRouter } from "next/navigation";
import AppLoading from "@/components/AppLoading";

interface UserDocument {
    mode?: string;
    username?: string;
    name?: string;
    trustScore?: number;
    [key: string]: unknown;
}

interface AuthContextType {
    user: User | null;
    userMode: string;
    userData: UserDocument | null;
    loading: boolean;
    signOut: () => Promise<void>;
    updateUserMode: (mode: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [userMode, setUserMode] = useState<string>("explorer");
    const [userData, setUserData] = useState<UserDocument | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const timeout = setTimeout(() => {
            setLoading(false);
            console.warn("Firebase Auth timed out. Proceeding as unauthenticated.");
        }, 6000);

        let userUnsub: (() => void) | null = null;
        let active = true;
        const unsubscribe = onAuthStateChanged(
            auth,
            async (authUser) => {
                if (!active) return;
                if (userUnsub) userUnsub();
                userUnsub = null;
                setUser(authUser);
                setLoading(false);
                clearTimeout(timeout);

                if (authUser) {
                    const { doc, onSnapshot } = await import("firebase/firestore");
                    if (!active) return;
                    userUnsub = onSnapshot(doc(db, "users", authUser.uid), (docSnap) => {
                        if (docSnap.exists()) {
                            const data = docSnap.data() as UserDocument;
                            setUserMode(data.mode || "explorer");
                            setUserData(data);
                        } else {
                            setUserMode("explorer");
                            setUserData(null);
                        }
                    });
                } else {
                    setUserMode("explorer");
                    setUserData(null);
                }
            },
            (error) => {
                console.error("Firebase connection error:", error);
                clearTimeout(timeout);
                setLoading(false);
            }
        );

        return () => {
            active = false;
            clearTimeout(timeout);
            if (userUnsub) userUnsub();
            unsubscribe();
        };
    }, []);

    const signOut = async () => {
        await firebaseSignOut(auth);
        router.push("/");
    };

    const updateUserMode = async (mode: string) => {
        if (!user) return;
        try {
            const { doc, setDoc } = await import("firebase/firestore");
            await setDoc(doc(db, "users", user.uid), { mode }, { merge: true });
        } catch (error) {
            console.error("Failed to update user mode", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, userMode, userData, loading, signOut, updateUserMode }}>
            {loading ? <AppLoading /> : children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
