import Link from "@/components/i18n/link";
import CatalogGrid from "@/components/product/catalog-grid";
import { getI18n } from "@/lib/i18n/server";
import { buildHref } from "@/lib/product-filters";
import ProductList from "./product-list";
import type { ProductFilters, ProductListResponse } from "@/lib/queries/products";

interface CatalogResultsProps {
  data: ProductListResponse;
  filters: ProductFilters;
  /** Where the links point: "/products" or "/search" */
  basePath: string;
  /** Already in the language of the page */
  emptyMessage?: string;
  emptyAction?: React.ReactNode;
}

export default async function CatalogResults({
  data,
  filters,
  basePath,
  emptyMessage,
  emptyAction,
}: CatalogResultsProps) {
  const { t } = await getI18n();

  // There are products, but the requested page is past the last one (an old or edited link)
  const pastLastPage = data.products.length === 0 && data.total > 0;

  return (
    <div>
      <p className="mb-4 text-sm text-ink-muted" aria-live="polite">
        {t.plural("catalog.count", data.total)}
      </p>

      {/* The list below only grows forward: whoever lands on a later page (an old link) can go back to the start */}
      {data.page > 1 && !pastLastPage && (
        <Link
          href={buildHref(basePath, { ...filters, page: undefined })}
          className="btn btn-secondary btn-sm mb-4 transition-colors hover:bg-canvas"
        >
          {t("catalog.firstPage")}
        </Link>
      )}

      {pastLastPage ? (
        <div className="card flex flex-col items-center gap-3 px-6 py-10 text-center">
          <p className="text-ink-soft">{t("catalog.pastLast")}</p>
          <Link
            href={buildHref(basePath, { ...filters, page: undefined })}
            className="btn btn-secondary btn-sm transition-colors hover:bg-canvas"
          >
            {t("catalog.firstPage")}
          </Link>
        </div>
      ) : data.products.length === 0 ? (
        <ProductList
          products={[]}
          emptyMessage={emptyMessage ?? t("catalog.noMatch")}
          emptyAction={emptyAction}
        />
      ) : (
        <CatalogGrid
          products={data.products}
          filters={filters}
          basePath={basePath}
          page={data.page}
          pages={data.pages}
          eagerCount={4}
        />
      )}
    </div>
  );
}