import type { Product } from "@spree/sdk";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RelatedProducts } from "./RelatedProducts";

vi.mock("next/cache", () => ({
  navigation: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("next-intl/server", () => ({
  getTranslations: () =>
    Promise.resolve((key: string) =>
      key === "relatedProducts" ? "Related products" : key,
    ),
}));

vi.mock("@/lib/data/products", () => ({
  getProducts: vi.fn(),
}));

vi.mock("@/lib/utils/product-card", () => ({
  RELATED_PRODUCTS_LIMIT: 8,
  selectRelatedProducts: () => [
    { id: "prod-1", name: "Related product", slug: "related-product" },
  ],
}));

vi.mock("@/components/products/ProductCard", () => ({
  ProductCard: ({ product }: { product: Product }) => (
    <article>{product.name}</article>
  ),
}));

describe("RelatedProducts", () => {
  it("uses four columns at md and eight at xl", async () => {
    const { getProducts } = await import("@/lib/data/products");
    vi.mocked(getProducts).mockResolvedValue({
      data: [],
      meta: {
        count: 1,
        pages: 1,
        page: 1,
        limit: 8,
        from: 1,
        to: 1,
        in: 1,
        previous: null,
        next: null,
      },
    });

    const component = await RelatedProducts({
      basePath: "/us/en",
      categoryId: "ctg-1",
      locale: "en",
      productId: "prod-2",
    });
    render(component);

    expect(screen.getByRole("heading")).toHaveTextContent("Related products");
    const grid = screen.getByText("Related product").closest("div");
    expect(grid).toHaveClass("md:grid-cols-4");
    expect(grid).toHaveClass("xl:grid-cols-8");
  });
});
