import type { Policy } from "@spree/sdk";
import { describe, expect, it } from "vitest";
import { resolvePolicyLinks } from "@/lib/utils/policies";

function policy(id: string, name: string, slug: string): Policy {
  return {
    id,
    name,
    slug,
    body: null,
    body_html: null,
    updated_at: "2026-01-01T00:00:00Z",
  };
}

describe("resolvePolicyLinks", () => {
  it("keeps the configured footer order and uses API slugs", () => {
    const policies = [
      policy("pol-terms", "Terms of Service", "terms"),
      policy("pol-privacy", "Privacy Policy", "datenschutz"),
      policy("pol-contact", "Contact Us", "kontakt"),
    ];

    expect(
      resolvePolicyLinks(policies, {
        privacyPolicy: "Privacy Policy",
        termsOfService: "Terms of Service",
        contactUs: "Contact Us",
      }).map(({ slug }) => slug),
    ).toEqual(["datenschutz", "terms", "kontakt"]);
  });

  it("matches localized policy names", () => {
    const policies = [
      policy("pol-privacy", "Datenschutzrichtlinie", "datenschutz"),
    ];

    expect(
      resolvePolicyLinks(policies, {
        privacyPolicy: "Datenschutzrichtlinie",
      }).map(({ slug }) => slug),
    ).toEqual(["datenschutz"]);
  });

  it("matches policy names with or without accents", () => {
    const policies = [
      policy("pol-privacy", "Politique de confidentialité", "confidentialite"),
    ];

    expect(
      resolvePolicyLinks(policies, {
        privacyPolicy: "Politique de confidentialite",
      }).map(({ slug }) => slug),
    ).toEqual(["confidentialite"]);
  });

  it("omits policies that the store does not publish", () => {
    expect(
      resolvePolicyLinks([
        policy("pol-custom", "Custom Policy", "custom-policy"),
      ]),
    ).toEqual([]);
  });
});
