"use client";

import { Suspense, useState } from "react";
import Link from "@/components/i18n/link";
import { SlidersHorizontalIcon, XIcon } from "lucide-react";
import { useFormat, useLang, useT } from "@/components/i18n/i18n-provider";
import BottomSheet from "@/components/ui/bottom-sheet";
import FilterPanel from "@/components/product/filter-panel";
import SortSelect from "@/components/product/sort-select";
import { categoryName, optionName, type CategoryEntry } from "@/lib/i18n/content";
import { buildHref } from "@/lib/product-filters";
import type { FilterOptions, ProductFilters } from "@/lib/queries/products";

const BASE_PATH = "/products";

export default function ProductsShell({
  filters,
  categories,
  options,
  children,
}: {
  filters: ProductFilters;
  /** The categories for the filter panel: the key and the Arabic name */
  categories: CategoryEntry[];
  /** The sizes and colours in stock, inside the open category */
  options: FilterOptions;
  /** The results: a Server Component streamed inside the Suspense of the page */
  children: React.ReactNode;
}) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const lang = useLang();
  const t = useT();
  const format = useFormat();

  // Each chip is a link to the same page WITHOUT that filter
  const without = (changes: Partial<ProductFilters>) =>
    buildHref(BASE_PATH, { ...filters, ...changes, page: undefined });

  const categoryLabel = filters.category
    ? categoryName(lang, filters.category, categories)
    : null;

  const { minPrice, maxPrice } = filters;
  const priceLabel =
    minPrice !== undefined && maxPrice !== undefined
      ? t("filters.priceRange", { min: format.price(minPrice), max: format.price(maxPrice) })
      : minPrice !== undefined
        ? t("filters.priceOver", { min: format.price(minPrice) })
        : maxPrice !== undefined
          ? t("filters.priceUnder", { max: format.price(maxPrice) })
          : null;

  const chips: { label: string; href: string }[] = [];
  if (categoryLabel) {
    chips.push({ label: categoryLabel, href: without({ category: undefined }) });
  }
  if (filters.size) {
    chips.push({
      label: t("filters.chipSize", { value: optionName(filters.size, lang) }),
      href: without({ size: undefined }),
    });
  }
  if (filters.color) {
    chips.push({
      label: t("filters.chipColour", { value: optionName(filters.color, lang) }),
      href: without({ color: undefined }),
    });
  }
  if (priceLabel) {
    chips.push({ label: priceLabel, href: without({ minPrice: undefined, maxPrice: undefined }) });
  }
  if (filters.inStock) {
    chips.push({ label: t("filters.chipInStock"), href: without({ inStock: undefined }) });
  }

  // A new key rebuilds the panel, so its price fields follow the URL again
  const panelKey = `${filters.minPrice ?? ""}-${filters.maxPrice ?? ""}`;

  return (
    <div className="flex gap-8">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="card sticky top-32 p-4">
          <FilterPanel key={panelKey} filters={filters} categories={categories} options={options} />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* On a phone the title gets its own row: the filter button and the sort list did not fit beside it */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {categoryLabel ?? t("filters.allProducts")}
          </h1>
          <div className="flex items-center gap-2">
            <button onClick={() => setSheetOpen(true)} className="btn btn-secondary lg:hidden">
              <SlidersHorizontalIcon className="size-4" />
              {t("filters.title")}
              {chips.length > 0 && <span className="badge badge-primary">{chips.length}</span>}
            </button>
            <Suspense fallback={<div className="skeleton h-10 w-32" />}>
              <SortSelect />
            </Suspense>
          </div>
        </div>

        {chips.length > 0 && (
          <ul className="mb-4 flex flex-wrap items-center gap-2" aria-label={t("filters.active")}>
            {chips.map((chip) => (
              <li key={chip.label}>
                <Link
                  href={chip.href}
                  className="badge badge-primary gap-1.5 py-1 transition-colors hover:bg-primary-100"
                  aria-label={t("filters.remove", { label: chip.label })}
                >
                  {chip.label}
                  <XIcon className="size-3" />
                </Link>
              </li>
            ))}
            <li>
              <Link href={BASE_PATH} className="text-sm font-medium text-ink-soft hover:text-ink transition-colors">
                {t("filters.clear")}
              </Link>
            </li>
          </ul>
        )}

        {children}
      </div>

      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title={t("filters.title")}>
        <FilterPanel
          key={panelKey}
          filters={filters}
          categories={categories}
          options={options}
          onNavigate={() => setSheetOpen(false)}
        />
      </BottomSheet>
    </div>
  );
}