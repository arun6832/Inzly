import { collection, doc, runTransaction, serverTimestamp, writeBatch } from "firebase/firestore";
import { db } from "./firebase";

export interface IdeaDraft {
    title: string;
    idea: string;
    category: string;
    githubUrl: string | null;
    userId: string;
    problemId: string | null;
    executionStatus: string;
    visibility: string;
    location: { lat: number; lng: number; city: string; geohash: string };
}

export async function createIdeaWithInitialVersion(draft: IdeaDraft): Promise<string> {
    const ideaRef = doc(collection(db, "ideas"));
    const versionRef = doc(db, "ideas", ideaRef.id, "versions", "v1");
    const batch = writeBatch(db);
    batch.set(ideaRef, { ...draft, createdAt: serverTimestamp(), currentVersion: 1 });
    batch.set(versionRef, {
        versionNumber: 1,
        titleSnapshot: draft.title,
        descriptionSnapshot: draft.idea,
        statusSnapshot: draft.executionStatus,
        githubSnapshot: draft.githubUrl,
        changelog: "Initial Concept",
        timestamp: serverTimestamp(),
    });
    await batch.commit();
    return ideaRef.id;
}

export interface IdeaRevision {
    title: string;
    idea: string;
    executionStatus: string;
    githubUrl: string | null;
    changelog: string;
}

export async function refineIdea(ideaId: string, ownerUid: string, revision: IdeaRevision): Promise<number> {
    if (!ideaId || !ownerUid || !revision.changelog.trim()) throw new Error("An idea, owner, and changelog are required.");
    const ideaRef = doc(db, "ideas", ideaId);

    return runTransaction(db, async (transaction) => {
        const ideaSnapshot = await transaction.get(ideaRef);
        if (!ideaSnapshot.exists()) throw new Error("Idea not found.");
        const current = ideaSnapshot.data();
        if (current.userId !== ownerUid) throw new Error("Only the idea owner can refine this idea.");
        const nextVersion = (Number(current.currentVersion) || 1) + 1;
        const versionRef = doc(db, "ideas", ideaId, "versions", `v${nextVersion}`);
        if ((await transaction.get(versionRef)).exists()) throw new Error("Version history needs repair before this refinement.");

        transaction.update(ideaRef, {
            title: revision.title,
            idea: revision.idea,
            executionStatus: revision.executionStatus,
            githubUrl: revision.githubUrl,
            currentVersion: nextVersion,
            updatedAt: serverTimestamp(),
        });
        transaction.set(versionRef, {
            versionNumber: nextVersion,
            titleSnapshot: revision.title,
            descriptionSnapshot: revision.idea,
            statusSnapshot: revision.executionStatus,
            githubSnapshot: revision.githubUrl,
            changelog: revision.changelog.trim(),
            timestamp: serverTimestamp(),
        });
        return nextVersion;
    });
}

/** Move an owner's idea into Building while recording a matching version snapshot. */
export async function transitionIdeaToBuilding(ideaId: string, ownerUid: string): Promise<number> {
    if (!ideaId || !ownerUid) throw new Error("An idea and owner are required.");

    const ideaRef = doc(db, "ideas", ideaId);
    return runTransaction(db, async (transaction) => {
        const ideaSnapshot = await transaction.get(ideaRef);
        if (!ideaSnapshot.exists()) throw new Error("Idea not found.");
        const idea = ideaSnapshot.data();
        if (idea.userId !== ownerUid) throw new Error("Only the idea owner can change its status.");
        if (idea.executionStatus === "Building") return Number(idea.currentVersion) || 1;

        const currentVersion = Number(idea.currentVersion) || 1;
        const nextVersion = currentVersion + 1;
        const versionRef = doc(db, "ideas", ideaId, "versions", `v${nextVersion}`);
        const existingVersion = await transaction.get(versionRef);
        if (existingVersion.exists()) throw new Error("Version history needs repair before this transition.");

        transaction.set(versionRef, {
            versionNumber: nextVersion,
            titleSnapshot: idea.title ?? "",
            descriptionSnapshot: idea.idea ?? "",
            changelog: `Status changed from ${idea.executionStatus ?? "Thinking"} to Building`,
            statusSnapshot: "Building",
            githubSnapshot: idea.githubUrl ?? null,
            timestamp: serverTimestamp(),
        });
        transaction.update(ideaRef, {
            executionStatus: "Building",
            currentVersion: nextVersion,
            updatedAt: serverTimestamp(),
        });
        return nextVersion;
    });
}
