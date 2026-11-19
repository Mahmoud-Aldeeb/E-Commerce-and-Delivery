import type { Lang } from "./config";
import { createFormatter } from "./format";

// Typed texts: a wrong key, or a missing {param}, is an error of the compiler, not a hole on the screen.
// A text is a string, or "plural forms" (an object with at least `other`) for a text that depends on a count

export interface PluralForms {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

type Join<K extends string, P extends string> = `${K}.${P}`;

// An object is a plural text when it has `other` and no key that is not a plural form
// (a group that happens to have a key called "other" is still a group)
type FormName = "zero" | "one" | "two" | "few" | "many" | "other";
export type IsPlural<T> = T extends { other: string }
  ? [Exclude<keyof T, FormName>] extends [never]
    ? true
    : false
  : false;

// "a.b.c" for every plain text of a nested dictionary
export type Paths<T> = {
  [K in keyof T & string]: T[K] extends string
    ? K
    : IsPlural<T[K]> extends true
      ? never
      : T[K] extends object
        ? Join<K, Paths<T[K]>>
        : never;
}[keyof T & string];

// The same for the texts with plural forms
export type PluralPaths<T> = {
  [K in keyof T & string]: T[K] extends string
    ? never
    : IsPlural<T[K]> extends true
      ? K
      : T[K] extends object
        ? Join<K, PluralPaths<T[K]>>
        : never;
}[keyof T & string];

type ValueAt<T, P extends string> = P extends `${infer Head}.${infer Rest}`
  ? Head extends keyof T
    ? ValueAt<T[Head], Rest>
    : never
  : P extends keyof T
    ? T[P]
    : never;

// "Hello {name}, you have {count} orders" needs { name, count }
type ParamNames<S> = S extends `${string}{${infer P}}${infer Rest}`
  ? P | ParamNames<Rest>
  : never;
type Params<S> = [ParamNames<S>] extends [never]
  ? []
  : [params: Record<ParamNames<S>, string | number>];

// A plural text always gets {count} by itself: only the OTHER places need a value
type PluralParamNames<V> = V extends { other: infer O }
  ? Exclude<ParamNames<O>, "count">
  : never;
type PluralParams<V> = [PluralParamNames<V>] extends [never]
  ? []
  : [params: Record<PluralParamNames<V>, string | number>];

export interface Translate<D> {
  <K extends Paths<D>>(key: K, ...args: Params<ValueAt<D, K>>): string;
  /** A text that depends on a count: "1 item", "2 items", and in Arabic one of its six forms */
  plural: <K extends PluralPaths<D>>(
    key: K,
    count: number,
    ...args: PluralParams<ValueAt<D, K>>
  ) => string;
}

// Fills the {name} places of a text. A place without a value stays visible: a bug is better seen
export function interpolate(
  text: string,
  params?: Record<string, string | number>,
): string {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (place, name: string) =>
    name in params ? String(params[name]) : place,
  );
}

const PLURAL_LOCALES: Record<Lang, string> = { en: "en-US", ar: "ar-EG" };

// `D` is the English dictionary: it decides which keys and which {params} exist.
// `dictionary` is the one of the language that is shown (the same shape)
export function createT<D>(dictionary: unknown, lang: Lang): Translate<D> {
  const find = (key: string): unknown => {
    let node: unknown = dictionary;
    for (const part of key.split(".")) {
      node = (node as Record<string, unknown> | undefined)?.[part];
    }
    return node;
  };

  const rules = new Intl.PluralRules(PLURAL_LOCALES[lang]);
  const format = createFormatter(lang);

  const t = ((key: string, params?: Record<string, string | number>) => {
    const node = find(key);
    // A text that is missing shows its key: never a blank
    return typeof node === "string" ? interpolate(node, params) : key;
  }) as unknown as Translate<D>;

  t.plural = ((
    key: string,
    count: number,
    params?: Record<string, string | number>,
  ) => {
    const node = find(key) as Partial<PluralForms> | string | undefined;
    if (!node || typeof node !== "object") return key;
    const text = node[rules.select(count)] ?? node.other ?? key;
    // {count} is written with the digits of the language
    return interpolate(text, { ...params, count: format.number(count) });
  }) as Translate<D>["plural"];

  return t;
}
