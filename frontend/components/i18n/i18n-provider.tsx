"use client";

import { createContext, useContext, useMemo } from "react";
import { DEFAULT_LANG, type Lang } from "@/lib/i18n/config";
import { createFormatter, type Formatter } from "@/lib/i18n/format";
import { enClient } from "@/lib/i18n/messages/en.client";
import { createT, type Translate } from "@/lib/i18n/translate";

// The texts that client components read (the same shape in every language)
type ClientDictionary = typeof enClient;

interface I18nValue {
  lang: Lang;
  t: Translate<ClientDictionary>;
  format: Formatter;
}

// Without a provider (the admin area) the language is English, with the real English texts:
// the admin area shares some components (Modal, Pager, Logo) with the shop
const fallback: I18nValue = {
  lang: DEFAULT_LANG,
  t: createT<ClientDictionary>(enClient, DEFAULT_LANG),
  format: createFormatter(DEFAULT_LANG),
};

const I18nContext = createContext<I18nValue>(fallback);

export default function I18nProvider({
  lang,
  messages,
  children,
}: {
  lang: Lang;
  /** Only the `client` part of the dictionary of this language */
  messages: unknown;
  children: React.ReactNode;
}) {
  const value = useMemo<I18nValue>(
    () => ({
      lang,
      t: createT<ClientDictionary>(messages, lang),
      format: createFormatter(lang),
    }),
    [lang, messages],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useLang = (): Lang => useContext(I18nContext).lang;
export const useT = (): Translate<ClientDictionary> => useContext(I18nContext).t;
export const useFormat = (): Formatter => useContext(I18nContext).format;