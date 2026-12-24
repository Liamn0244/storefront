import { decodeJwtUserId } from "./jwt";

export const RSC_CACHE_SCOPE_COOKIE = "_spree_rsc_scope";
export const GUEST_RSC_CACHE_SCOPE = "guest";
export const NO_RSC_CACHE_SCOPE = "none";

/**
 * An opaque, stable cache scope for RSC responses that depend on the buyer.
 * The JWT itself and the numeric customer id never enter CacheStorage keys,
 * cookies, response headers, or browser logs.
 */
export async function getRscCacheScope(
  token: string | undefined,
): Promise<string> {
  if (!token) return GUEST_RSC_CACHE_SCOPE;

  const userId = decodeJwtUserId(token);
  if (!userId) return NO_RSC_CACHE_SCOPE;

  if (!globalThis.crypto?.subtle) return NO_RSC_CACHE_SCOPE;

  const input = new TextEncoder().encode(`storefront-rsc:${userId}`);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", input);
  const hex = Array.from(new Uint8Array(digest))
    .slice(0, 12)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return `customer-${hex}`;
}
