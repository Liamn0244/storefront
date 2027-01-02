import type { Category } from "@spree/sdk";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProductBreadcrumbs } from "./ProductBreadcrumbs";

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(
    async ({ namespace }: { namespace: "navigation" | "products" }) =>
      (key: string) => {
        if (namespace === "navigation") {
          return key === "home"
            ? "Home"
            : key === "breadcrumb"
              ? "Breadcrumb"
              : key;
        }
        return key === "allProducts" ? "All products" : key;
      },
  ),
}));

describe("ProductBreadcrumbs", () => {
  it("ends with the product name for a categorized product", async () => {
    const category = {
      id: "ctg_shirts",
      name: "Shirts",
      permalink: "shirts",
      ancestors: [
        {
          id: "ctg_clothing",
          name: "Clothing",
          permalink: "clothing",
        },
      ],
    } as Category;

    render(
      await ProductBreadcrumbs({
        basePath: "/us/en",
        category,
        productName: "Blue Shirt",
        locale: "en",
      }),
    );

    const navigation = screen.getByRole("navigation", {
      name: "Breadcrumb",
    });
    expect(navigation.querySelector('a[href="/us/en"]')).toHaveTextContent(
      "Home",
    );
    expect(
      navigation.querySelector('a[href="/us/en/c/clothing"]'),
    ).toHaveTextContent("Clothing");
    expect(
      navigation.querySelector('a[href="/us/en/c/shirts"]'),
    ).toHaveTextContent("Shirts");
    expect(navigation.querySelector('[aria-current="page"]')).toHaveTextContent(
      "Blue Shirt",
    );
  });

  it("falls back to the all-products page and ends with the product name", async () => {
    render(
      await ProductBreadcrumbs({
        basePath: "/us/en",
        category: undefined,
        productName: "Blue Shirt",
        locale: "en",
      }),
    );

    const navigation = screen.getByRole("navigation", {
      name: "Breadcrumb",
    });
    expect(
      navigation.querySelector('a[href="/us/en/products"]'),
    ).toHaveTextContent("All products");
    expect(navigation.querySelector('[aria-current="page"]')).toHaveTextContent(
      "Blue Shirt",
    );
  });
});
