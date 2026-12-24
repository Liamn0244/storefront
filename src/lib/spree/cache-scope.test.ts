import { describe, expect, it } from "vitest";
import {
  GUEST_RSC_CACHE_SCOPE,
  getRscCacheScope,
  NO_RSC_CACHE_SCOPE,
} from "./cache-scope";

function jwtWithClaims(claims: Record<string, unknown>): string {
  const payload = btoa(JSON.stringify(claims))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `h.${payload}.s`;
}

describe("getRscCacheScope", () => {
  it("uses a guest scope without a token", async () => {
    await expect(getRscCacheScope(undefined)).resolves.toBe(
      GUEST_RSC_CACHE_SCOPE,
    );
  });

  it("returns no cache scope for a token without a customer id", async () => {
    await expect(
      getRscCacheScope(jwtWithClaims({ exp: 9999999999 })),
    ).resolves.toBe(NO_RSC_CACHE_SCOPE);
  });

  it("returns an opaque stable scope for a customer", async () => {
    const token = jwtWithClaims({ exp: 9999999999, user_id: "customer-42" });

    const first = await getRscCacheScope(token);
    const second = await getRscCacheScope(token);

    expect(first).toMatch(/^customer-[a-f0-9]{24}$/);
    expect(second).toBe(first);
    expect(first).not.toContain("customer-42");
  });

  it("separates scopes for different customers", async () => {
    const alice = await getRscCacheScope(
      jwtWithClaims({ exp: 9999999999, user_id: "alice" }),
    );
    const bob = await getRscCacheScope(
      jwtWithClaims({ exp: 9999999999, user_id: "bob" }),
    );

    expect(alice).not.toBe(bob);
  });
});
