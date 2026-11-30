// The languages of the site. English is the default one: its pages have NO prefix in the address
export const LOCALES = ["en", "ar"] as const;
export type Lang = (typeof LOCALES)[number];
export const DEFAULT_LANG: Lang = "en";

// The languages whose pages carry a prefix: "/ar/products"
const PREFIXED = LOCALES.filter((lang) => lang !== DEFAULT_LANG);
const PREFIX = new RegExp(`^/(?:${PREFIXED.join("|")})(?=[/?#]|$)`);

// Remembers the choice of the visitor (a year). Written by the language button, read by proxy.ts
export const LANG_COOKIE = "lang";

export const isLang = (value: unknown): value is Lang =>
  typeof value === "string" && (LOCALES as readonly string[]).includes(value);

export const dirOf = (lang: Lang): "ltr" | "rtl" =>
  lang === "ar" ? "rtl" : "ltr";

// "/ar/products" becomes "/products", "/ar" becomes "/". An address without a prefix stays as it is
export function stripLang(path: string): string {
  const rest = path.replace(PREFIX, "");
  return rest === "" || rest[0] !== "/" ? `/${rest}` : rest;
}

// The address of a page of THIS site in a language. Anything else (a hash, a query, "mailto:",
// "https://...") is not an address of a page, so it is left alone
export function localizeHref(href: string, lang: Lang): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;

  const clean = stripLang(href);
  if (lang === DEFAULT_LANG) return clean;

  // "/" and "/?q=1" become "/ar" and "/ar?q=1"
  const rest =
    clean === "/"
      ? ""
      : clean.startsWith("/?") || clean.startsWith("/#")
        ? clean.slice(1)
        : clean;
  return `/${lang}${rest}`;
}

// The Arabic site is public (the language button shows, search engines may list it) only when the
// translation is finished. Until then the pages exist but nothing points to them
export const ARABIC_PUBLIC = false;

// Addresses that open in Arabic for a visitor who never chose a language (the couriers).
// A visitor who pressed the language button has a cookie, and the cookie wins
export const ARABIC_BY_DEFAULT: string[] = ["/delivery"];

// The language button shows when the Arabic site is public, or in a preview:
// put NEXT_PUBLIC_ARABIC_PREVIEW=true in frontend/.env.local to try the Arabic site on your machine
export const SHOW_LANGUAGE_SWITCHER =
  ARABIC_PUBLIC || process.env.NEXT_PUBLIC_ARABIC_PREVIEW === "true";
