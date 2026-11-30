import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { ARABIC_PUBLIC } from "@/lib/i18n/config";

// Private areas: nothing there is meant for search results
const PRIVATE = [
  "/admin",
  "/delivery",
  "/checkout",
  "/orders",
  "/addresses",
  "/login",
  "/account",
  "/forgot-password",
  "/reset-password",
  "/favorites",
  "/wallet",
];

// The same areas in the Arabic site (the admin has no Arabic address)
const PRIVATE_ARABIC = PRIVATE.filter((path) => path !== "/admin").map(
  (path) => `/ar${path}`,
);

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Until the Arabic site is public, all of it is closed to search engines
        disallow: ARABIC_PUBLIC
          ? [...PRIVATE, ...PRIVATE_ARABIC]
          : [...PRIVATE, "/ar"],
      },
    ],
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
  };
}
