"use client";

import { useEffect, useMemo, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import Link from "@/components/i18n/link";
import { useT } from "@/components/i18n/i18n-provider";
import ProductCard from "@/components/product/product-card";
import { CATALOG_GRID } from "@/components/product/product-grid";
import { buildHref } from "@/lib/product-filters";
import { catalogMoreOptions, type ProductFilters } from "@/lib/queries/products";
import type { Product } from "@/types";

interface CatalogGridProps {
  /** The products of the page the server drew. Never empty: an empty list is the job of ProductList */
  products: Product[];
  filters: ProductFilters;
  /** Where the "show more" link points: "/products" or "/search" */
  basePath: string;
  /** The page the server drew, and how many pages there are */
  page: number;
  pages: number;
  /** How many of the first cards load their image at once */
  eagerCount?: number;
}

export default function CatalogGrid({
  products,
  filters,
  basePath,
  page,
  pages,
  eagerCount = 0,
}: CatalogGridProps) {
  const t = useT();
  const sentinelRef = useRef<HTMLDivElement>(null);

  // enabled: false = nothing is asked on mount. fetchNextPage starts it when the end comes near
  const more = useInfiniteQuery({ ...catalogMoreOptions(filters, page), enabled: false });
  const { fetchNextPage, isFetching, isFetchNextPageError } = more;

  const loaded = more.data?.pages;
  const last = loaded?.at(-1);
  const lastPage = last?.page ?? page;
  // `pages` can have changed since the server drew the page: the last answer is the freshest
  const hasMore = lastPage < (last?.pages ?? pages);

  // A product added while the visitor scrolls moves the others by one place: the same product
  // could come twice. It is shown once
  const all = useMemo(() => {
    const seen = new Set<string>();
    return [...products, ...(loaded ?? []).flatMap((result) => result.products)].filter(
      (product) => {
        if (seen.has(product.id)) return false;
        seen.add(product.id);
        return true;
      },
    );
  }, [products, loaded]);

  // After an error nothing loads by itself any more: the visitor decides with the button.
  // Re-creating the observer when a load ends also asks again if the end is still in view
  const canAutoLoad = hasMore && !isFetching && !isFetchNextPageError;
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !canAutoLoad) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void fetchNextPage();
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [canAutoLoad, fetchNextPage]);

  function showMore(event: React.MouseEvent<HTMLAnchorElement>) {
    // A click that opens a new tab keeps its normal job: going to the next page
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    if (!isFetching) void fetchNextPage();
  }

  const label = isFetching
    ? t("catalogMore.loading")
    : isFetchNextPageError
      ? t("catalogMore.retry")
      : t("catalogMore.loadMore");

  return (
    <>
      <div className={CATALOG_GRID}>
        {all.map((product, index) => (
          <ProductCard key={product.id} product={product} eager={index < eagerCount} />
        ))}
      </div>

      {/* aria-live: a screen reader hears that the list ended or that loading failed */}
      <div className="mt-8 flex flex-col items-center gap-3 text-center" aria-live="polite">
        {hasMore ? (
          <>
            {isFetchNextPageError && (
              <p className="text-sm text-danger">{t("catalogMore.error")}</p>
            )}
            {/* A real link to the next page: a search engine follows it, a click loads in place.
                prefetch off: Next would otherwise draw the next page of the server just to be ready */}
            <Link
              href={buildHref(basePath, { ...filters, page: lastPage + 1 })}
              prefetch={false}
              onClick={showMore}
              aria-busy={isFetching}
              className={`btn btn-secondary ${isFetching ? "pointer-events-none opacity-60" : ""}`}
            >
              {label}
            </Link>
            <div ref={sentinelRef} aria-hidden="true" />
          </>
        ) : (
          pages > 1 && <p className="text-sm text-ink-muted">{t("catalogMore.end")}</p>
        )}
      </div>
    </>
  );
}