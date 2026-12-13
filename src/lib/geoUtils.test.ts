import { describe, expect, it, vi } from "vitest";
import { toMapProblem } from "@/lib/geoUtils";
import { includeRequestedProblem, requestedProblemId } from "@/lib/problemSelection";

describe("toMapProblem", () => {
  it("maps current problem documents stored with category, userId and open status", () => {
    expect(toMapProblem("problem-1", {
      title: "Unsafe crossing",
      description: "People have no safe route across the road.",
      category: "Public Safety",
      userId: "owner-1",
      status: "open",
      location: { lat: 0, lng: 77.5, city: "Test City" },
    })).toEqual({
      id: "problem-1",
      title: "Unsafe crossing",
      idea: "People have no safe route across the road.",
      category: "Public Safety",
      lat: 0,
      lng: 77.5,
      city: "Test City",
      engagementScore: 20,
      likesCount: 0,
      views: 0,
      userId: "owner-1",
      authorUsername: "owner-1",
      type: "problem",
    });
  });

  it("supports legacy public documents with sector and creatorId fields", () => {
    const problem = toMapProblem("legacy-1", {
      title: "Water access",
      description: "Seasonal shortage.",
      sector: "Climate",
      creatorId: "creator-1",
      visibility: "public",
      severity: "high",
      location: { lat: 12, lng: 76, city: "Kochi" },
    });

    expect(problem).toMatchObject({
      category: "Climate",
      userId: "creator-1",
      engagementScore: 50,
      type: "problem",
    });
  });

  it("excludes solved problems and records without valid coordinates", () => {
    expect(toMapProblem("solved", {
      status: "solved",
      location: { lat: 12, lng: 76 },
    })).toBeNull();
    expect(toMapProblem("no-location", { status: "open" })).toBeNull();
    expect(toMapProblem("invalid-location", {
      status: "open",
      location: { lat: Number.NaN, lng: 76 },
    })).toBeNull();
  });
});

describe("problem URL selection", () => {
  it("reads and decodes a linked problem ID from the URL query", () => {
    expect(requestedProblemId("?source=map&problemId=problem%2F123")).toBe("problem/123");
  });

  it("returns null when the URL has no problem selection", () => {
    expect(requestedProblemId("?source=map")).toBeNull();
  });

  it("loads and preselects a linked problem outside the first-page results", async () => {
    const current = [{ id: "recent", title: "Recent", description: "" }];
    const load = vi.fn().mockResolvedValue({ id: "older", title: "Older problem", description: "Details" });
    await expect(includeRequestedProblem("?problemId=older", current, load)).resolves.toEqual({
      problemId: "older",
      problems: [{ id: "older", title: "Older problem", description: "Details" }, ...current],
    });
    expect(load).toHaveBeenCalledWith("older");
  });

  it("avoids fetching a requested problem already in the current options", async () => {
    const current = [{ id: "recent", title: "Recent", description: "" }];
    const load = vi.fn();
    await expect(includeRequestedProblem("?problemId=recent", current, load)).resolves.toEqual({
      problemId: "recent", problems: current,
    });
    expect(load).not.toHaveBeenCalled();
  });
});
