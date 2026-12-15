import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  analyzeRequestSchema,
  assertUserOwnsRecord,
  createSystemPrompt,
  extractBearerToken,
  parseAnalysisResponse,
} from "@/lib/server/intelligence";

const validAnalysis = {
  ideaSummary: "A scheduling product for independent service businesses that centralizes bookings, follow-ups, and customer communication.",
  problemStatement: "Small service businesses lose time and revenue when they juggle calls, texts, and spreadsheets to coordinate jobs.",
  targetCustomers: ["Independent home service providers", "Small property management teams"],
  painPoints: ["Fragmented scheduling", "Missed follow-ups", "Poor customer communication"],
  assumptions: [{ assumption: "Owners want fewer admin tasks", test: "Interview 10 local providers" }],
  competitorResearchPlan: {
    categories: ["Booking tools", "CRM tools", "Field service software"],
    searchQueries: ["field service scheduling software", "service business customer bookings"],
    areasToInvestigate: ["Pricing model", "User onboarding", "Retention patterns"],
  },
  differentiationHypotheses: ["Better for busy field teams", "Faster customer communication"],
  mvpRoadmap: {
    mustHave: ["Booking workflow", "Team calendar", "Customer reminders"],
    shouldHave: ["Automated follow-up messages", "Basic reporting"],
    later: ["AI dispatching", "Partner marketplace"],
  },
  validationExperiments: [
    {
      name: "Customer discovery interviews",
      objective: "Understand current booking pain",
      steps: ["Recruit 10 providers", "Conduct 30-minute calls", "Summarize pain points"],
      duration: "2 weeks",
      successCriteria: "At least 7 of 10 owners describe recurring scheduling pain.",
    },
  ],
  interviewQuestions: [
    "How do you currently schedule jobs?",
    "Where does the process break down?",
    "What would a better workflow need to do?",
  ],
  risks: {
    technical: ["Integrating calendar APIs"],
    operational: ["Support load during early growth"],
    adoption: ["Switching costs for service teams"],
    business: ["Price sensitivity after trial period"],
  },
  monetizationHypotheses: [
    {
      model: "Monthly subscription",
      rationale: "Owners pay for reduced admin work and better customer communication.",
      confidence: "Medium",
    },
  ],
  nextActions: ["Interview more providers", "Map the booking workflow", "Draft onboarding notes"],
};

describe("analyzeRequestSchema", () => {
  it("accepts a valid request body", () => {
    const result = analyzeRequestSchema.safeParse({
      ideaText: "A tool for small service businesses to manage booking, reminders, and customer follow-up in one place.",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an undersized idea text", () => {
    const result = analyzeRequestSchema.safeParse({ ideaText: "Too short" });
    expect(result.success).toBe(false);
  });
});

describe("authentication helpers", () => {
  it("extracts a bearer token from the authorization header", () => {
    expect(extractBearerToken("Bearer abc123")).toBe("abc123");
    expect(extractBearerToken(null)).toBeNull();
  });
});

describe("ownership checks", () => {
  it("allows the owning user and rejects another owner", () => {
    expect(() => assertUserOwnsRecord("owner-1", "owner-1")).not.toThrow();
    expect(() => assertUserOwnsRecord("owner-1", "owner-2")).toThrow("Forbidden");
  });
});

describe("response parsing", () => {
  it("parses JSON wrapped in markdown fences", () => {
    const raw = "```json\n" + JSON.stringify(validAnalysis) + "\n```";
    expect(parseAnalysisResponse(raw)).toEqual(validAnalysis);
  });

  it("validates the shape and rejects malformed payloads", () => {
    expect(() => parseAnalysisResponse('{"ideaSummary": "ok"}')).toThrow(z.ZodError);
  });
});

describe("prompt generation", () => {
  it("produces a full analysis prompt for a full run", () => {
    const prompt = createSystemPrompt();
    expect(prompt).toContain("Generate the full analysis JSON");
  });

  it("produces a section-specific prompt for a section refresh", () => {
    const prompt = createSystemPrompt("problemStatement");
    expect(prompt).toContain("problemStatement");
  });
});
