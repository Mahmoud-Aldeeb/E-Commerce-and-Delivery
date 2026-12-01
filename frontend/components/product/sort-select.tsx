"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useT } from "@/components/i18n/i18n-provider";
import { SORT_OPTIONS } from "@/lib/product-filters";

export default function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useT();

  const raw = searchParams.get("sort") ?? "";
  const current = SORT_OPTIONS.some((option) => option.value === raw) ? raw : "";

  function handleChange(value: string) {
    // Start from the current URL so every other filter (and the search term) is kept
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("sort", value);
    else params.delete("sort");
    params.delete("page"); // a new order starts again from the first page

    const query = params.toString();
    // The pathname is the one of the address bar, so it already has the "/ar" prefix when it is Arabic
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <div className="flex items-center gap-2">
      {/* On a phone the text is only hidden visually: a display:none label gives the list no name for screen readers */}
      <label htmlFor="sort" className="text-sm text-ink-muted max-sm:sr-only">
        {t("sort.label")}
      </label>
      <select
        id="sort"
        value={current}
        onChange={(event) => handleChange(event.target.value)}
        className="input w-auto py-2"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {t(option.labelKey)}
          </option>
        ))}
      </select>
    </div>
  );
}