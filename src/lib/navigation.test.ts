import { describe, expect, it } from "vitest";
import { isRouteActive } from "@/lib/navigation";

describe("isRouteActive", () => {
  it("matches the route itself and its nested pages", () => {
    expect(isRouteActive("/messages", "/messages")).toBe(true);
    expect(isRouteActive("/messages/chat-1", "/messages")).toBe(true);
  });

  it("does not match similarly prefixed routes", () => {
    expect(isRouteActive("/messages-old", "/messages")).toBe(false);
  });

  it("matches the home route exactly", () => {
    expect(isRouteActive("/", "/")).toBe(true);
    expect(isRouteActive("/about", "/")).toBe(false);
  });
});
