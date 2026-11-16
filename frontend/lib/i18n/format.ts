import type { Lang } from "./config";

// Arabic pages show the Hindi digits (١٢٣) and the English ones the plain digits (123).
// This is the ONE place to change it: "arab" -> "latn" gives 123 in the Arabic pages too.
// Codes a person reads out or types (order numbers, delivery codes, phone numbers, coupons)
// are never formatted here: they stay as they are
const LOCALES: Record<Lang, string> = { en: "en-US", ar: "ar-EG-u-nu-arab" };

export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

export function createFormatter(lang: Lang) {
  const locale = LOCALES[lang];
  const decimals = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const integer = new Intl.NumberFormat(locale);
  // English keeps exactly what it always was: "$12.50"
  const dollars = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });
  // Arabic names the month ("١٥ نوفمبر ٢٠٢٦"): its "medium" style is only digits
  const dateStyle = lang === "ar" ? "long" : "medium";
  const date = new Intl.DateTimeFormat(locale, { dateStyle });
  const dateTime = new Intl.DateTimeFormat(locale, {
    dateStyle,
    timeStyle: "short",
  });
  const plurals = new Intl.PluralRules(locale);

  return {
    /** Dollars: "$12.50", or "١٢٫٥٠ $" in Arabic */
    price: (value: number | null | undefined): string =>
      lang === "ar"
        ? `${decimals.format(value ?? 0)} $`
        : dollars.format(value ?? 0),
    /** A whole number: a count, a stock, a quantity */
    number: (value: number): string => integer.format(value),
    date: (iso: string): string => date.format(new Date(iso)),
    dateTime: (iso: string): string => dateTime.format(new Date(iso)),
    /** "1 item", "2 items", and in Arabic one of its six forms. `{count}` is filled in */
    plural: (count: number, forms: PluralForms): string =>
      (forms[plurals.select(count)] ?? forms.other).replace(
        /\{count\}/g,
        integer.format(count),
      ),
  };
}

export type Formatter = ReturnType<typeof createFormatter>;
