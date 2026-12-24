import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { describe, expect, it, vi } from "vitest";

function loadServiceWorkerContext(): vm.Context {
  const source = readFileSync(join(process.cwd(), "public/sw.js"), "utf8");
  const context = vm.createContext({
    self: {
      addEventListener: vi.fn(),
      skipWaiting: vi.fn(),
      clients: { claim: vi.fn() },
    },
    caches: {
      keys: vi.fn().mockResolvedValue([]),
      open: vi.fn(),
      delete: vi.fn(),
    },
    fetch: vi.fn(),
    Request,
    Response,
    Headers,
    URL,
  });
  vm.runInContext(source, context);
  return context;
}

describe("storefront RSC service worker", () => {
  it("caches successful whitelisted RSC responses without a proxy marker", async () => {
    const context = loadServiceWorkerContext();
    const isCacheableResponse = vm.runInContext(
      "isCacheableResponse",
      context,
    ) as (response: Response) => Promise<boolean>;

    await expect(
      isCacheableResponse(new Response("rsc", { status: 200 })),
    ).resolves.toBe(true);
  });

  it("does not cache a failed RSC response", async () => {
    const context = loadServiceWorkerContext();
    const isCacheableResponse = vm.runInContext(
      "isCacheableResponse",
      context,
    ) as (response: Response) => Promise<boolean>;

    await expect(
      isCacheableResponse(new Response("not found", { status: 404 })),
    ).resolves.toBe(false);
  });

  it("does not treat Next prefetch requests as navigation cache entries", () => {
    const context = loadServiceWorkerContext();
    const isPrefetchRequest = vm.runInContext("isPrefetchRequest", context) as (
      request: Request,
    ) => boolean;

    expect(
      isPrefetchRequest(
        new Request("https://store.example/us/en/products/test", {
          headers: { "Next-Router-Prefetch": "1" },
        }),
      ),
    ).toBe(true);
    expect(
      isPrefetchRequest(
        new Request("https://store.example/us/en/products/test", {
          headers: { RSC: "1" },
        }),
      ),
    ).toBe(false);
  });

  it("removes Next's RSC nonce from cache keys", () => {
    const context = loadServiceWorkerContext();
    const canonicalCacheKey = vm.runInContext("canonicalCacheKey", context) as (
      request: Request,
    ) => Request;

    const request = new Request(
      "https://store.example/us/en/products/test?b=2&_rsc=live123&a=1",
    );

    expect(canonicalCacheKey(request).url).toBe(
      "https://store.example/us/en/products/test?a=1&b=2",
    );
  });

  it("separates RSC entries by the Next router state tree", () => {
    const context = loadServiceWorkerContext();
    const canonicalCacheKey = vm.runInContext("canonicalCacheKey", context) as (
      request: Request,
    ) => Request;

    const first = canonicalCacheKey(
      new Request("https://store.example/us/en/products/test?_rsc=first", {
        headers: { "Next-Router-State-Tree": "category-route" },
      }),
    );
    const second = canonicalCacheKey(
      new Request("https://store.example/us/en/products/test?_rsc=second", {
        headers: { "Next-Router-State-Tree": "listing-route" },
      }),
    );

    expect(first.url).not.toBe(second.url);
  });
});
