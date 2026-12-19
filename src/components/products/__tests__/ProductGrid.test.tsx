import type { Product } from "@spree/sdk";
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProductGrid } from "@/components/products/ProductGrid";

vi.mock("@/components/products/ProductCard", () => ({
  ProductCard: ({ product }: { product: Product }) => (
    <article>{product.name}</article>
  ),
}));

describe("ProductGrid", () => {
  it("uses four columns at md and eight at xl", () => {
    const product = {
      id: "prod-1",
      name: "T-Shirt",
    } as Product;

    const { container } = render(<ProductGrid products={[product]} />);
    const grid = container.firstElementChild;

    expect(grid).toHaveClass("md:grid-cols-4");
    expect(grid).toHaveClass("xl:grid-cols-8");
  });
});
