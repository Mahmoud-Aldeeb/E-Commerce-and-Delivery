"use client";

import { GlobeIcon } from "lucide-react";
import { useLang, useT } from "@/components/i18n/i18n-provider";
import { LANG_COOKIE, localizeHref, type Lang } from "@/lib/i18n/config";

// One tap, in the header: the same page in the other language. The button names the OTHER language
// in its own letters ("العربية" in English, "English" in Arabic), so anyone can find it
export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const lang = useLang();
  const t = useT();
  const target: Lang = lang === "ar" ? "en" : "ar";

  function switchLanguage() {
    // The choice is remembered for a year: proxy.ts reads it for every address without a prefix
    const secure = window.location.protocol === "https:" ? "; secure" : "";
    document.cookie = `${LANG_COOKIE}=${target}; path=/; max-age=31536000; samesite=lax${secure}`;

    // A full load on purpose: the language decides <html lang dir>, the font and every text
    const { pathname, search, hash } = window.location;
    window.location.assign(localizeHref(pathname, target) + search + hash);
  }

  return (
    <button
      type="button"
      onClick={switchLanguage}
      lang={target}
      aria-label={t("language.switchLabel")}
      className={`btn btn-ghost btn-sm gap-1.5 ${className}`}
    >
      <GlobeIcon className="size-4" aria-hidden="true" />
      {t("language.targetName")}
    </button>
  );
}