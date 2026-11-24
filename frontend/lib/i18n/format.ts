import type { Lang } from "./config";

// Which digits the Arabic pages show: "latn" is 123 (like English), "arab" is ١٢٣.
// This is the ONE place to change it. A price is "$12.50" and a percent "25%" in both languages.
// Codes a person reads out or types (order numbers, delivery codes, phone numbers, coupons)
// are never formatted here: they stay as they are
export type ArabicDigits = "latn" | "arab";
export const ARABIC_DIGITS: ArabicDigits = "latn";

const localeOf = (lang: Lang, digits: ArabicDigits): string =>
  lang === "ar" ? `ar-EG-u-nu-${digits}` : "en-US";

export function createFormatter(
  lang: Lang,
  digits: ArabicDigits = ARABIC_DIGITS,
) {
  const locale = localeOf(lang, digits);
  const compactDecimals = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const oneDecimal = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const integer = new Intl.NumberFormat(locale);
  // The dollar sign comes first in BOTH languages: "$12.50". The prices never change with the digits
  const dollars = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });
  const dollarsCompact = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  // Arabic names the month ("15 نوفمبر 2026"): its "medium" style is only digits
  const dateStyle = lang === "ar" ? "long" : "medium";
  const date = new Intl.DateTimeFormat(locale, { dateStyle });
  const dateTime = new Intl.DateTimeFormat(locale, {
    dateStyle,
    timeStyle: "short",
  });
  // The Arabic percent sign goes with the Hindi digits only
  const percentSign = lang === "ar" && digits === "arab" ? "٪" : "%";

  return {
    /** Dollars: "$12.50" */
    price: (value: number | null | undefined): string =>
      dollars.format(value ?? 0),
    /** Dollars without useless zeros: "$20" (a threshold, a round price) */
    priceCompact: (value: number): string => dollarsCompact.format(value),
    /** A whole number: a count, a stock, a quantity */
    number: (value: number): string => integer.format(value),
    /** One decimal: a rating like "4.5" */
    rating: (value: number): string => oneDecimal.format(value),
    /** A whole percent: "25%" */
    percent: (value: number): string =>
      `${integer.format(value)}${percentSign}`,
    date: (iso: string): string => date.format(new Date(iso)),
    dateTime: (iso: string): string => dateTime.format(new Date(iso)),
    /** Kept for a future need: a number with up to 2 decimals and no useless zeros */
    compactNumber: (value: number): string => compactDecimals.format(value),
  };
}

export type Formatter = ReturnType<typeof createFormatter>;
