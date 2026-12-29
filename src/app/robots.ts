import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { getStoreUrl } from "@/lib/store";
import { defaultSitemapTargetKey, listSitemapTargets } from "./sitemap";

/** Any later page of a Markdown listing, such as `/us/en/c/men.md?page=2`. */
const MARKDOWN_PAGINATION_RULE = "/*.md?*page=*";

export default async function robots(): Promise<MetadataRoute.Robots> {
  "use cache";
  const baseUrl = (getStoreUrl() || "").replace(/\/$/, "") || undefined;
  let targets: string[];
  try {
    // One sitemap index per country/locale (see `/sitemap-{target}.xml` in
    // next.config.ts), so this list follows the Markets, not catalog size.
    targets = await listSitemapTargets();
    // Regenerated in the background every hour, so the list follows Market
    // changes without freezing at deployment time, and crawlers get
    // robots.txt from the CDN instead of a function each time.
    cacheLife("hours");
  } catch {
    // The Store API is down (or unreachable during the build): list the
    // default country/locale, and keep that answer only for minutes.
    targets = [defaultSitemapTargetKey()];
    cacheLife("minutes");
  }

  return {
    rules: [
      {
        userAgent: "*",
        // Google, Bing and RFC 9309 apply the longest matching rule, so
        // `/*.md?*page=*` outranks `/*?*page=*` and the pages of a Markdown
        // listing stay open to agents, while HTML listings stay closed.
        allow: ["/", MARKDOWN_PAGINATION_RULE],
        disallow: [
          "/*/account",
          "/*/account/*",
          "/*/cart",
          "/*/checkout",
          "/*/checkout/*",
          "/*?*sort=*",
          "/*?*page=*",
          "/*?*filter*=*",
        ],
      },
    ],
    ...(baseUrl
      ? {
          sitemap: targets.map((target) => `${baseUrl}/sitemap-${target}.xml`),
          host: baseUrl,
        }
      : {}),
  };
}
