import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProductsPage from "./page";

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(
    async ({ namespace }: { namespace: "navigation" | "products" }) =>
      (key: string, values?: { query?: string }) => {
        if (namespace === "navigation") {
          return key === "home"
            ? "Home"
            : key === "breadcrumb"
              ? "Breadcrumb"
              : key;
        }
        if (key === "allProducts") return "All Products";
        if (key === "searchResultsFor")
          return `Search results for ${values?.query}`;
        if (key === "browseCollection") return "Browse the collection";
        return key;
      },
  ),
}));

vi.mock("@/lib/data/markets", () => ({
  resolveCurrency: vi.fn().mockResolvedValue("USD"),
}));

vi.mock("@/lib/data/products", () => ({
  getProducts: vi.fn(),
  getProductFilters: vi.fn(),
}));

vi.mock("@/components/products/ProductListing", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("@/components/products/ProductListing")
  >()),
  ListingCount: () => null,
  ProductListing: () => null,
}));

describe("ProductsPage", () => {
  it("renders Home and All Products for the catalog index", async () => {
    render(
      await ProductsPage({
        params: Promise.resolve({ country: "us", locale: "en" }),
        searchParams: Promise.resolve({}),
      }),
    );

    const navigation = screen.getByRole("navigation", {
      name: "Breadcrumb",
    });
    expect(navigation.querySelector('a[href="/us/en"]')).toHaveTextContent(
      "Home",
    );
    expect(navigation.querySelector('[aria-current="page"]')).toHaveTextContent(
      "All Products",
    );
  });

  it("adds the search results title after All Products", async () => {
    render(
      await ProductsPage({
        params: Promise.resolve({ country: "us", locale: "en" }),
        searchParams: Promise.resolve({ q: "shirt" }),
      }),
    );

    const navigation = screen.getByRole("navigation", {
      name: "Breadcrumb",
    });
    expect(
      navigation.querySelector('a[href="/us/en/products"]'),
    ).toHaveTextContent("All Products");
    expect(navigation.querySelector('[aria-current="page"]')).toHaveTextContent(
      "Search results for shirt",
    );
  });
});
