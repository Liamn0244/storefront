import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BreadcrumbNav } from "@/components/navigation/BreadcrumbNav";
import { routeParams } from "@/i18n/route-params";
import { storeApiOptions } from "@/lib/codes";
import { cachedGetPolicy, getPolicy } from "@/lib/data/policies";
import { getStore } from "@/lib/data/store";
import { markdownUrl } from "@/lib/markdown/rewrites";
import {
  buildLocalizedAlternates,
  localizedPageUrl,
  translationFingerprint,
} from "@/lib/metadata/alternates";
import { getStoreUrl } from "@/lib/store";

interface PolicyPageProps {
  params: Promise<{
    country: string;
    locale: string;
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: PolicyPageProps): Promise<Metadata> {
  const { country, locale, slug } = routeParams(await params);
  const [policy, store] = await Promise.all([
    getPolicy(slug, storeApiOptions({ country, locale })),
    getStore(locale),
  ]);

  if (!policy) {
    const t = await getTranslations({
      locale: locale as Locale,
      namespace: "policies",
    });
    return {
      title: t("policyNotFound"),
      description: t("noContent"),
    };
  }

  const description = `${policy.name} — ${store.name}`;
  const storeUrl = getStoreUrl();
  const localizedAlternates = storeUrl
    ? await buildLocalizedAlternates({
        storeUrl,
        country,
        locale,
        path: `/policies/${policy.slug}`,
        currentResourceFingerprint: policyTranslationFingerprint(policy),
        // A guest who switches the language follows these to the translation.
        openToGuests: true,
        resolvePath: async (target) => {
          const localizedPolicy = await cachedGetPolicy(
            policy.id,
            storeApiOptions(target),
          );
          return localizedPolicy
            ? {
                path: `/policies/${localizedPolicy.slug}`,
                fingerprint: policyTranslationFingerprint(localizedPolicy),
              }
            : undefined;
        },
      })
    : undefined;

  return {
    title: policy.name,
    description,
    ...(localizedAlternates && storeUrl
      ? {
          alternates: {
            canonical: localizedAlternates.canonical,
            languages: localizedAlternates.languages,
            types: {
              "text/markdown": markdownUrl(
                localizedPageUrl(
                  storeUrl,
                  country,
                  locale,
                  `/policies/${policy.slug}`,
                ),
              ),
            },
          },
        }
      : {}),
    openGraph: {
      title: policy.name,
      description,
      ...(localizedAlternates ? { url: localizedAlternates.canonical } : {}),
    },
  };
}

export default async function PolicyPage({
  params,
}: PolicyPageProps): Promise<React.JSX.Element> {
  const { country, slug, locale } = routeParams(await params);
  const basePath = `/${country}/${locale}`;
  const [policy, t, tNavigation] = await Promise.all([
    getPolicy(slug, storeApiOptions({ country, locale })),
    getTranslations({ locale: locale as Locale, namespace: "policies" }),
    getTranslations({ locale: locale as Locale, namespace: "navigation" }),
  ]);

  if (!policy) {
    notFound();
  }

  return (
    <>
      <header className="mx-auto w-full max-w-7xl px-5 py-10 md:px-8 md:py-16">
        <BreadcrumbNav
          items={[
            { label: tNavigation("home"), href: basePath },
            { label: t("eyebrow") },
            { label: policy.name },
          ]}
          label={tNavigation("breadcrumb")}
          className="mb-6 text-sm text-muted-foreground md:mb-8"
          currentClassName="truncate text-foreground"
          linkClassName="truncate transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
        />
        <h1 className="text-3xl leading-tight font-light tracking-tight break-words text-foreground md:text-4xl xl:text-5xl">
          {policy.name}
        </h1>
      </header>
      <section className="mx-auto w-full max-w-7xl px-5 pb-16 md:px-8 md:pb-24">
        <div className="max-w-3xl border-t border-border pt-8">
          {policy.body_html ? (
            <div
              className="prose max-w-none text-body font-light text-muted-foreground"
              dangerouslySetInnerHTML={{ __html: policy.body_html }}
            />
          ) : policy.body ? (
            <div className="prose max-w-none text-body font-light whitespace-pre-wrap text-muted-foreground">
              {policy.body}
            </div>
          ) : (
            <p className="text-body font-light text-muted-foreground">
              {t("noContent")}
            </p>
          )}
        </div>
      </section>
    </>
  );
}

function policyTranslationFingerprint(policy: {
  name: string;
  slug: string;
  body: string | null;
  body_html: string | null;
}): string {
  return translationFingerprint(
    policy.name,
    policy.slug,
    policy.body,
    policy.body_html,
  );
}
