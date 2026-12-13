import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  collection: vi.fn((...args: unknown[]) => ({ kind: "collection", args })),
  query: vi.fn((...args: unknown[]) => ({ kind: "query", args })),
  where: vi.fn((...args: unknown[]) => ({ kind: "where", args })),
  getDocs: vi.fn(),
  serverTimestamp: vi.fn(() => "SERVER_TIME"),
  orderBy: vi.fn((field: string, direction: string) => ({ field, direction })),
  listeners: [] as Array<{ next: (snap: { docs: Array<{ id: string; data: () => object }> }) => void; error?: (error: Error) => void; stop: ReturnType<typeof vi.fn> }>,
  onSnapshot: vi.fn(),
  doc: vi.fn((...args: unknown[]) => ({ kind: "doc", args })),
  limit: vi.fn((n: number) => ({ limit: n })),
  runTransaction: vi.fn(),
  writeBatch: vi.fn(),
}));

vi.mock("firebase/firestore", () => ({
  collection: mocks.collection,
  query: mocks.query,
  where: mocks.where,
  getDocs: mocks.getDocs,
  serverTimestamp: mocks.serverTimestamp,
  orderBy: mocks.orderBy,
  onSnapshot: mocks.onSnapshot,
  doc: mocks.doc,
  limit: mocks.limit,
  runTransaction: mocks.runTransaction,
  writeBatch: mocks.writeBatch,
}));
vi.mock("@/lib/firebase", () => ({ db: { name: "test-db" } }));

import { getOrCreateChat, mergeLatestMessages, sendMessage, subscribeToMessages } from "@/lib/messaging";

describe("messaging service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listeners.length = 0;
    mocks.getDocs.mockResolvedValue({ docs: [] });
    mocks.onSnapshot.mockImplementation((_q, next, error) => {
      const listener = { next, error, stop: vi.fn() };
      mocks.listeners.push(listener);
      return listener.stop;
    });
  });

  it("creates one atomic message and parent summary batch", async () => {
    const batch = { set: vi.fn(), update: vi.fn(), commit: vi.fn().mockResolvedValue(undefined) };
    mocks.writeBatch.mockReturnValue(batch);

    await sendMessage("chat-1", "user-1", "  Hello  ");

    expect(batch.set).toHaveBeenCalledWith(expect.objectContaining({ kind: "doc" }), {
      senderId: "user-1", text: "Hello", createdAt: "SERVER_TIME",
    });
    expect(batch.update).toHaveBeenCalledWith(expect.objectContaining({ kind: "doc" }), {
      lastMessage: "Hello", lastMessageSender: "user-1", updatedAt: "SERVER_TIME",
    });
    expect(batch.commit).toHaveBeenCalledOnce();
  });

  it("rejects an empty message without writing", async () => {
    await expect(sendMessage("chat-1", "user-1", "  ")).rejects.toThrow();
    expect(mocks.writeBatch).not.toHaveBeenCalled();
  });

  it("creates a deterministic pair chat once across repeated requests", async () => {
    const records = new Map<string, { participants: string[] }>();
    mocks.runTransaction.mockImplementation(async (_db, operation) => operation({
      get: async (ref: { args: unknown[] }) => {
        const id = String(ref.args[2]);
        const data = records.get(id);
        return { exists: () => Boolean(data), data: () => data };
      },
      set: (ref: { args: unknown[] }, value: { participants: string[] }) => records.set(String(ref.args[2]), value),
    }));

    const first = await getOrCreateChat("user/1", "user 2");
    const second = await getOrCreateChat("user 2", "user/1");
    expect(second).toBe(first);
    expect(records.size).toBe(1);
    await expect(getOrCreateChat("same", "same")).rejects.toThrow();
  });

  it("merges legacy and canonical timestamps, de-duplicates and returns newest 100 chronologically", () => {
    const canonical = Array.from({ length: 120 }, (_, i) => ({ id: `m${i}`, senderId: "u", text: "x", createdAt: i }));
    const legacy = [{ id: "legacy", senderId: "u", text: "old", timestamp: 5 }, canonical[119]];
    const result = mergeLatestMessages(canonical, legacy);
    expect(result).toHaveLength(100);
    expect(result[0].id).toBe("m20");
    expect(result.at(-1)?.id).toBe("m119");
    expect(result.filter((m) => m.id === "m119")).toHaveLength(1);
  });

  it("cleans up both timestamp listeners and forwards listener errors", () => {
    const onError = vi.fn();
    const stop = subscribeToMessages("chat-1", vi.fn(), onError);
    expect(mocks.listeners).toHaveLength(2);
    mocks.listeners[0].error?.(new Error("offline"));
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: "offline" }));
    stop();
    expect(mocks.listeners.every((listener) => listener.stop.mock.calls.length === 1)).toBe(true);
  });

  it("subscribes to descending bounded queries, then renders chronologically", () => {
    const onMessages = vi.fn();
    subscribeToMessages("chat-1", onMessages);
    expect(mocks.orderBy).toHaveBeenCalledWith("createdAt", "desc");
    expect(mocks.orderBy).toHaveBeenCalledWith("timestamp", "desc");
    expect(mocks.limit).toHaveBeenCalledWith(100);
    mocks.listeners[0].next({ docs: [{ id: "new", data: () => ({ senderId: "u", text: "new", createdAt: 20 }) }] });
    mocks.listeners[1].next({ docs: [{ id: "old", data: () => ({ senderId: "u", text: "old", timestamp: 10 }) }] });
    expect(onMessages).toHaveBeenLastCalledWith([
      expect.objectContaining({ id: "old" }),
      expect.objectContaining({ id: "new" }),
    ]);
  });
});
