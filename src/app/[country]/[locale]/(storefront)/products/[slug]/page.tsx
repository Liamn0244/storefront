import type { Category } from "@spree/sdk";
import type { Metadata } from "next";
import { notFound, unstable_rethrow } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { routeParams } from "@/i18n/route-params";
import {
  getCachedProduct,
  MARKETPLACE_PRODUCT_PAGE_EXPAND,
  PRICE_BREAKS_EXPAND,
  PRODUCT_PAGE_EXPAND,
} from "@/lib/data/cached";
import { showsSellers } from "@/lib/data/seller-pages";
import { generateProductMetadata } from "@/lib/metadata/product";
import {
  buildCanonicalUrl,
  buildProductBreadcrumbJsonLd,
  buildProductJsonLd,
} from "@/lib/seo";
import { getStoreUrl } from "@/lib/store";
import { initialVariant } from "@/lib/utils/price";
import { Benefits } from "./Benefits";
import { ProductBreadcrumbs } from "./ProductBreadcrumbs";
import { ProductDetails } from "./ProductDetails";
import { RelatedProducts } from "./RelatedProducts";

interface ProductPageProps {
  params: Promise<{
    country: string;
    locale: string;
    slug: string;
  }>;
  searchParams: Promise<{
    category_id?: string;
    /** A variant id to preselect, from a variant link (`variantUrl`). */
    variant?: string | string[];
  }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { country, locale, slug } = routeParams(await params);
  return generateProductMetadata({ country, locale, slug });
}

function findBreadcrumbCategory(
  categories: Category[],
  categoryId?: string,
): Category | undefined {
  if (categories.length === 0) return undefined;
  if (categoryId) {
    const match = categories.find((c) => c.id === categoryId);
    if (match) return match;
  }
  return categories[0];
}

export default async function ProductPage({
  params,
  searchParams,
}: ProductPageProps) {
  const { country, locale, slug } = routeParams(await params);
  const { category_id, variant } = await searchParams;
  const basePath = `/${country}/${locale}`;
  const [sellersShown, tn, tp] = await Promise.all([
    showsSellers(locale),
    getTranslations({ locale: locale as Locale, namespace: "navigation" }),
    getTranslations({ locale: locale as Locale, namespace: "products" }),
  ]);

  let product;
  try {
    product = await getCachedProduct(slug, [
      ...(sellersShown ? MARKETPLACE_PRODUCT_PAGE_EXPAND : PRODUCT_PAGE_EXPAND),
      ...PRICE_BREAKS_EXPAND,
    ]);
  } catch (error) {
    unstable_rethrow(error);
    notFound();
  }

  const storeUrl = getStoreUrl();
  const canonicalUrl = storeUrl
    ? buildCanonicalUrl(
        storeUrl,
        `/${country}/${locale}/products/${product.slug}`,
      )
    : undefined;

  const breadcrumbCategory = findBreadcrumbCategory(
    product.categories || [],
    category_id,
  );

  // A `?variant=` link preselects that variant, even out of stock, so the
  // page matches the variant's JSON-LD; an unknown id falls back to the
  // variant the page shows by default.
  const requestedVariantId = typeof variant === "string" ? variant : null;
  const preselected = initialVariant(product, requestedVariantId);

  // The client component needs only the seller's name and slug; leaving the
  // expanded record on the product would serialize all of it to the browser.
  const { seller, ...clientProduct } = product;

  return (
    <>
      {canonicalUrl && (
        <JsonLd data={buildProductJsonLd(product, canonicalUrl)} />
      )}
      {storeUrl && (
        <JsonLd
          data={buildProductBreadcrumbJsonLd(
            breadcrumbCategory,
            basePath,
            storeUrl,
            {
              name: product.name,
              slug: product.slug,
            },
            {
              home: tn("home"),
              allProducts: tp("allProducts"),
            },
          )}
        />
      )}
      <ProductDetails
        // A link to another variant starts afresh. Keyed on the link, not the
        // resolved variant, so a refresh after a stock change keeps the
        // shopper's selection and does not count a second view.
        key={requestedVariantId ?? undefined}
        product={clientProduct}
        initialVariantId={preselected?.id}
        basePath={basePath}
        seller={seller ? { name: seller.name, slug: seller.slug } : null}
        breadcrumbs={
          <ProductBreadcrumbs
            basePath={basePath}
            category={breadcrumbCategory}
            productName={product.name}
            locale={locale}
          />
        }
        relatedProducts={
          breadcrumbCategory ? (
            <Suspense fallback={null}>
              <RelatedProducts
                basePath={basePath}
                categoryId={breadcrumbCategory.id}
                locale={locale}
                productId={product.id}
              />
            </Suspense>
          ) : null
        }
        desktopBenefits={
          <Suspense fallback={null}>
            <Benefits basePath={basePath} locale={locale} />
          </Suspense>
        }
        mobileBenefits={
          <Suspense fallback={null}>
            <Benefits basePath={basePath} locale={locale} />
          </Suspense>
        }
      />
    </>
  );
}
