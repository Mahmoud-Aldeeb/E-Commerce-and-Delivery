import type { IsPlural, PluralForms } from "../translate";
import type { en } from "./en";

// A text with plural forms in English has plural forms in every language: Arabic may use all six
type DeepString<T> = T extends string
  ? string
  : IsPlural<T> extends true
    ? PluralForms
    : { [K in keyof T]: DeepString<T[K]> };

// The shape of the dictionary of EVERY language, taken from English. A key that is missing in
// Arabic, or one that Arabic adds, stops the compiler
export type Messages = DeepString<typeof en>;
