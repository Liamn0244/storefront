import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  LISTING_SECTION_CLASS_NAME,
  ListingCount,
  ListingHeader,
  ProductListing,
} from "@/components/products/ProductListing";
import { routeParams } from "@/i18n/route-params";
import { resolveCurrency } from "@/lib/data/markets";
import { getProductFilters, getProducts } from "@/lib/data/products";
import { generateProductsMetadata } from "@/lib/metadata/products";
import { parseListingSearchParams } from "@/lib/utils/listing-search-params";

interface ProductsPageProps {
  params: Promise<{
    country: string;
    locale: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: ProductsPageProps): Promise<Metadata> {
  const { country, locale } = routeParams(await params);
  return generateProductsMetadata({ country, locale });
}

export default async function ProductsPage({
  params,
  searchParams,
}: ProductsPageProps) {
  const { country, locale } = routeParams(await params);
  const rawSearchParams = await searchParams;
  const basePath = `/${country}/${locale}`;
  const currency = await resolveCurrency(country);

  const listingState = parseListingSearchParams(rawSearchParams);
  const query = listingState.query;

  const [t, tn] = await Promise.all([
    getTranslations({
      locale: locale as Locale,
      namespace: "products",
    }),
    getTranslations({
      locale: locale as Locale,
      namespace: "navigation",
    }),
  ]);

  const title = query ? t("searchResultsFor", { query }) : t("allProducts");
  const listId = query ? "search-results" : "all-products";
  const listName = query ? "Search Results" : "All Products";
  const allProductsBreadcrumb = {
    label: t("allProducts"),
    href: query ? `${basePath}/products` : undefined,
  };

  return (
    <section className={LISTING_SECTION_CLASS_NAME}>
      <ListingHeader
        title={title}
        description={
          query ? (
            <span aria-hidden="true" className="block h-5" />
          ) : (
            t("browseCollection")
          )
        }
        breadcrumbs={[
          { label: tn("home"), href: basePath },
          allProductsBreadcrumb,
          ...(query ? [{ label: title }] : []),
        ]}
        breadcrumbLabel={tn("breadcrumb")}
        count={
          <ListingCount
            state={listingState}
            fetchProducts={getProducts}
            locale={locale as Locale}
          />
        }
        className="mb-4 md:mb-6"
      />

      <ProductListing
        state={listingState}
        basePath={basePath}
        currency={currency}
        locale={locale as Locale}
        listId={listId}
        listName={listName}
        fetchProducts={getProducts}
        fetchFilters={getProductFilters}
        emptyMessage={
          query ? t("noMatchingProducts", { query }) : t("tryAdjustingFilters")
        }
      />
    </section>
  );
}
