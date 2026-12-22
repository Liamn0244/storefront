import { LISTING_SECTION_CLASS_NAME } from "@/components/products/ProductListing";
import { ProductListingSkeleton } from "@/components/products/ProductListingSkeleton";

export default function CollectionLoading(): React.JSX.Element {
  return (
    <section className={LISTING_SECTION_CLASS_NAME}>
      <div
        aria-hidden="true"
        className="flex items-end justify-between gap-8 pt-10 pb-6 md:pt-16 md:pb-10"
      >
        <div className="h-9 w-2/3 max-w-xl animate-pulse bg-muted motion-reduce:animate-none md:h-11 xl:h-12" />
        <div className="h-5 w-14 animate-pulse bg-muted motion-reduce:animate-none md:h-6 md:w-16" />
      </div>
      <ProductListingSkeleton />
    </section>
  );
}
