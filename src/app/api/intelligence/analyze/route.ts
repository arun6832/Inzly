import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { analyzeRequestSchema, createSystemPrompt, enforceUserRateLimit, extractBearerToken, parseAnalysisResponse } from "@/lib/server/intelligence";
import { verifyUserToken } from "@/lib/server/firebase-admin";

const defaultModel = process.env.GROQ_MODEL || "meta-llama/llama-4-scout-17b-16e-instruct";

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = extractBearerToken(authHeader);

    if (!token) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const decodedToken = await verifyUserToken(token);
    enforceUserRateLimit(decodedToken.uid);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }
    const parsed = analyzeRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid idea text or request payload." }, { status: 400 });
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: "The AI provider is temporarily unavailable." }, { status: 503 });
    }

    const { ideaText, mode, section, currentAnalysis } = parsed.data;
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const completion = await groq.chat.completions.create({
      model: defaultModel,
      temperature: 0.7,
      max_tokens: 2500,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: createSystemPrompt(mode === "section" ? section : undefined),
        },
        {
          role: "user",
          content: mode === "section" && section && currentAnalysis
            ? `Current idea: ${ideaText}\n\nCurrent analysis context:\n${JSON.stringify(currentAnalysis, null, 2)}\n\nRegenerate only ${section}. Keep the rest of the analysis intact and do not add invented market facts.`
            : `Analyze this startup idea/problem:\n\n${ideaText}`,
        },
      ],
    });

    const content = completion.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json({ error: "The model returned an empty analysis." }, { status: 502 });
    }

    const analysis = parseAnalysisResponse(content);

    return NextResponse.json({
      analysis,
      model: defaultModel,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";

    if (message.includes("Rate limit")) {
      return NextResponse.json({ error: message }, { status: 429 });
    }

    if (message.includes("verifyIdToken") || message.includes("authentication")) {
      return NextResponse.json({ error: "Invalid or expired session token." }, { status: 401 });
    }

    if (message.includes("API key") || message.includes("credentials") || message.includes("Groq")) {
      return NextResponse.json({ error: "The AI provider is temporarily unavailable." }, { status: 503 });
    }

    return NextResponse.json({ error: "Failed to generate the intelligence analysis." }, { status: 500 });
  }
}
