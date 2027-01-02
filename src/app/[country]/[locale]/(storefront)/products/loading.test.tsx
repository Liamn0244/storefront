import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ProductsLoading from "./loading";

const searchParams = vi.hoisted(() => ({
  value: new URLSearchParams(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => searchParams.value,
}));

vi.mock("@/components/products/ProductListingSkeleton", () => ({
  ProductListingSkeleton: () => null,
}));

describe("ProductsLoading", () => {
  beforeEach(() => {
    searchParams.value = new URLSearchParams();
  });

  it("shows the catalog description placeholder without a query", () => {
    const { container } = render(<ProductsLoading />);

    expect(container.querySelectorAll(".animate-pulse")).toHaveLength(4);
  });

  it("omits the catalog description placeholder for search results", () => {
    searchParams.value = new URLSearchParams({ q: "shirt" });
    const { container } = render(<ProductsLoading />);

    expect(container.querySelectorAll(".animate-pulse")).toHaveLength(3);
  });
});
