import { 
    collection, 
    query, 
    where, 
    getDocs, 
    serverTimestamp, 
    orderBy, 
    onSnapshot,
    doc,
    limit,
    runTransaction,
    writeBatch
} from "firebase/firestore";
import { db } from "./firebase";

export interface Chat {
    id: string;
    participants: string[];
    lastMessage?: string;
    lastMessageSender?: string;
    updatedAt: { toDate?: () => Date } | Date | number | string;
    // Metadata for UI (we'll fetch these based on uids)
    otherUser?: {
        name: string;
        username: string;
        id: string;
    };
}

export interface Message {
    id: string;
    senderId: string;
    text: string;
    createdAt?: { toMillis?: () => number; toDate?: () => Date; seconds?: number } | Date | number | string;
    timestamp?: { toMillis?: () => number; toDate?: () => Date; seconds?: number } | Date | number | string;
}

export function getMessageTime(message: Message) {
    const value = message.createdAt ?? message.timestamp;
    if (typeof value === "number") return value;
    if (typeof value === "string") {
        const parsed = Date.parse(value);
        return Number.isFinite(parsed) ? parsed : 0;
    }
    if (value instanceof Date) return value.getTime();
    if (value && typeof value.toMillis === "function") return value.toMillis();
    if (value && typeof value.toDate === "function") return value.toDate().getTime();
    if (value && typeof value.seconds === "number") return value.seconds * 1000;
    return 0;
}

export function sortMessages(messages: Message[]) {
    return [...messages].sort((a, b) => getMessageTime(a) - getMessageTime(b) || a.id.localeCompare(b.id));
}

export function mergeLatestMessages(canonical: Message[], legacy: Message[], pageSize = 100): Message[] {
    const merged = new Map<string, Message>();
    [...legacy, ...canonical].forEach((message) => merged.set(message.id, message));
    return sortMessages([...merged.values()]).slice(-pageSize);
}

/**
 * Finds or creates a chat document between two users
 */
export const getOrCreateChat = async (uid1: string, uid2: string) => {
    if (!uid1 || !uid2 || uid1 === uid2) {
        throw new Error("A conversation requires two different users.");
    }

    const chatsRef = collection(db, "chats");
    const q = query(chatsRef, where("participants", "array-contains", uid1));
    const snap = await getDocs(q);

    const existing = snap.docs.find(doc => {
        const p = Array.isArray(doc.data().participants) ? doc.data().participants as string[] : [];
        return p.includes(uid2);
    });

    if (existing) return existing.id;

    const participants = [uid1, uid2].sort();
    const stableId = "pair_" + encodeURIComponent(participants[0]) + "_" + encodeURIComponent(participants[1]);
    const chatRef = doc(db, "chats", stableId);

    await runTransaction(db, async (transaction) => {
        const chatSnap = await transaction.get(chatRef);
        if (chatSnap.exists()) {
            const existingParticipants = chatSnap.data().participants;
            if (!Array.isArray(existingParticipants) || participants.some((id) => !existingParticipants.includes(id))) {
                throw new Error("Conversation identifier collision.");
            }
            return;
        }

        transaction.set(chatRef, {
            participants,
            updatedAt: serverTimestamp(),
            createdAt: serverTimestamp(),
        });
    });

    return stableId;
};

/**
 * Sends a message to a specific chat
 */
export const sendMessage = async (chatId: string, senderId: string, text: string) => {
    const normalizedText = text.trim();
    if (!chatId || !senderId || !normalizedText) {
        throw new Error("A chat, sender, and non-empty message are required.");
    }

    const messagesRef = collection(db, "chats", chatId, "messages");
    const messageRef = doc(messagesRef);
    const chatRef = doc(db, "chats", chatId);
    const batch = writeBatch(db);
    batch.set(messageRef, {
        senderId,
        text: normalizedText,
        createdAt: serverTimestamp(),
    });
    batch.update(chatRef, {
        lastMessage: normalizedText,
        lastMessageSender: senderId,
        updatedAt: serverTimestamp()
    });
    await batch.commit();
};

/**
 * Subscribes to messages for a specific chat
 */
export const subscribeToMessages = (
    chatId: string,
    callback: (msgs: Message[]) => void,
    onError?: (error: Error) => void,
) => {
    const messagesRef = collection(db, "chats", chatId, "messages");
    const canonicalQuery = query(messagesRef, orderBy("createdAt", "desc"), limit(100));
    const legacyQuery = query(messagesRef, orderBy("timestamp", "desc"), limit(100));
    const snapshots = [new Map<string, Message>(), new Map<string, Message>()];

    const emit = () => callback(mergeLatestMessages([...snapshots[0].values()], [...snapshots[1].values()]));

    const unsubscribeCanonical = onSnapshot(canonicalQuery, (snap) => {
        snapshots[0] = new Map(snap.docs.map((d) => [d.id, { id: d.id, ...d.data() } as Message]));
        emit();
    }, (error) => onError?.(error));
    const unsubscribeLegacy = onSnapshot(legacyQuery, (snap) => {
        snapshots[1] = new Map(snap.docs.map((d) => [d.id, { id: d.id, ...d.data() } as Message]));
        emit();
    }, (error) => onError?.(error));

    return () => {
        unsubscribeCanonical();
        unsubscribeLegacy();
    };
};

/**
 * Subscribes to the user's active chats
 */
export const subscribeToChats = (uid: string, callback: (chats: Chat[]) => void) => {
    const q = query(
        collection(db, "chats"),
        where("participants", "array-contains", uid),
        orderBy("updatedAt", "desc")
    );

    return onSnapshot(q, async (snap) => {
        const chats = snap.docs.map(d => ({ id: d.id, ...d.data() } as Chat));
        callback(chats);
    });
};
