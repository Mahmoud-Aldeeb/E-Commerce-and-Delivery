import { lang as langParam } from "next/root-params";
import { DEFAULT_LANG, isLang, type Lang } from "./config";
import { createFormatter, type Formatter } from "./format";
import { getMessages } from "./messages";
import type { en } from "./messages/en";
import { createT, type Translate } from "./translate";

// The language of the page that is being rendered. It works in ANY server component or loader,
// with nothing passed down. Not for client components (they use the hooks of i18n-provider)
export async function getLang(): Promise<Lang> {
  const value = await langParam();
  return isLang(value) ? value : DEFAULT_LANG;
}

// The texts of server components, in the language of the page
export async function getT(): Promise<Translate<(typeof en)["server"]>> {
  const lang = await getLang();
  return createT<(typeof en)["server"]>(getMessages(lang).server);
}

export async function getFormat(): Promise<Formatter> {
  return createFormatter(await getLang());
}
