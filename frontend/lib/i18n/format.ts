import type { Lang } from "./config";

// Arabic pages show the Hindi digits (١٢٣) and the English ones the plain digits (123).
// This is the ONE place to change it: "arab" -> "latn" gives 123 in the Arabic pages too.
// Codes a person reads out or types (order numbers, delivery codes, phone numbers, coupons)
// are never formatted here: they stay as they are
const LOCALES: Record<Lang, string> = { en: "en-US", ar: "ar-EG-u-nu-arab" };

export function createFormatter(lang: Lang) {
  const locale = LOCALES[lang];
  const decimals = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const compactDecimals = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const oneDecimal = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const integer = new Intl.NumberFormat(locale);
  // English keeps exactly what it always was: "$12.50"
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
  // Arabic names the month ("١٥ نوفمبر ٢٠٢٦"): its "medium" style is only digits
  const dateStyle = lang === "ar" ? "long" : "medium";
  const date = new Intl.DateTimeFormat(locale, { dateStyle });
  const dateTime = new Intl.DateTimeFormat(locale, {
    dateStyle,
    timeStyle: "short",
  });

  return {
    /** Dollars: "$12.50", or "١٢٫٥٠ $" in Arabic */
    price: (value: number | null | undefined): string =>
      lang === "ar"
        ? `${decimals.format(value ?? 0)} $`
        : dollars.format(value ?? 0),
    /** Dollars without useless zeros: "$20" (a threshold, a round price) */
    priceCompact: (value: number): string =>
      lang === "ar"
        ? `${compactDecimals.format(value)} $`
        : dollarsCompact.format(value),
    /** A whole number: a count, a stock, a quantity */
    number: (value: number): string => integer.format(value),
    /** One decimal: a rating like "4.5" */
    rating: (value: number): string => oneDecimal.format(value),
    /** A whole percent: "25%", or "٢٥٪" in Arabic */
    percent: (value: number): string =>
      `${integer.format(value)}${lang === "ar" ? "٪" : "%"}`,
    date: (iso: string): string => date.format(new Date(iso)),
    dateTime: (iso: string): string => dateTime.format(new Date(iso)),
  };
}

export type Formatter = ReturnType<typeof createFormatter>;
