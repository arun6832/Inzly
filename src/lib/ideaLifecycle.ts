import { collection, doc, runTransaction, serverTimestamp, writeBatch } from "firebase/firestore";
import { z } from "zod";
import { db } from "./firebase";

const ideaStatusSchema = z.enum(["Thinking", "Refining", "Building", "Launched"]);
const ideaLocationSchema = z.object({
    lat: z.number().finite().min(-90).max(90),
    lng: z.number().finite().min(-180).max(180),
    city: z.string().trim().min(1).max(120),
    geohash: z.string().trim().min(1).max(32),
});

export const ideaDraftSchema = z.object({
    title: z.string().trim().min(1).max(200),
    idea: z.string().trim().min(1).max(12000),
    category: z.string().trim().min(1).max(100),
    githubUrl: z.string().url().max(2048).nullable(),
    userId: z.string().min(1),
    problemId: z.string().min(1).nullable(),
    executionStatus: ideaStatusSchema,
    visibility: z.enum(["public", "restricted", "investor"]),
    location: ideaLocationSchema,
});

export type IdeaDraft = z.infer<typeof ideaDraftSchema>;

export async function createIdeaWithInitialVersion(draft: IdeaDraft): Promise<string> {
    const validatedDraft = ideaDraftSchema.parse(draft);
    const ideaRef = doc(collection(db, "ideas"));
    const versionRef = doc(db, "ideas", ideaRef.id, "versions", "v1");
    const batch = writeBatch(db);
    batch.set(ideaRef, { ...validatedDraft, createdAt: serverTimestamp(), currentVersion: 1 });
    batch.set(versionRef, {
        versionNumber: 1,
        titleSnapshot: validatedDraft.title,
        descriptionSnapshot: validatedDraft.idea,
        statusSnapshot: validatedDraft.executionStatus,
        githubSnapshot: validatedDraft.githubUrl,
        changelog: "Initial Concept",
        timestamp: serverTimestamp(),
    });
    await batch.commit();
    return ideaRef.id;
}

export const ideaRevisionSchema = z.object({
    title: z.string().trim().min(1).max(200),
    idea: z.string().trim().min(1).max(12000),
    executionStatus: ideaStatusSchema,
    githubUrl: z.string().url().max(2048).nullable(),
    changelog: z.string().trim().min(1).max(2000),
});

export type IdeaRevision = z.infer<typeof ideaRevisionSchema>;

export async function refineIdea(ideaId: string, ownerUid: string, revision: IdeaRevision): Promise<number> {
    if (!ideaId || !ownerUid) throw new Error("An idea and owner are required.");
    const validatedRevision = ideaRevisionSchema.parse(revision);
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
            title: validatedRevision.title,
            idea: validatedRevision.idea,
            executionStatus: validatedRevision.executionStatus,
            githubUrl: validatedRevision.githubUrl,
            currentVersion: nextVersion,
            updatedAt: serverTimestamp(),
        });
        transaction.set(versionRef, {
            versionNumber: nextVersion,
            titleSnapshot: validatedRevision.title,
            descriptionSnapshot: validatedRevision.idea,
            statusSnapshot: validatedRevision.executionStatus,
            githubSnapshot: validatedRevision.githubUrl,
            changelog: validatedRevision.changelog,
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
