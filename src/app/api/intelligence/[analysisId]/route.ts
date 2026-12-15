import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminFirestore, verifyUserToken } from "@/lib/server/firebase-admin";
import { assertUserOwnsRecord, extractBearerToken } from "@/lib/server/intelligence";
import { intelligenceAnalysisSchema } from "@/lib/intelligence";

const updateSchema = z.object({
  ideaText: z.string().trim().min(30).max(12000).optional(),
  title: z.string().trim().min(1).max(120).optional(),
  analysis: intelligenceAnalysisSchema.optional(),
});

export async function GET(request: NextRequest, { params }: { params: Promise<{ analysisId: string }> }) {
  try {
    const token = extractBearerToken(request.headers.get("authorization"));
    if (!token) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { analysisId } = await params;
    const decoded = await verifyUserToken(token);
    const firestore = getAdminFirestore();
    const doc = await firestore.collection("intelligenceAnalyses").doc(analysisId).get();

    if (!doc.exists) {
      return NextResponse.json({ error: "Saved analysis not found." }, { status: 404 });
    }

    assertUserOwnsRecord(decoded.uid, doc.data()?.userId);
    return NextResponse.json({ analysis: { id: doc.id, ...doc.data() } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    if (message.includes("Forbidden")) {
      return NextResponse.json({ error: "You cannot access this analysis." }, { status: 403 });
    }
    if (message.includes("verifyIdToken") || message.toLowerCase().includes("token")) {
      return NextResponse.json({ error: "Invalid or expired session token." }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load the analysis." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ analysisId: string }> }) {
  try {
    const token = extractBearerToken(request.headers.get("authorization"));
    if (!token) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { analysisId } = await params;
    const decoded = await verifyUserToken(token);
    const firestore = getAdminFirestore();
    const docRef = firestore.collection("intelligenceAnalyses").doc(analysisId);
    const doc = await docRef.get();

    if (!doc.exists) {
      return NextResponse.json({ error: "Saved analysis not found." }, { status: 404 });
    }

    assertUserOwnsRecord(decoded.uid, doc.data()?.userId);
    let payload: unknown;
    try {
      payload = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
    }
    const body = updateSchema.safeParse(payload);

    if (!body.success) {
      return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
    }

    const updates: Record<string, unknown> = {
      updatedAt: new Date(),
      version: (doc.data()?.version ?? 1) + 1,
    };

    if (body.data.ideaText) updates.ideaText = body.data.ideaText;
    if (body.data.title) updates.title = body.data.title;
    if (body.data.analysis) updates.analysis = body.data.analysis;

    await docRef.update(updates);
    return NextResponse.json({ message: "Analysis updated." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    if (message.includes("Forbidden")) {
      return NextResponse.json({ error: "You cannot modify this analysis." }, { status: 403 });
    }
    if (message.includes("verifyIdToken") || message.toLowerCase().includes("token")) {
      return NextResponse.json({ error: "Invalid or expired session token." }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update the analysis." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ analysisId: string }> }) {
  try {
    const token = extractBearerToken(request.headers.get("authorization"));
    if (!token) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { analysisId } = await params;
    const decoded = await verifyUserToken(token);
    const firestore = getAdminFirestore();
    const docRef = firestore.collection("intelligenceAnalyses").doc(analysisId);
    const doc = await docRef.get();

    if (!doc.exists) {
      return NextResponse.json({ error: "Saved analysis not found." }, { status: 404 });
    }

    assertUserOwnsRecord(decoded.uid, doc.data()?.userId);
    await docRef.delete();
    return NextResponse.json({ message: "Analysis deleted." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    if (message.includes("Forbidden")) {
      return NextResponse.json({ error: "You cannot delete this analysis." }, { status: 403 });
    }
    if (message.includes("verifyIdToken") || message.toLowerCase().includes("token")) {
      return NextResponse.json({ error: "Invalid or expired session token." }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete the analysis." }, { status: 500 });
  }
}
