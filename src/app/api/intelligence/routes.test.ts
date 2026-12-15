import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  verify: vi.fn(),
  firestore: vi.fn(),
  provider: vi.fn(),
}));

vi.mock("@/lib/server/firebase-admin", () => ({
  verifyUserToken: mocks.verify,
  getAdminFirestore: mocks.firestore,
}));
vi.mock("groq-sdk", () => ({
  default: class Groq {
    chat = { completions: { create: mocks.provider } };
    constructor() {}
  },
}));

import { GET as listGet, POST as listPost } from "@/app/api/intelligence/route";
import { POST as analyzePost } from "@/app/api/intelligence/analyze/route";
import { GET as itemGet, PATCH as itemPatch, DELETE as itemDelete } from "@/app/api/intelligence/[analysisId]/route";

const analysis = {
  ideaSummary: "A focused product for independent service businesses to coordinate appointments and customer follow-ups.",
  problemStatement: "Small operators lose time switching between calls and spreadsheets to manage appointments.",
  targetCustomers: ["Independent service providers"], painPoints: ["Missed follow-ups"],
  assumptions: [{ assumption: "Providers want simpler scheduling", test: "Interview ten providers" }],
  competitorResearchPlan: { categories: ["Scheduling software"], searchQueries: ["service scheduling"], areasToInvestigate: ["Pricing"] },
  differentiationHypotheses: ["Simpler setup"],
  mvpRoadmap: { mustHave: ["Calendar"], shouldHave: ["Reminders"], later: ["Analytics"] },
  validationExperiments: [{ name: "Interviews", objective: "Test need", steps: ["Recruit", "Interview"], duration: "2 weeks", successCriteria: "8 confirm the problem" }],
  interviewQuestions: ["How do you schedule work?", "What breaks most often?", "What have you tried?"],
  risks: { technical: ["Calendar integration"], operational: ["Support"], adoption: ["Switching"], business: ["Pricing"] },
  monetizationHypotheses: [{ model: "Subscription", rationale: "Saves time", confidence: "Medium" }], nextActions: ["Interview providers", "Review current tools", "Test a booking prototype"],
};

function request(path: string, method = "GET", body?: unknown, token = "valid") {
  return new NextRequest(`http://localhost${path}`, {
    method,
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(body ? { "content-type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}
const context = { params: Promise.resolve({ analysisId: "analysis-1" }) };

describe("Intelligence API route security", () => {
  let doc: { exists: boolean; id: string; data: () => Record<string, unknown> };
  let docRef: { get: ReturnType<typeof vi.fn>; set: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn>; delete: ReturnType<typeof vi.fn> };
  let collection: { doc: ReturnType<typeof vi.fn>; where: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.verify.mockResolvedValue({ uid: "user-1" });
    doc = { exists: true, id: "analysis-1", data: () => ({ userId: "user-1", ideaText: "A sufficiently long valid idea description for testing route validation.", analysis }) };
    docRef = { get: vi.fn().mockResolvedValue(doc), set: vi.fn().mockResolvedValue(undefined), update: vi.fn().mockResolvedValue(undefined), delete: vi.fn().mockResolvedValue(undefined) };
    collection = { doc: vi.fn(() => docRef), where: vi.fn(() => ({ get: vi.fn().mockResolvedValue({ docs: [] }) })) };
    mocks.firestore.mockReturnValue({ collection: vi.fn(() => collection) });
  });

  it("rejects missing and invalid bearer tokens before touching Firebase or provider", async () => {
    const missing = await analyzePost(request("/api/intelligence/analyze", "POST", { ideaText: "A valid idea description that exceeds the minimum length." }, ""));
    expect(missing.status).toBe(401);
    mocks.verify.mockRejectedValueOnce(new Error("verifyIdToken rejected token"));
    const invalid = await analyzePost(request("/api/intelligence/analyze", "POST", { ideaText: "A valid idea description that exceeds the minimum length." }));
    expect(invalid.status).toBe(401);
    expect(mocks.provider).not.toHaveBeenCalled();
    expect(mocks.firestore).not.toHaveBeenCalled();
  });

  it("rejects invalid analysis payload before provider call", async () => {
    const response = await analyzePost(request("/api/intelligence/analyze", "POST", { ideaText: "short" }));
    expect(response.status).toBe(400);
    expect(mocks.provider).not.toHaveBeenCalled();
  });

  it("returns a safe provider failure after authenticated valid input", async () => {
    mocks.provider.mockRejectedValueOnce(new Error("private provider credential detail"));
    const response = await analyzePost(request("/api/intelligence/analyze", "POST", { ideaText: "A valid idea description that exceeds the minimum length." }));
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("private provider");
  });

  it("requires auth on list and create, and rejects invalid create data before database access", async () => {
    expect((await listGet(request("/api/intelligence", "GET", undefined, ""))).status).toBe(401);
    expect((await listPost(request("/api/intelligence", "POST", {}, ""))).status).toBe(401);
    const response = await listPost(request("/api/intelligence", "POST", { ideaText: "bad" }));
    expect(response.status).toBe(400);
    expect(mocks.firestore).not.toHaveBeenCalled();
  });

  it("checks ownership before returning, updating or deleting a foreign record", async () => {
    doc = { ...doc, data: () => ({ userId: "user-2", ideaText: "private", analysis }) };
    docRef.get.mockResolvedValue(doc);
    for (const response of [
      await itemGet(request("/api/intelligence/analysis-1"), context),
      await itemPatch(request("/api/intelligence/analysis-1", "PATCH", { title: "Changed" }), context),
      await itemDelete(request("/api/intelligence/analysis-1", "DELETE"), context),
    ]) {
      expect(response.status).toBe(403);
      expect(await response.text()).not.toContain("private");
    }
    expect(docRef.update).not.toHaveBeenCalled();
    expect(docRef.delete).not.toHaveBeenCalled();
  });

  it("checks ownership before the collection update path can write", async () => {
    doc = { ...doc, data: () => ({ userId: "user-2", ideaText: "private", analysis }) };
    docRef.get.mockResolvedValue(doc);
    const response = await listPost(request("/api/intelligence", "POST", {
      id: "analysis-1",
      ideaText: "A sufficiently long replacement idea description for the update request.",
      analysis,
    }));
    expect(response.status).toBe(403);
    expect(docRef.update).not.toHaveBeenCalled();
    expect(docRef.set).not.toHaveBeenCalled();
    expect(await response.text()).not.toContain("private");
  });

  it("validates updates before writing and allows an authenticated owner", async () => {
    expect((await itemPatch(request("/api/intelligence/analysis-1", "PATCH", { title: 42 }), context)).status).toBe(400);
    expect(docRef.update).not.toHaveBeenCalled();
    expect((await itemGet(request("/api/intelligence/analysis-1"), context)).status).toBe(200);
    expect((await itemPatch(request("/api/intelligence/analysis-1", "PATCH", { title: "Updated" }), context)).status).toBe(200);
    expect((await itemDelete(request("/api/intelligence/analysis-1", "DELETE"), context)).status).toBe(200);
  });
});
