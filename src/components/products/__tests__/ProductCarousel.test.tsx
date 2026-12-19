import type { Product } from "@spree/sdk";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));
vi.mock("@/components/products/ProductCard", () => ({
  ProductCard: ({ product, index }: { product: Product; index: number }) => (
    <h3 data-index={index}>{product.name}</h3>
  ),
}));
vi.mock("@/components/products/ProductCardSkeleton", () => ({
  ProductCardSkeleton: () => <div data-skeleton="" />,
}));

import { ProductCarouselSkeleton } from "@/components/products/LazyProductCarousel";
import { ProductCarousel } from "@/components/products/ProductCarousel";

function products(count: number): Product[] {
  return Array.from(
    { length: count },
    (_, i) => ({ id: `prod_${i}`, name: `Product ${i}` }) as Product,
  );
}

describe("ProductCarousel", () => {
  it("uses a desktop skeleton until the viewport is known", () => {
    const html = renderToString(
      <ProductCarousel products={products(16)} basePath="/us/en" />,
    );

    expect(html.match(/<h3/g)).toHaveLength(16);
    expect(html.match(/data-skeleton=/g)).toHaveLength(12);
  });

  it("uses four desktop skeleton cards below xl and eight at xl", () => {
    const { container } = render(<ProductCarouselSkeleton />);
    const medium = container.querySelector(
      ".lg\\:grid.xl\\:hidden",
    ) as HTMLElement;
    const extraLarge = container.querySelector(".xl\\:grid") as HTMLElement;

    expect(medium.children).toHaveLength(4);
    expect(extraLarge.children).toHaveLength(8);
  });

  it("pages through four cards at a time on desktop", () => {
    const { container } = render(
      <ProductCarousel products={products(6)} basePath="/us/en" />,
    );
    const desktop = container.querySelector(".lg\\:block") as HTMLElement;
    const pages = desktop.querySelectorAll(".grid-cols-4");

    expect(pages).toHaveLength(2);
    expect(
      within(pages[0] as HTMLElement).getAllByRole("heading"),
    ).toHaveLength(4);
    expect(pages[1]).toHaveAttribute("inert");
    expect(
      screen.queryByRole("button", { name: "carouselPrev" }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "carouselNext" }));

    expect(pages[0]).toHaveAttribute("inert");
    expect(pages[1]).not.toHaveAttribute("inert");
    expect(
      screen.queryByRole("button", { name: "carouselNext" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "carouselPrev" }),
    ).toBeInTheDocument();
  });

  it("pages through eight cards at a time at extra-large widths", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        matches: query === "(min-width: 80rem)",
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );

    const { container } = render(
      <ProductCarousel products={products(16)} basePath="/us/en" />,
    );
    const desktop = container.querySelector(".lg\\:block") as HTMLElement;
    const pages = desktop.querySelectorAll(".xl\\:grid-cols-8");

    expect(pages).toHaveLength(2);
    expect(
      within(pages[0] as HTMLElement).getAllByRole("heading"),
    ).toHaveLength(8);
    expect(pages[1]).toHaveAttribute("inert");
  });

  it("shows no page buttons when one page holds every card", () => {
    render(<ProductCarousel products={products(4)} basePath="/us/en" />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("lists every card in the mobile scroller with its list position", () => {
    const { container } = render(
      <ProductCarousel products={products(3)} basePath="/us/en" />,
    );
    const mobile = container.querySelector(".snap-x") as HTMLElement;
    const cards = within(mobile).getAllByRole("heading");

    expect(cards.map((card) => card.dataset.index)).toEqual(["0", "1", "2"]);
  });
});
