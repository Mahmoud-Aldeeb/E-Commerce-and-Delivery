import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import CatalogResults from "@/components/product/catalog-results";
import LoadError from "@/components/product/load-error";
import ProductsPageSkeleton from "@/components/product/products-page-skeleton";
import ProductsShell from "@/components/product/products-shell";
import ResultsSkeleton from "@/components/product/results-skeleton";
import Breadcrumbs from "@/components/ui/breadcrumbs";
import { categoryName } from "@/lib/i18n/content";
import { getI18n } from "@/lib/i18n/server";
import { filtersKey, parseCatalogFilters } from "@/lib/product-filters";
import type { ProductFilters } from "@/lib/queries/products";
import { getCategoryList } from "@/lib/server/categories";
import { getCatalog, getFilterOptions } from "@/lib/server/products";
import { safely } from "@/lib/server/safely";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("products.title"), description: t("products.description") };
}

async function ProductsResults({ filters }: { filters: ProductFilters }) {
  const [{ t }, data] = await Promise.all([getI18n(), safely(() => getCatalog(filters))]);

  if (!data) return <LoadError message={t("products.loadError")} />;

  return (
    <CatalogResults
      data={data}
      filters={filters}
      basePath="/products"
      emptyAction={
        <Link href="/products" className="btn btn-secondary btn-sm">
          {t("products.clearFilters")}
        </Link>
      }
    />
  );
}

// Reading the URL is request-time data, so everything that depends on it lives under Suspense
async function ProductsContent({ searchParams }: { searchParams: SearchParams }) {
  const filters = parseCatalogFilters(await searchParams);
  // The categories and the sizes/colours of the open category do not depend on each other
  const [{ lang, t }, categoryList, optionsResult] = await Promise.all([
    getI18n(),
    safely(getCategoryList),
    safely(() => getFilterOptions(filters.category)),
  ]);
  const categories = categoryList ?? [];
  // No options (or a failure): the panel simply has no size and colour sections
  const options = optionsResult ?? { sizes: [], colors: [] };

  return (
    <>
      <Breadcrumbs
        items={
          filters.category
            ? [
              { label: t("products.title"), href: "/products" },
              { label: categoryName(lang, filters.category, categories) },
            ]
            : [{ label: t("products.title") }]
        }
      />

      <ProductsShell filters={filters} categories={categories} options={options}>
        {/* A new key = a new boundary: the skeleton shows at once while the next filter loads */}
        <Suspense key={filtersKey(filters)} fallback={<ResultsSkeleton />}>
          <ProductsResults filters={filters} />
        </Suspense>
      </ProductsShell>
    </>
  );
}

export default function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="container-page py-6">
      <Suspense fallback={<ProductsPageSkeleton />}>
        <ProductsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}