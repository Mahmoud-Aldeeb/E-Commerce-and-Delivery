import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { ARABIC_PUBLIC, localizeHref } from "@/lib/i18n/config";
import { getSitemapProductIds } from "@/lib/server/products";

// Public pages that never change their address
const STATIC_PATHS = [
  "/",
  "/products",
  "/deals",
  "/faq",
  "/contact",
  "/privacy",
  "/terms",
];

const absolute = (path: string, lang: "en" | "ar") =>
  `${siteConfig.siteUrl}${localizeHref(path, lang)}`;

// A page, once for each language, and each one names the other (hreflang).
// Until the Arabic site is public, only the English page is listed
function entries(path: string): MetadataRoute.Sitemap {
  if (!ARABIC_PUBLIC) return [{ url: absolute(path, "en") }];

  const languages = { en: absolute(path, "en"), ar: absolute(path, "ar") };
  return [
    { url: languages.en, alternates: { languages } },
    { url: languages.ar, alternates: { languages } },
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const productIds = await getSitemapProductIds();

  return [
    ...STATIC_PATHS.flatMap(entries),
    ...productIds.flatMap((id) =>
      entries(`/products/${encodeURIComponent(id)}`),
    ),
  ];
}
