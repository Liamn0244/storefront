import { Suspense } from "react";
import { LISTING_SECTION_CLASS_NAME } from "@/components/products/ProductListing";
import { ProductListingSkeleton } from "@/components/products/ProductListingSkeleton";
import { AllProductsLoadingHeader } from "./AllProductsLoadingHeader";

export default function ProductsLoading(): React.JSX.Element {
  return (
    <section className={LISTING_SECTION_CLASS_NAME}>
      <Suspense fallback={<AllProductsLoadingHeaderFallback />}>
        <AllProductsLoadingHeader />
      </Suspense>
      <ProductListingSkeleton />
    </section>
  );
}

function AllProductsLoadingHeaderFallback(): React.JSX.Element {
  return (
    <div aria-hidden="true" className="pt-10 md:pt-16">
      <div className="mb-6 h-5 w-64 animate-pulse bg-muted motion-reduce:animate-none md:mb-8" />
      <div className="mb-4 flex items-end justify-between gap-8 md:mb-6">
        <div className="h-9 w-2/3 max-w-xl animate-pulse bg-muted motion-reduce:animate-none md:h-11 xl:h-12" />
        <div className="h-5 w-14 animate-pulse bg-muted motion-reduce:animate-none md:h-6 md:w-16" />
      </div>
    </div>
  );
}
