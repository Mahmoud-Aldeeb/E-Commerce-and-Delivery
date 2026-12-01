"use client";

import { useFormat, useT } from "@/components/i18n/i18n-provider";

interface PagerProps {
  page: number;
  pages: number;
  onChange: (page: number) => void;
  className?: string;
}

// Previous / Next buttons for a list whose page lives in component state.
// (The store catalog loads more products while scrolling: see components/product/catalog-grid.tsx)
export default function Pager({ page, pages, onChange, className = "" }: PagerProps) {
  const t = useT();
  const format = useFormat();

  if (pages <= 1) return null;

  return (
    <nav aria-label={t("pager.label")} className={`flex items-center justify-between gap-3 text-sm ${className}`}>
      <span className="text-ink-muted">
        {t("pager.pageOf", { page: format.number(page), pages: format.number(pages) })}
      </span>
      <div className="flex gap-2">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="btn btn-secondary btn-sm"
        >
          {t("pager.previous")}
        </button>
        <button
          onClick={() => onChange(page + 1)}
          disabled={page >= pages}
          className="btn btn-secondary btn-sm"
        >
          {t("pager.next")}
        </button>
      </div>
    </nav>
  );
}