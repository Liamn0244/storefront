import { LISTING_SECTION_CLASS_NAME } from "@/components/products/ProductListing";
import { ProductListingSkeleton } from "@/components/products/ProductListingSkeleton";

export default function SellerLoading(): React.JSX.Element {
  return (
    <section className={LISTING_SECTION_CLASS_NAME}>
      <div aria-hidden="true" className="pt-10 pb-6 md:pt-16 md:pb-10">
        <div className="mb-6 h-4 w-40 animate-pulse bg-muted motion-reduce:animate-none md:mb-8" />
        <div className="flex items-center justify-between gap-8">
          <div className="flex min-w-0 flex-1 items-center gap-3 md:gap-6">
            <div className="size-10 shrink-0 animate-pulse rounded-full bg-muted motion-reduce:animate-none md:size-20" />
            <div className="h-9 w-2/3 max-w-xl animate-pulse bg-muted motion-reduce:animate-none md:h-11 xl:h-12" />
          </div>
          <div className="h-5 w-14 animate-pulse bg-muted motion-reduce:animate-none md:h-6 md:w-16" />
        </div>
        <div className="mt-5 h-4 w-96 max-w-full animate-pulse bg-muted motion-reduce:animate-none" />
      </div>
      <ProductListingSkeleton />
    </section>
  );
}
