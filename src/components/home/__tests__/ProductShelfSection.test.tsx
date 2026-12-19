import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProductShelfSection } from "@/components/home/ProductShelfSection";

describe("ProductShelfSection", () => {
  it("adds vertical spacing only between neighboring shelves", () => {
    const { container } = render(
      <ProductShelfSection
        title="Featured"
        viewAllHref="/us/en/products"
        viewAllLabel="View all"
      >
        <div>Products</div>
      </ProductShelfSection>,
    );

    const section = container.querySelector("section");
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
    expect(section).toHaveClass("[&+&]:mt-16");
    expect(section).toHaveClass("md:[&+&]:mt-24");
  });
});
