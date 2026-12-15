import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminFirestore, verifyUserToken } from "@/lib/server/firebase-admin";
import { assertUserOwnsRecord, extractBearerToken } from "@/lib/server/intelligence";
import { intelligenceAnalysisSchema } from "@/lib/intelligence";

const saveAnalysisSchema = z.object({
  id: z.string().optional(),
  ideaText: z.string().trim().min(30).max(12000),
  title: z.string().trim().min(1).max(120).optional(),
  analysis: intelligenceAnalysisSchema,
});

export async function GET(request: NextRequest) {
  try {
    const token = extractBearerToken(request.headers.get("authorization"));
    if (!token) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const decoded = await verifyUserToken(token);
    const firestore = getAdminFirestore();
    const snapshot = await firestore.collection("intelligenceAnalyses").where("userId", "==", decoded.uid).get();

    const items = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.().toISOString?.() ?? new Date().toISOString(),
      updatedAt: doc.data().updatedAt?.toDate?.().toISOString?.() ?? new Date().toISOString(),
    }));

    return NextResponse.json({ analyses: items });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    if (message.includes("verifyIdToken") || message.toLowerCase().includes("token")) {
      return NextResponse.json({ error: "Invalid or expired session token." }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to fetch saved analyses." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = extractBearerToken(request.headers.get("authorization"));
    if (!token) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const decoded = await verifyUserToken(token);
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid analysis payload." }, { status: 400 });
    }
    const parsed = saveAnalysisSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid analysis payload." }, { status: 400 });
    }

    const firestore = getAdminFirestore();
    const docId = parsed.data.id ?? crypto.randomUUID();
    const now = new Date();
    const payload = {
      userId: decoded.uid,
      ideaText: parsed.data.ideaText,
      title: parsed.data.title ?? parsed.data.ideaText.slice(0, 80),
      analysis: parsed.data.analysis,
      model: process.env.GROQ_MODEL || "meta-llama/llama-4-scout-17b-16e-instruct",
      createdAt: now,
      updatedAt: now,
      version: 1,
    };

    if (parsed.data.id) {
      const existing = await firestore.collection("intelligenceAnalyses").doc(parsed.data.id).get();
      if (!existing.exists) {
        return NextResponse.json({ error: "Saved analysis not found." }, { status: 404 });
      }
      assertUserOwnsRecord(decoded.uid, existing.data()?.userId);
      await firestore.collection("intelligenceAnalyses").doc(parsed.data.id).update({
        ...payload,
        version: (existing.data()?.version ?? 1) + 1,
      });
    } else {
      await firestore.collection("intelligenceAnalyses").doc(docId).set(payload);
    }

    return NextResponse.json({
      id: docId,
      message: parsed.data.id ? "Analysis updated." : "Analysis saved.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message.includes("Forbidden")) {
      return NextResponse.json({ error: "You cannot modify this analysis." }, { status: 403 });
    }
    if (message.includes("verifyIdToken") || message.toLowerCase().includes("token")) {
      return NextResponse.json({ error: "Invalid or expired session token." }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to save the analysis." }, { status: 500 });
  }
}
