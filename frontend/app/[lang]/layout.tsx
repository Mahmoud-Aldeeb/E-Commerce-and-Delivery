import type { Metadata, Viewport } from "next";
import { Cairo, Inter } from "next/font/google";
import "../globals.css";
import I18nProvider from "@/components/i18n/i18n-provider";
import Providers from "@/components/providers";
import { siteConfig } from "@/config/site";
import { ARABIC_PUBLIC, LOCALES, dirOf } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getLang } from "@/lib/i18n/server";

// Self-hosted by Next at build time: no request to Google when users visit the site
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// The Arabic font. It is not preloaded: an English page has no Arabic letters, so it never downloads it,
// and an Arabic page asks for it when its first Arabic text is drawn
const cairo = Cairo({
  subsets: ["arabic"],
  variable: "--font-arabic",
  display: "swap",
  preload: false,
});

// Every page exists once for each language
export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();

  return {
    // Relative addresses in the metadata (link previews, canonical links) start from here
    metadataBase: new URL(siteConfig.siteUrl),
    title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
    description:
      "Shop electronics, fashion, home essentials and more, with live order tracking.",
    // The Arabic site is not listed by search engines until it is finished
    ...(lang === "ar" && !ARABIC_PUBLIC ? { robots: { index: false, follow: false } } : {}),
  };
}

export const viewport: Viewport = { themeColor: "#0f766e" };

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();

  return (
    <html lang={lang} dir={dirOf(lang)} className={`${inter.variable} ${cairo.variable}`}>
      <body>
        {/* Only the texts that client components read go to the browser, in the language of the page */}
        <I18nProvider lang={lang} messages={getMessages(lang).client}>
          <Providers>{children}</Providers>
        </I18nProvider>
      </body>
    </html>
  );
}