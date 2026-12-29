// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const sitemap = vi.hoisted(() => ({
  baseUrl: "https://shop.example" as string | undefined,
  countTargetSitemaps: vi.fn(),
  listSitemapTargets: vi.fn(),
}));
vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));
vi.mock("@/app/sitemap", () => ({
  countTargetSitemaps: sitemap.countTargetSitemaps,
  listSitemapTargets: sitemap.listSitemapTargets,
  resolveBaseUrl: () => sitemap.baseUrl,
}));

import { GET } from "./route";

function request(target: string) {
  return GET(new Request(`https://shop.example/sitemap-${target}.xml`), {
    params: Promise.resolve({ target }),
  });
}

describe("sitemap index route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sitemap.baseUrl = "https://shop.example";
    sitemap.listSitemapTargets.mockResolvedValue(["us_en", "de_de"]);
    sitemap.countTargetSitemaps.mockResolvedValue([
      { id: "us_en_0" },
      { id: "us_en_1" },
    ]);
  });

  it("lists the chunks of one country and locale", async () => {
    const response = await request("US_en");

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/xml");
    const body = await response.text();
    expect(body).toContain("<sitemapindex");
    expect(body).toContain(
      "<loc>https://shop.example/sitemap/us_en_0.xml</loc>",
    );
    expect(body).toContain(
      "<loc>https://shop.example/sitemap/us_en_1.xml</loc>",
    );
    expect(sitemap.countTargetSitemaps).toHaveBeenCalledWith("us_en");
  });

  it("answers 404 without counting for a country and locale no Market serves", async () => {
    const response = await request("fr_fr");

    expect(response.status).toBe(404);
    expect(sitemap.countTargetSitemaps).not.toHaveBeenCalled();
  });

  it("answers 503 when the Store API is down", async () => {
    sitemap.listSitemapTargets.mockRejectedValue(new TypeError("fetch failed"));
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    const response = await request("us_en");

    expect(response.status).toBe(503);
    consoleError.mockRestore();
  });

  it("answers 404 without a store URL", async () => {
    sitemap.baseUrl = undefined;

    expect((await request("us_en")).status).toBe(404);
  });
});
