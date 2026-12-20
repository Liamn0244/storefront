import type { Policy } from "@spree/sdk";
import { POLICY_LINKS } from "@/lib/constants/policies";

export type TranslatedPolicyLabels = Partial<
  Record<(typeof POLICY_LINKS)[number]["nameKey"], string>
>;

/**
 * Keep storefront policy presentation in the configured order, but link to
 * the localized name and slug returned by the Store API.
 */
export function resolvePolicyLinks(
  policies: Policy[],
  translatedLabels: TranslatedPolicyLabels = {},
): Policy[] {
  const normalizedPolicies = policies.map((policy) => ({
    policy,
    normalizedName: normalizePolicyText(policy.name),
    normalizedSlug: normalizePolicyText(policy.slug),
  }));

  return POLICY_LINKS.flatMap((configured) => {
    const normalizedConfiguredName = normalizePolicyText(configured.name);
    const translatedName = translatedLabels[configured.nameKey];
    const normalizedTranslatedName = translatedName
      ? normalizePolicyText(translatedName)
      : undefined;
    const normalizedConfiguredSlug = normalizePolicyText(configured.slug);

    const match = normalizedPolicies.find(
      ({ normalizedName, normalizedSlug }) =>
        normalizedSlug === normalizedConfiguredSlug ||
        normalizedName === normalizedConfiguredName ||
        (normalizedTranslatedName !== undefined &&
          normalizedName === normalizedTranslatedName),
    );

    return match ? [match.policy] : [];
  });
}

function normalizePolicyText(value: string): string {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
