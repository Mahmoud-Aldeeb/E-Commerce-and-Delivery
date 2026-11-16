import type { en } from "./en";

type DeepString<T> = T extends string
  ? string
  : { [K in keyof T]: DeepString<T[K]> };

// The shape of the dictionary of EVERY language, taken from English. A key that is missing in
// Arabic, or one that Arabic adds, stops the compiler
export type Messages = DeepString<typeof en>;
