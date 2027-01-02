import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProductShelfSection } from "@/components/home/ProductShelfSection";

describe("ProductShelfSection", () => {
  it("adds top spacing to the first shelf and spacing between shelves", () => {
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
    expect(section).toHaveClass("pt-16");
    expect(section).toHaveClass("md:pt-24");
    expect(section).toHaveClass("[&+&]:mt-16");
    expect(section).toHaveClass("md:[&+&]:mt-24");
    expect(section).toHaveClass("[&+&]:pt-0");
    expect(section).toHaveClass("md:[&+&]:pt-0");
  });
});
