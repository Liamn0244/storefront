import type { Category } from "@spree/sdk";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getCategories } = vi.hoisted(() => ({ getCategories: vi.fn() }));

vi.mock("@/lib/data/categories", () => ({ getCategories }));
vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}));

import { FeaturedCategoriesSection } from "@/components/home/FeaturedCategoriesSection";

function category(
  id: string,
  image_url: string | null = null,
  square_image_url: string | null = null,
): Category {
  return {
    id,
    name: `Category ${id}`,
    permalink: `cat-${id}`,
    image_url,
    square_image_url,
  } as Category;
}

async function renderSection() {
  render(
    await FeaturedCategoriesSection({
      basePath: "/us/en",
      locale: "en",
      country: "us",
    }),
  );
}

describe("FeaturedCategoriesSection", () => {
  beforeEach(() => {
    getCategories.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("links up to eight categories, those with an image first", async () => {
    getCategories.mockResolvedValue({
      data: [
        category("1"),
        category("2", "https://cdn.example/2.jpg"),
        category("3", null, "https://cdn.example/3.jpg"),
        category("4"),
        category("5"),
        category("6"),
        category("7"),
        category("8"),
        category("9"),
      ],
    });

    await renderSection();

    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/us/en/c/cat-2",
      "/us/en/c/cat-3",
      "/us/en/c/cat-1",
      "/us/en/c/cat-4",
      "/us/en/c/cat-5",
      "/us/en/c/cat-6",
      "/us/en/c/cat-7",
      "/us/en/c/cat-8",
    ]);
    expect(screen.getByRole("img", { name: "Category 2" })).toHaveAttribute(
      "src",
      "https://cdn.example/2.jpg",
    );
    expect(screen.getByRole("img", { name: "Category 2" })).toHaveAttribute(
      "sizes",
      "(min-width: 1280px) 16.666vw, (min-width: 768px) 25vw, 50vw",
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "featuredCategories" }),
    ).toBeInTheDocument();
    const grid = links[0].parentElement;
    expect(grid).toHaveClass("grid-cols-2");
    expect(grid).toHaveClass("md:grid-cols-4");
    expect(grid).toHaveClass("xl:grid-cols-6");
    const section = screen
      .getByRole("heading", { level: 2 })
      .closest("section");
    expect(section).toHaveClass("mt-16");
    expect(section).toHaveClass("md:mt-24");
    expect(section).toHaveClass("pb-16");
    expect(section).toHaveClass("md:pb-24");
  });

  it("says so when the store has no categories", async () => {
    getCategories.mockResolvedValue({ data: [] });

    await renderSection();

    expect(screen.getByText("noCategories")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("shows an error message when categories fail to load", async () => {
    getCategories.mockRejectedValue(new Error("down"));

    await renderSection();

    expect(screen.getByText("categoriesLoadFailed")).toBeInTheDocument();
  });
});
