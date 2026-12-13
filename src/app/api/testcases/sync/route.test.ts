import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { verifyUserTokenMock, queryMock, createMock, updateMock } = vi.hoisted(() => ({
  verifyUserTokenMock: vi.fn(),
  queryMock: vi.fn(),
  createMock: vi.fn(),
  updateMock: vi.fn(),
}));

vi.mock("@/lib/server/firebase-admin", () => ({
  verifyUserToken: verifyUserTokenMock,
}));

vi.mock("@notionhq/client", () => ({
  Client: class {
    databases = { query: queryMock };
    pages = { create: createMock, update: updateMock };
  },
}));

describe("POST /api/testcases/sync", () => {
  let post: typeof import("./route").POST;

  beforeEach(async () => {
    vi.resetModules();
    vi.stubEnv("NOTION_API_KEY", "test-notion-key");
    vi.stubEnv("NOTION_DATABASE_ID", "test-database");
    vi.stubEnv("NOTION_SYNC_ALLOWED_UIDS", "allowed-user");
    verifyUserTokenMock.mockReset();
    verifyUserTokenMock.mockResolvedValue({ uid: "allowed-user" });
    queryMock.mockReset();
    queryMock.mockResolvedValue({ results: [] });
    createMock.mockReset();
    createMock.mockResolvedValue({});
    updateMock.mockReset();
    updateMock.mockResolvedValue({});
    post = (await import("./route")).POST;
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("fails closed when no caller allowlist is configured", async () => {
    vi.stubEnv("NOTION_SYNC_ALLOWED_UIDS", "");
    post = (await import("./route")).POST;
    const response = await post(new Request("http://localhost/api/testcases/sync", { method: "POST" }));

    expect(response.status).toBe(503);
    expect(verifyUserTokenMock).not.toHaveBeenCalled();
    expect(queryMock).not.toHaveBeenCalled();
  });

  it("rejects requests without a bearer token before calling Notion", async () => {
    const response = await post(new Request("http://localhost/api/testcases/sync", { method: "POST" }));

    expect(response.status).toBe(401);
    expect(verifyUserTokenMock).not.toHaveBeenCalled();
    expect(queryMock).not.toHaveBeenCalled();
  });

  it("rejects authenticated users outside the UID allowlist", async () => {
    verifyUserTokenMock.mockResolvedValue({ uid: "other-user" });
    const response = await post(new Request("http://localhost/api/testcases/sync", {
      method: "POST",
      headers: { authorization: "Bearer valid-token" },
      body: JSON.stringify({ testCases: [{ title: "Create idea" }] }),
    }));

    expect(response.status).toBe(403);
    expect(queryMock).not.toHaveBeenCalled();
  });

  it("rejects a bearer token Firebase cannot verify", async () => {
    verifyUserTokenMock.mockRejectedValue(new Error("invalid token"));
    const response = await post(new Request("http://localhost/api/testcases/sync", {
      method: "POST",
      headers: { authorization: "Bearer invalid-token" },
      body: JSON.stringify({ testCases: [{ title: "Create idea" }] }),
    }));
    expect(response.status).toBe(401);
    expect(queryMock).not.toHaveBeenCalled();
  });

  it("rejects invalid payloads before calling Notion", async () => {
    const response = await post(new Request("http://localhost/api/testcases/sync", {
      method: "POST",
      headers: { authorization: "Bearer valid-token" },
      body: JSON.stringify({ testCases: [{ title: "" }] }),
    }));

    expect(response.status).toBe(400);
    expect(queryMock).not.toHaveBeenCalled();
  });

  it("upserts a validated batch for an allowlisted user", async () => {
    const response = await post(new Request("http://localhost/api/testcases/sync", {
      method: "POST",
      headers: { authorization: "Bearer valid-token" },
      body: JSON.stringify({ testCases: [{ title: "Create idea" }] }),
    }));

    expect(response.status).toBe(200);
    expect(queryMock).toHaveBeenCalledOnce();
    expect(createMock).toHaveBeenCalledOnce();
  });
});
