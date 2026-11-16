import type { Lang } from "../config";
import { compareDictionaries } from "./check";
import { ar } from "./ar";
import { en } from "./en";
import type { Messages } from "./types";

const dictionaries: Record<Lang, Messages> = { en, ar };

export const getMessages = (lang: Lang): Messages => dictionaries[lang];

// A dictionary that does not match English must never go live: `next build` stops here.
// In development it is only said loudly in the console
const problems = compareDictionaries(en, ar, "ar");
if (problems.length > 0) {
  const message = `The Arabic dictionary does not match the English one:\n- ${problems.join("\n- ")}`;
  if (process.env.NODE_ENV === "production") throw new Error(message);
  console.error(message);
}
