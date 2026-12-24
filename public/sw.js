const CACHE_PREFIX = "storefront-rsc-v1-";
const FRESH_MS = 60 * 1000;
const MAX_STALE_MS = 24 * 60 * 60 * 1000;
const MAX_ENTRIES_PER_SCOPE = 100;
const RSC_SCOPE_COOKIE = "_spree_rsc_scope";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter(
            (name) =>
              name.startsWith("storefront-rsc-v") &&
              !name.startsWith(CACHE_PREFIX),
          )
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type !== "CLEAR_CUSTOMER_RSC_CACHE") return;

  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter(
            (name) =>
              name.startsWith(CACHE_PREFIX) && name !== `${CACHE_PREFIX}guest`,
          )
          .map((name) => caches.delete(name)),
      );
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (!isRscRequest(request) || !isStorefrontRscRoute(request.url)) return;
  if (isPrefetchRequest(request)) {
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }

  event.respondWith(handleRscRequest(request, event));
});

async function handleRscRequest(request, event) {
  const scope = getScope(request);
  if (scope === "none") return fetch(request);

  const cacheName = `${CACHE_PREFIX}${scope}`;
  const cache = await caches.open(cacheName);
  const cacheKey = canonicalCacheKey(request);
  const cached = await cache.match(cacheKey, { ignoreVary: true });

  if (!cached) {
    const response = await fetch(request, { cache: "no-store" });
    if (await isCacheableResponse(response)) {
      await putWithTimestamp(cache, cacheKey, response);
    }
    return response;
  }

  const cachedAt = Number(cached.headers.get("X-SW-Cached-At") || "0");
  const age = Date.now() - cachedAt;

  if (cachedAt > 0 && age <= FRESH_MS) {
    return cached;
  }

  if (cachedAt > 0 && age > MAX_STALE_MS) {
    await cache.delete(cacheKey);
    const response = await fetch(request, { cache: "no-store" });
    if (await isCacheableResponse(response)) {
      await putWithTimestamp(cache, cacheKey, response);
    }
    return response;
  }

  eventWaitUntilRevalidate(event, request, cache, cacheKey);
  return cached;
}

function eventWaitUntilRevalidate(event, request, cache, cacheKey) {
  const promise = (async () => {
    try {
      const response = await fetch(request, { cache: "no-store" });
      if (await isCacheableResponse(response)) {
        await putWithTimestamp(cache, cacheKey, response);
      } else {
        await cache.delete(cacheKey);
      }
    } catch {
      // Keep the stale entry. The next navigation may retry revalidation.
    }
  })();

  event.waitUntil(promise);
}

function isRscRequest(request) {
  if (request.headers.get("RSC") === "1") return true;
  const accept = request.headers.get("Accept") || "";
  return accept.toLowerCase().includes("text/x-component");
}

function isPrefetchRequest(request) {
  if (request.headers.get("Next-Router-Prefetch") === "1") return true;
  if (request.headers.get("purpose") === "prefetch") return true;
  return (request.headers.get("Sec-Purpose") || "")
    .toLowerCase()
    .includes("prefetch");
}

function isStorefrontRscRoute(rawUrl) {
  const url = new URL(rawUrl);
  const path = url.pathname;

  if (/^\/[^/]+\/[^/]+\/?$/.test(path)) return true;
  if (/^\/[^/]+\/[^/]+\/c\/.+\/?$/.test(path)) return true;
  return /^\/[^/]+\/[^/]+\/products\/[^/]+\/?$/.test(path);
}

function canonicalCacheKey(request) {
  const url = new URL(request.url);
  url.hash = "";
  url.searchParams.delete("_rsc");

  const sortedEntries = Array.from(url.searchParams.entries()).sort(
    ([nameA, valueA], [nameB, valueB]) =>
      nameA.localeCompare(nameB) || valueA.localeCompare(valueB),
  );
  url.search = "";
  for (const [name, value] of sortedEntries) {
    url.searchParams.append(name, value);
  }

  const routerStateTree = request.headers.get("Next-Router-State-Tree");
  if (routerStateTree) {
    url.searchParams.append("_sw_state", hashString(routerStateTree));
  }

  return new Request(url.toString(), { method: "GET" });
}

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function getScope(request) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader
    .split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(`${RSC_SCOPE_COOKIE}=`));

  if (!match) return "guest";
  return decodeURIComponent(match.slice(RSC_SCOPE_COOKIE.length + 1));
}

async function isCacheableResponse(response) {
  if (!response.ok) return false;
  return true;
}

async function putWithTimestamp(cache, cacheKey, response) {
  const headers = new Headers(response.headers);
  headers.set("X-SW-Cached-At", String(Date.now()));
  headers.delete("Set-Cookie");
  headers.delete("Set-Cookie2");
  headers.delete("Vary");

  const cachedResponse = new Response(response.clone().body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
  await cache.put(cacheKey, cachedResponse);
  await enforceCacheLimit(cache);
}

async function enforceCacheLimit(cache) {
  const keys = await cache.keys();
  if (keys.length <= MAX_ENTRIES_PER_SCOPE) return;

  const entries = await Promise.all(
    keys.map(async (key) => {
      const response = await cache.match(key);
      return {
        key,
        cachedAt: Number(response?.headers.get("X-SW-Cached-At") || "0"),
      };
    }),
  );

  entries.sort((a, b) => a.cachedAt - b.cachedAt);
  const excess = entries.length - MAX_ENTRIES_PER_SCOPE;
  await Promise.all(
    entries.slice(0, excess).map((entry) => cache.delete(entry.key)),
  );
}
