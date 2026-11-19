import { cacheLife, cacheTag } from "next/cache";
import api from "@/lib/api";
import type { StoreCategory } from "@/types";

export interface CategoryOption {
  /** The key: filters and links use it */
  name: string;
  /** The name shown in the Arabic site (null = none: the English name is shown) */
  nameAr: string | null;
}

// The categories that have products, in display order (the API sorts them).
// A category without products is left out: it would lead to an empty page
export async function getCategoryList(): Promise<CategoryOption[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories");

  const { data } = await api.get<{ categories: StoreCategory[] }>(
    "/categories",
  );
  return data.categories
    .filter((category) => category.productCount > 0)
    .map((category) => ({
      name: category.name,
      nameAr: category.nameAr ?? null,
    }));
}

// Only the names, for what needs nothing else
export async function getCategoryNames(): Promise<string[]> {
  return (await getCategoryList()).map((category) => category.name);
}
