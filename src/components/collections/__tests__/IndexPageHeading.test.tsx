import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IndexPageHeading } from "@/components/collections/IndexPageHeading";

describe("IndexPageHeading", () => {
  it("renders a directory breadcrumb with the current page", () => {
    render(
      <IndexPageHeading
        title="Collections"
        breadcrumbs={[
          { label: "Home", href: "/us/en" },
          { label: "Collections" },
        ]}
        breadcrumbLabel="Breadcrumb"
      />,
    );

    const navigation = screen.getByRole("navigation", {
      name: "Breadcrumb",
    });
    expect(navigation.querySelector('a[href="/us/en"]')).toHaveTextContent(
      "Home",
    );
    expect(navigation.querySelector('[aria-current="page"]')).toHaveTextContent(
      "Collections",
    );
  });
});
