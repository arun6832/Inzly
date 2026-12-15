import { z } from "zod";
import { intelligenceAnalysisSchema, type IntelligenceAnalysis, type IntelligenceSectionKey } from "@/lib/intelligence";

export const ideaTextSchema = z.string().trim().min(30).max(12000);

export const analyzeRequestSchema = z.object({
  ideaText: ideaTextSchema,
  mode: z.enum(["full", "section"]).default("full"),
  section: z.enum([
    "ideaSummary",
    "problemStatement",
    "targetCustomers",
    "painPoints",
    "assumptions",
    "competitorResearchPlan",
    "differentiationHypotheses",
    "mvpRoadmap",
    "validationExperiments",
    "interviewQuestions",
    "risks",
    "monetizationHypotheses",
    "nextActions",
  ]).optional(),
  currentAnalysis: intelligenceAnalysisSchema.optional(),
});

export type AnalyzeRequestInput = z.infer<typeof analyzeRequestSchema>;

const USER_RATE_WINDOW_MS = 60 * 60 * 1000;
const USER_RATE_LIMIT = 10;
const recentRequests = new Map<string, number[]>();

export function extractBearerToken(headerValue: string | null) {
  if (!headerValue) return null;
  const match = headerValue.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

export function assertUserOwnsRecord(userId: string, ownerId?: string | null) {
  if (!ownerId || ownerId !== userId) {
    throw new Error("Forbidden: this analysis belongs to another user.");
  }
}

export function enforceUserRateLimit(userId: string) {
  const now = Date.now();
  const timestamps = recentRequests.get(userId) ?? [];
  const recent = timestamps.filter((ts) => now - ts < USER_RATE_WINDOW_MS);

  if (recent.length >= USER_RATE_LIMIT) {
    throw new Error("Rate limit reached. Please wait an hour before generating another analysis.");
  }

  recent.push(now);
  recentRequests.set(userId, recent);
}

export function createSystemPrompt(section?: IntelligenceSectionKey) {
  const basePrompt = `You are Inzly Intelligence, a Product Strategy and Idea Validation assistant.
Your task is to help a founder or builder analyze a startup idea or problem.
Do not invent market facts, competitor names, customer demand, or revenue numbers as if verified.
Label all business and revenue ideas as hypotheses.
Return valid JSON only. Use the schema exactly and keep the content specific, grounded, and actionable.`;

  if (!section) {
    return `${basePrompt}\n\nGenerate the full analysis JSON for the user's idea. Include all fields exactly as defined by the schema.`;
  }

  return `${basePrompt}\n\nRegenerate only the "${section}" field in the analysis JSON, preserving the rest of the structure and all other fields unchanged. Return the full JSON object with the updated section.`;
}

export function parseAnalysisResponse(rawContent: string): IntelligenceAnalysis {
  let sanitized = rawContent.trim();

  if (sanitized.startsWith("```")) {
    sanitized = sanitized.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
  }

  const parsed = JSON.parse(sanitized) as unknown;
  return intelligenceAnalysisSchema.parse(parsed);
}
