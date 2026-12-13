import { describe, expect, it } from "vitest";
import {
  extractNotionBearerToken,
  getNotionSyncAllowedUids,
  isNotionSyncUidAllowed,
  notionTestCaseBatchSchema,
} from "@/lib/server/notion-sync";

describe("Notion sync authorization configuration", () => {
  it("accepts bearer tokens case-insensitively and rejects malformed headers", () => {
    expect(extractNotionBearerToken("bearer token-123")).toBe("token-123");
    expect(extractNotionBearerToken("Basic token-123")).toBeNull();
    expect(extractNotionBearerToken("Bearer   ")).toBeNull();
  });

  it("parses a comma-separated UID allowlist and ignores empty entries", () => {
    expect(getNotionSyncAllowedUids("uid-1, uid-2 ,,")).toEqual(["uid-1", "uid-2"]);
  });

  it("allows only exact UIDs", () => {
    expect(isNotionSyncUidAllowed("uid-1", ["uid-1", "uid-2"])).toBe(true);
    expect(isNotionSyncUidAllowed("uid-3", ["uid-1", "uid-2"])).toBe(false);
  });
});

describe("Notion sync payload validation", () => {
  it("accepts a valid batch", () => {
    expect(notionTestCaseBatchSchema.safeParse({
      testCases: [{ title: "Create idea", feature: "Ideas", steps: "Submit the form" }],
    }).success).toBe(true);
  });

  it("rejects missing titles, unexpected keys, and batches over the cap", () => {
    expect(notionTestCaseBatchSchema.safeParse({ testCases: [{ feature: "Ideas" }] }).success).toBe(false);
    expect(notionTestCaseBatchSchema.safeParse({ testCases: [{ title: "Valid", extra: "unexpected" }] }).success).toBe(false);
    expect(notionTestCaseBatchSchema.safeParse({
      testCases: Array.from({ length: 101 }, (_, index) => ({ title: "Case " + index })),
    }).success).toBe(false);
  });
});
