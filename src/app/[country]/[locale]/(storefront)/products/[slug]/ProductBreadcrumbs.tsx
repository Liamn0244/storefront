import type { Category } from "@spree/sdk";
import { getTranslations } from "next-intl/server";
import { BreadcrumbNav } from "@/components/navigation/BreadcrumbNav";

interface ProductBreadcrumbsProps {
  basePath: string;
  category: Category | undefined;
  productName: string;
  locale: string;
}

export async function ProductBreadcrumbs({
  basePath,
  category,
  productName,
  locale,
}: ProductBreadcrumbsProps): Promise<React.JSX.Element> {
  const [tn, tp] = await Promise.all([
    getTranslations({ locale: locale as Locale, namespace: "navigation" }),
    getTranslations({ locale: locale as Locale, namespace: "products" }),
  ]);

  const items = [
    { label: tn("home"), href: basePath },
    ...(category
      ? [...(category.ancestors ?? []), category].map((item) => ({
          label: item.name,
          href: `${basePath}/c/${item.permalink}`,
        }))
      : [
          {
            label: tp("allProducts"),
            href: `${basePath}/products`,
          },
        ]),
    { label: productName },
  ];

  return (
    <BreadcrumbNav
      items={items}
      label={tn("breadcrumb")}
      className="text-body font-light text-muted-foreground"
      currentClassName="text-foreground"
      linkClassName="transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
    />
  );
}
