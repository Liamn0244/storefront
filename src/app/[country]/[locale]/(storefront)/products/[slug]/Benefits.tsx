import type { Product } from "@spree/sdk";
import { navigation } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ProductCard } from "@/components/products/ProductCard";
import {
  PRODUCT_CARD_FIELDS,
  PRODUCT_CARD_SWATCH_EXPAND,
} from "@/lib/data/cached";
import { getProduct } from "@/lib/data/products";

export const BENEFIT_PRODUCT_SLUG = "aierior-vps-level-0";

interface BenefitsProps {
  basePath: string;
  locale: string;
}

export async function Benefits({ basePath, locale }: BenefitsProps) {
  await navigation();

  let product: Product | undefined;
  try {
    product = await getProduct(BENEFIT_PRODUCT_SLUG, {
      fields: PRODUCT_CARD_FIELDS,
      expand: PRODUCT_CARD_SWATCH_EXPAND,
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error("Benefits: benefit product fetch failed", error);
    return null;
  }

  if (!product || product.slug !== BENEFIT_PRODUCT_SLUG) return null;

  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "products",
  });

  return (
    <section
      aria-labelledby="benefits-title"
      className="mt-16 w-full space-y-8 md:mt-24 md:space-y-10 xl:sticky xl:top-56 xl:mt-32 xl:space-y-6 xl:rounded-xl xl:border xl:border-border xl:bg-background xl:p-4"
    >
      <h2
        className="text-2xl font-light tracking-tight text-foreground md:text-3xl"
        id="benefits-title"
      >
        {t("benefits")}
      </h2>
      <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-5 xl:grid-cols-1">
        <ProductCard product={product} basePath={basePath} variant="listing" />
      </div>
    </section>
  );
}
