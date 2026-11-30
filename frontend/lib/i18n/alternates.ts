import type { Metadata } from "next";
import { ARABIC_PUBLIC, localizeHref } from "./config";
import { getLang } from "./server";

// The canonical address of a page and its other-language versions (hreflang), for `generateMetadata`.
// Until the Arabic site is public, nothing points to it: the English page stands alone
export async function getAlternates(
  path: string,
): Promise<Metadata["alternates"]> {
  if (!ARABIC_PUBLIC) return undefined;

  const lang = await getLang();
  return {
    canonical: localizeHref(path, lang),
    languages: {
      en: localizeHref(path, "en"),
      ar: localizeHref(path, "ar"),
      "x-default": localizeHref(path, "en"),
    },
  };
}
