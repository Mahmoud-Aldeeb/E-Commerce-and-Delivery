import type { Lang } from "./config";

// A text of the store that exists in two languages (the name of a product, of a category):
// the Arabic one when the page is Arabic and it was written, else the original. Never a blank
export const localized = (
  lang: Lang,
  original: string,
  arabic?: string | null,
): string =>
  lang === "ar" && arabic && arabic.trim() !== "" ? arabic : original;

export const productName = (
  lang: Lang,
  product: { name: string; nameAr?: string | null },
): string => localized(lang, product.name, product.nameAr);

export const productDescription = (
  lang: Lang,
  product: { description: string | null; descriptionAr?: string | null },
): string | null =>
  lang === "ar" && product.descriptionAr && product.descriptionAr.trim() !== ""
    ? product.descriptionAr
    : product.description;

// Sizes and colours are typed by the admin in English. The Arabic page shows the known ones in Arabic
// and the others as they were typed. The letters of a size (S, M, L, XL) and its numbers stay as they are.
// The keys are lower case: the match ignores the case
const OPTION_NAMES_AR: Record<string, string> = {
  black: "أسود",
  white: "أبيض",
  red: "أحمر",
  blue: "أزرق",
  green: "أخضر",
  yellow: "أصفر",
  orange: "برتقالي",
  purple: "بنفسجي",
  pink: "وردي",
  brown: "بني",
  gray: "رمادي",
  grey: "رمادي",
  beige: "بيج",
  navy: "كحلي",
  gold: "ذهبي",
  silver: "فضي",
  cream: "كريمي",
  khaki: "خاكي",
  maroon: "عنابي",
  burgundy: "عنابي",
  olive: "زيتي",
  teal: "تركوازي",
  turquoise: "فيروزي",
  "one size": "مقاس واحد",
  "free size": "مقاس حر",
};

export function optionName(value: string, lang: Lang): string {
  if (lang !== "ar") return value;
  return OPTION_NAMES_AR[value.trim().toLowerCase()] ?? value;
}

// "M / Black" (the label of an option, also the one an order keeps) -> "M / أسود"
export function optionLabel(label: string, lang: Lang): string {
  if (lang !== "ar") return label;
  return label
    .split(" / ")
    .map((part) => optionName(part, lang))
    .join(" / ");
}

// A category as the pages get it: the key (the English name that filters and links use) and the Arabic name
export type CategoryEntry = { name: string; nameAr: string | null };

// The shown name of a category, from its key: the Arabic one when it was written, else the key itself.
// A key that is not in the list (the list failed to load) stays as it is
export function categoryName(
  lang: Lang,
  key: string,
  categories: readonly CategoryEntry[],
): string {
  const found = categories.find(
    (category) => category.name.toLowerCase() === key.toLowerCase(),
  );
  return localized(lang, found?.name ?? key, found?.nameAr);
}

// A piece of text that must keep its own direction inside a sentence of the other direction:
// a phone number with spaces would otherwise come out with its groups in the wrong order in an Arabic sentence
export const isolate = (text: string): string => `\u2066${text}\u2069`;

// The delivery cities are typed in English in the config: the Arabic site shows their Arabic names
const CITY_NAMES_AR: Record<string, string> = {
  cairo: "القاهرة",
  tanta: "طنطا",
  alexandria: "الإسكندرية",
};

export function cityList(cities: readonly string[], lang: Lang): string {
  const names = cities.map((city) =>
    lang === "ar" ? (CITY_NAMES_AR[city.trim().toLowerCase()] ?? city) : city,
  );
  return names.join(lang === "ar" ? "، " : ", ");
}
