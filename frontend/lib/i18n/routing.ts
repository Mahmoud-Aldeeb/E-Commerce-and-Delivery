import {
  ARABIC_BY_DEFAULT,
  DEFAULT_LANG,
  isLang,
  localizeHref,
  type Lang,
} from "./config";

// What proxy.ts does with a request. Kept apart from Next so it is plain, and easy to check
export type Route =
  | { action: "next" }
  | { action: "redirect"; pathname: string; permanent: boolean }
  | { action: "rewrite"; pathname: string };

const ENGLISH_PREFIX = /^\/en(?=\/|$)/;
const ARABIC_PREFIX = /^\/ar(?=\/|$)/;

const isUnder = (pathname: string, area: string) =>
  pathname === area || pathname.startsWith(`${area}/`);

export function routeFor(
  input: { pathname: string; method: string; cookie: string | undefined },
  arabicByDefault: string[] = ARABIC_BY_DEFAULT,
): Route {
  const { pathname, method, cookie } = input;

  // The admin area is English only, and it lives outside the language folder
  if (isUnder(pathname, "/admin")) return { action: "next" };

  // The English pages have ONE address: "/en/products" is sent to "/products"
  if (ENGLISH_PREFIX.test(pathname)) {
    return {
      action: "redirect",
      pathname: pathname.replace(ENGLISH_PREFIX, "") || "/",
      permanent: true,
    };
  }

  // An Arabic address: the folder of the app is already "ar"
  if (ARABIC_PREFIX.test(pathname)) return { action: "next" };

  // No prefix. The visitor's choice (the cookie) decides, then the default of the area
  // (the couriers read Arabic). Payment providers, e-mails and shared links all come back without a prefix
  const wanted: Lang = isLang(cookie)
    ? cookie
    : arabicByDefault.some((area) => isUnder(pathname, area))
      ? "ar"
      : DEFAULT_LANG;

  if (wanted === "ar" && (method === "GET" || method === "HEAD")) {
    // Temporary: the choice can change
    return {
      action: "redirect",
      pathname: localizeHref(pathname, "ar"),
      permanent: false,
    };
  }

  // English: the page lives under "/en" inside the app, the address stays the same
  return {
    action: "rewrite",
    pathname: `/en${pathname === "/" ? "" : pathname}`,
  };
}
