import { describe, expect, it } from "vitest";
import { problemCreateSchema, legacyProblemReadShapeSchema } from "@/lib/problemContracts";
import { toMapProblem } from "@/lib/geoUtils";

const validProblem = {
  title: "Unsafe pedestrian crossing",
  description: "People crossing here have poor visibility and no protected crossing.",
  category: "Civic",
  location: { lat: 12.97, lng: 77.59, city: "Bangalore", geohash: "tdr1v9" },
};

describe("problem write contract", () => {
  it("accepts the current create shape", () => {
    expect(problemCreateSchema.parse(validProblem)).toEqual(validProblem);
  });

  it("rejects invalid coordinates and client-supplied server fields", () => {
    expect(problemCreateSchema.safeParse({ ...validProblem, location: { ...validProblem.location, lat: 95 } }).success).toBe(false);
    expect(problemCreateSchema.safeParse({ ...validProblem, userId: "forged" }).success).toBe(false);
    expect(problemCreateSchema.safeParse({ ...validProblem, status: "solved" }).success).toBe(false);
  });

  it("recognizes source-observed legacy field aliases without changing stored records", () => {
    const legacy = { title: "Legacy", description: "Observed alternate problem shape", sector: "Civic", creatorId: "user-1", visibility: "public", location: { lat: 12.9, lng: 77.5, city: "Bangalore", legacyCode: 1 } };
    expect(legacyProblemReadShapeSchema.safeParse(legacy).success).toBe(true);
    expect(toMapProblem("legacy-1", legacy)?.userId).toBe("user-1");
    expect(toMapProblem("legacy-1", legacy)?.category).toBe("Civic");
  });
});
