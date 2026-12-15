import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  db: { name: "test-db" },
  collection: vi.fn((...args: unknown[]) => ({ type: "collection", path: args.slice(1).join("/") })),
  doc: vi.fn((...args: unknown[]) => ({
    type: "doc",
    id: args.length === 1 ? "generated-idea" : String(args[args.length - 1]),
    path: args.slice(1).join("/"),
  })),
  limit: vi.fn((value: number) => value),
  orderBy: vi.fn((...args: unknown[]) => args),
  query: vi.fn((...args: unknown[]) => ({ type: "query", args })),
  runTransaction: vi.fn(),
  writeBatch: vi.fn(),
  batch: { set: vi.fn(), update: vi.fn(), commit: vi.fn() },
  serverTimestamp: vi.fn(() => "SERVER_TIME"),
}));

vi.mock("firebase/firestore", () => ({
  collection: mocks.collection,
  doc: mocks.doc,
  limit: mocks.limit,
  orderBy: mocks.orderBy,
  query: mocks.query,
  runTransaction: mocks.runTransaction,
  writeBatch: mocks.writeBatch,
  serverTimestamp: mocks.serverTimestamp,
}));
vi.mock("@/lib/firebase", () => ({ db: mocks.db }));

import { createIdeaWithInitialVersion, refineIdea, transitionIdeaToBuilding } from "@/lib/ideaLifecycle";

describe("transitionIdeaToBuilding", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.batch.commit.mockResolvedValue(undefined);
    mocks.writeBatch.mockReturnValue(mocks.batch);
  });

  it("creates an idea and its initial snapshot in one batch", async () => {
    const id = await createIdeaWithInitialVersion({
      title: "Idea", idea: "Description", category: "AI", githubUrl: null, userId: "owner",
      problemId: null, executionStatus: "Thinking", visibility: "public",
      location: { lat: 10, lng: 20, city: "City", geohash: "abc" },
    });
    expect(id).toBeDefined();
    expect(mocks.batch.set).toHaveBeenCalledTimes(2);
    expect(mocks.batch.commit).toHaveBeenCalledOnce();
  });

  it("rejects invalid idea data before opening a Firestore batch", async () => {
    await expect(createIdeaWithInitialVersion({
      title: " ", idea: "Description", category: "AI", githubUrl: null, userId: "owner",
      problemId: null, executionStatus: "Thinking", visibility: "public",
      location: { lat: 10, lng: 20, city: "City", geohash: "abc" },
    })).rejects.toThrow();
    expect(mocks.writeBatch).not.toHaveBeenCalled();
  });

  it("updates revised content and its numbered snapshot in one transaction", async () => {
    const set = vi.fn();
    const update = vi.fn();
    mocks.runTransaction.mockImplementation(async (_db, operation) => operation({
      get: async (ref: { path: string }) => ref.path === "ideas/idea-1"
        ? { exists: () => true, data: () => ({ userId: "owner", currentVersion: 1 }) }
        : { exists: () => false },
      set,
      update,
    }));
    await expect(refineIdea("idea-1", "owner", {
      title: "V2", idea: "New description", executionStatus: "Refining", githubUrl: null, changelog: "Clarified scope",
    })).resolves.toBe(2);
    expect(set).toHaveBeenCalledWith(expect.objectContaining({ path: "ideas/idea-1/versions/v2" }), expect.objectContaining({
      versionNumber: 2, titleSnapshot: "V2", changelog: "Clarified scope",
    }));
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ path: "ideas/idea-1" }), expect.objectContaining({
      title: "V2", currentVersion: 2,
    }));
  });

  it("rejects invalid revisions before starting a transaction", async () => {
    await expect(refineIdea("idea-1", "owner", {
      title: "V2", idea: "New description", executionStatus: "invalid", githubUrl: null, changelog: "Update",
    } as never)).rejects.toThrow();
    expect(mocks.runTransaction).not.toHaveBeenCalled();
  });

  it("atomically stores the Building snapshot and updates parent version/status", async () => {
    const set = vi.fn();
    const update = vi.fn();
    mocks.runTransaction.mockImplementation(async (_db, operation) => operation({
      get: async (ref: { type: string; path: string }) => ref.path === "ideas/idea-1"
        ? { exists: () => true, data: () => ({ userId: "owner", title: "Idea", idea: "Details", currentVersion: 3 }) }
        : { exists: () => false },
      set,
      update,
    }));

    const version = await transitionIdeaToBuilding("idea-1", "owner");

    expect(version).toBe(4);
    expect(set).toHaveBeenCalledWith(expect.objectContaining({ path: "ideas/idea-1/versions/v4" }), expect.objectContaining({
      versionNumber: 4, titleSnapshot: "Idea", descriptionSnapshot: "Details", statusSnapshot: "Building",
    }));
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ path: "ideas/idea-1" }), {
      executionStatus: "Building", currentVersion: 4, updatedAt: "SERVER_TIME",
    });
  });

  it("rejects non-owners before writing", async () => {
    const set = vi.fn();
    const update = vi.fn();
    mocks.runTransaction.mockImplementation(async (_db, operation) => operation({
      get: async () => ({ exists: () => true, data: () => ({ userId: "actual-owner" }) }),
      set,
      update,
    }));
    await expect(transitionIdeaToBuilding("idea-1", "other-user")).rejects.toThrow("Only the idea owner");
    expect(set).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  it("does not create another snapshot if already Building", async () => {
    const set = vi.fn();
    const update = vi.fn();
    mocks.runTransaction.mockImplementation(async (_db, operation) => operation({
      get: async () => ({ exists: () => true, data: () => ({ userId: "owner", executionStatus: "Building", currentVersion: 4 }) }),
      set,
      update,
    }));
    await expect(transitionIdeaToBuilding("idea-1", "owner")).resolves.toBe(4);
    expect(set).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });
});
