import { lang as langParam } from "next/root-params";
import { DEFAULT_LANG, isLang, type Lang } from "./config";
import { createFormatter, type Formatter } from "./format";
import { getMessages } from "./messages";
import type { en } from "./messages/en";
import { createT, type Translate } from "./translate";

type ServerDictionary = (typeof en)["server"];

// The language of the page that is being rendered. It works in ANY server component or loader,
// with nothing passed down. Not for client components (they use the hooks of i18n-provider)
export async function getLang(): Promise<Lang> {
  const value = await langParam();
  return isLang(value) ? value : DEFAULT_LANG;
}

// Everything a server component needs, read once: the language, its texts and its number formats
export async function getI18n(): Promise<{
  lang: Lang;
  t: Translate<ServerDictionary>;
  format: Formatter;
}> {
  const lang = await getLang();
  return {
    lang,
    t: createT<ServerDictionary>(getMessages(lang).server, lang),
    format: createFormatter(lang),
  };
}

// The texts of server components, in the language of the page
export async function getT(): Promise<Translate<ServerDictionary>> {
  return (await getI18n()).t;
}

export async function getFormat(): Promise<Formatter> {
  return (await getI18n()).format;
}
