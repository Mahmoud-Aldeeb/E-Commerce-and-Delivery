import Link from "@/components/i18n/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";
import { buildHref, getPageItems } from "@/lib/product-filters";
import type { ProductFilters } from "@/lib/queries/products";

interface PaginationProps {
  basePath: string;
  filters: ProductFilters;
  page: number;
  pages: number;
}

const cell =
  "flex size-9 items-center justify-center rounded-control text-sm font-medium transition-colors";

// The arrows point left/right in English; in Arabic the first link is on the right, so they turn around
const arrow = "size-4 rtl:rotate-180";

export default async function Pagination({ basePath, filters, page, pages }: PaginationProps) {
  if (pages <= 1) return null;

  const { t, format } = await getI18n();
  const hrefFor = (target: number) => buildHref(basePath, { ...filters, page: target });

  return (
    <nav aria-label={t("pagination.label")} className="mt-10 flex items-center justify-center gap-1">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" aria-label={t("pagination.previous")} className={`${cell} hover:bg-canvas`}>
          <ChevronLeftIcon className={arrow} />
        </Link>
      ) : (
        <span aria-hidden="true" className={`${cell} text-line-strong`}>
          <ChevronLeftIcon className={arrow} />
        </span>
      )}

      {getPageItems(page, pages).map((item, index) =>
        item === "ellipsis" ? (
          <span key={`ellipsis-${index}`} className="px-1 text-ink-muted">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={hrefFor(item)}
            aria-label={t("pagination.page", { page: format.number(item) })}
            aria-current={item === page ? "page" : undefined}
            className={`${cell} ${item === page ? "bg-primary-700 text-white" : "text-ink-soft hover:bg-canvas"}`}
          >
            {format.number(item)}
          </Link>
        ),
      )}

      {page < pages ? (
        <Link href={hrefFor(page + 1)} rel="next" aria-label={t("pagination.next")} className={`${cell} hover:bg-canvas`}>
          <ChevronRightIcon className={arrow} />
        </Link>
      ) : (
        <span aria-hidden="true" className={`${cell} text-line-strong`}>
          <ChevronRightIcon className={arrow} />
        </span>
      )}
    </nav>
  );
}