import Link from "@/components/i18n/link";
import { CATALOG_GRID } from "@/components/product/product-grid";
import Pagination from "@/components/ui/pagination";
import { getI18n } from "@/lib/i18n/server";
import { buildHref } from "@/lib/product-filters";
import ProductList from "./product-list";
import type { ProductFilters, ProductListResponse } from "@/lib/queries/products";

interface CatalogResultsProps {
  data: ProductListResponse;
  filters: ProductFilters;
  /** Where the pagination links point: "/products" or "/search" */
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
      ) : (
        <ProductList
          products={data.products}
          className={CATALOG_GRID}
          emptyMessage={emptyMessage ?? t("catalog.noMatch")}
          emptyAction={emptyAction}
          eagerCount={4}
        />
      )}

      <Pagination basePath={basePath} filters={filters} page={data.page} pages={data.pages} />
    </div>
  );
}