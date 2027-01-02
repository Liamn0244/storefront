import type { Product } from "@spree/sdk";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  PRODUCT_CARD_FIELDS,
  PRODUCT_CARD_SWATCH_EXPAND,
} from "@/lib/data/cached";
import { BENEFIT_PRODUCT_SLUG, Benefits } from "./Benefits";

vi.mock("next/cache", () => ({
  navigation: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("next-intl/server", () => ({
  getTranslations: () =>
    Promise.resolve((key: string) => (key === "benefits" ? "Benefits" : key)),
}));

vi.mock("@/lib/data/products", () => ({
  getProduct: vi.fn(),
}));

vi.mock("@/components/products/ProductCard", () => ({
  ProductCard: ({ product }: { product: Product }) => (
    <article>{product.name}</article>
  ),
}));

describe("Benefits", () => {
  it("looks up only the fixed VPS Level 0 product in the same card grid", async () => {
    const { getProduct } = await import("@/lib/data/products");
    vi.mocked(getProduct).mockResolvedValue({
      id: "prod-benefit",
      name: "Aierior VPS Level 0",
      slug: BENEFIT_PRODUCT_SLUG,
    } as Product);

    const component = await Benefits({
      basePath: "/us/en",
      locale: "en",
    });
    render(component);

    expect(getProduct).toHaveBeenCalledWith(BENEFIT_PRODUCT_SLUG, {
      fields: PRODUCT_CARD_FIELDS,
      expand: PRODUCT_CARD_SWATCH_EXPAND,
    });
    expect(screen.getByRole("heading")).toHaveTextContent("Benefits");
    expect(screen.getByRole("region", { name: "Benefits" })).toHaveClass(
      "xl:mt-32",
    );
    expect(screen.getByRole("region", { name: "Benefits" })).toHaveClass(
      "xl:sticky",
    );
    expect(screen.getByRole("region", { name: "Benefits" })).toHaveClass(
      "xl:border",
    );

    const grid = screen.getByText("Aierior VPS Level 0").closest("div");
    expect(grid).toHaveClass("md:grid-cols-4");
    expect(grid).toHaveClass("xl:grid-cols-1");
  });

  it("does not substitute another slug", async () => {
    const { getProduct } = await import("@/lib/data/products");
    vi.mocked(getProduct).mockResolvedValue({
      id: "prod-other",
      name: "Aierior VPS Level 1",
      slug: "aierior-vps-level-1",
    } as Product);

    const component = await Benefits({
      basePath: "/us/en",
      locale: "en",
    });

    expect(component).toBeNull();
  });
});
