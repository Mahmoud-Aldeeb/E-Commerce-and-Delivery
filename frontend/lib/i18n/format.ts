import type { Lang } from "./config";

// Which digits the Arabic pages show: "latn" is 123 (like English), "arab" is ١٢٣.
// This is the ONE place to change it. A price is "EGP 12.50" in English and "12.50 ج.م" in Arabic,
// and a percent "25%" in both languages.
// Codes a person reads out or types (order numbers, delivery codes, phone numbers, coupons)
// are never formatted here: they stay as they are
export type ArabicDigits = "latn" | "arab";
export const ARABIC_DIGITS: ArabicDigits = "latn";

export const localeOf = (
  lang: Lang,
  digits: ArabicDigits = ARABIC_DIGITS,
): string => (lang === "ar" ? `ar-EG-u-nu-${digits}` : "en-US");

export function createFormatter(
  lang: Lang,
  digits: ArabicDigits = ARABIC_DIGITS,
) {
  const locale = localeOf(lang, digits);

  const oneDecimal = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const integer = new Intl.NumberFormat(locale);
  // The number of a price always has Latin digits and "," for thousands, whatever the digits of the page
  const pounds = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const poundsCompact = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  // The currency comes before the number in English and after it in Arabic
  const withCurrency = (amount: string): string =>
    lang === "ar" ? `${amount} ج.م` : `EGP ${amount}`;
  // Arabic names the month ("15 نوفمبر 2026"): its "medium" style is only digits
  const dateStyle = lang === "ar" ? "long" : "medium";
  const date = new Intl.DateTimeFormat(locale, { dateStyle });
  const dateTime = new Intl.DateTimeFormat(locale, {
    dateStyle,
    timeStyle: "short",
  });
  const clock = new Intl.DateTimeFormat(locale, { timeStyle: "short" });
  // The Arabic percent sign goes with the Hindi digits only
  const percentSign = lang === "ar" && digits === "arab" ? "٪" : "%";

  return {
    /** Pounds: "EGP 12.50" or "12.50 ج.م" */
    price: (value: number | null | undefined): string =>
      withCurrency(pounds.format(value ?? 0)),
    /** Pounds without useless zeros: "EGP 1,000" (a threshold, a round price) */
    priceCompact: (value: number): string =>
      withCurrency(poundsCompact.format(value)),
    /** A whole number: a count, a stock, a quantity */
    number: (value: number): string => integer.format(value),
    /** One decimal: a rating like "4.5" */
    rating: (value: number): string => oneDecimal.format(value),
    /** A whole percent: "25%" */
    percent: (value: number): string =>
      `${integer.format(value)}${percentSign}`,
    date: (iso: string): string => date.format(new Date(iso)),
    dateTime: (iso: string): string => dateTime.format(new Date(iso)),
    /** A time of day: "10:30 AM", "10:30 ص" */
    time: (iso: string): string => clock.format(new Date(iso)),
  };
}

export type Formatter = ReturnType<typeof createFormatter>;
