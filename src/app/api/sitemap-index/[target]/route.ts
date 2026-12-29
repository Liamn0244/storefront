import { cacheLife } from "next/cache";
import {
  countTargetSitemaps,
  listSitemapTargets,
  resolveBaseUrl,
} from "@/app/sitemap";

interface RouteContext {
  params: Promise<{ target: string }>;
}

const XML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => XML_ENTITIES[char]);
}

/** One country/locale's chunk ids, recounted in the background every hour. */
async function cachedTargetChunkIds(
  targetKey: string,
): Promise<string[] | undefined> {
  "use cache";
  try {
    const chunks = await countTargetSitemaps(targetKey);
    cacheLife("hours");
    return chunks?.map(({ id }) => id);
  } catch (error) {
    // Kept for minutes only, so a Store API outage doesn't pin an empty index.
    cacheLife("minutes");
    throw error;
  }
}

/**
 * The sitemap index of one country/locale, at `/sitemap-{target}.xml` (see
 * the rewrite in next.config.ts), listing its `/sitemap/{target}_{n}.xml`
 * chunks. robots.txt names one index per country/locale, so its length
 * follows the Markets, not the catalog.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext,
): Promise<Response> {
  const targetKey = (await params).target.toLowerCase();
  const baseUrl = resolveBaseUrl();
  if (!baseUrl) return new Response("Not Found", { status: 404 });

  let chunkIds: string[] | undefined;
  try {
    // Checked against the cached Market list first, so an unknown key never
    // gets a cache entry of its own.
    if (!(await listSitemapTargets()).includes(targetKey)) {
      return new Response("Not Found", { status: 404 });
    }
    chunkIds = await cachedTargetChunkIds(targetKey);
  } catch (error) {
    // The key may not have been checked yet; keep request input out of the log.
    const loggedKey = targetKey.replace(/[^a-z0-9_-]/g, "?").slice(0, 32);
    console.error(`Sitemap index failed for ${loggedKey}.`, error);
    return new Response("Service Unavailable", {
      status: 503,
      headers: { "Retry-After": "300" },
    });
  }
  if (!chunkIds) return new Response("Not Found", { status: 404 });

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...chunkIds.map(
      (id) =>
        `<sitemap><loc>${escapeXml(`${baseUrl}/sitemap/${id}.xml`)}</loc></sitemap>`,
    ),
    "</sitemapindex>",
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
