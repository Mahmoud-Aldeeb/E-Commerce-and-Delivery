// Typed texts: a wrong key, or a missing {param}, is an error of the compiler, not a hole on the screen

type Join<K extends string, P extends string> = `${K}.${P}`;

// "a.b.c" for every text of a nested dictionary
export type Paths<T> = {
  [K in keyof T & string]: T[K] extends string
    ? K
    : T[K] extends object
      ? Join<K, Paths<T[K]>>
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

export type Translate<D> = <K extends Paths<D>>(
  key: K,
  ...args: Params<ValueAt<D, K>>
) => string;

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

// `D` is the English dictionary: it decides which keys and which {params} exist.
// `dictionary` is the one of the language that is shown (the same shape)
export function createT<D>(dictionary: unknown): Translate<D> {
  return ((key: string, params?: Record<string, string | number>) => {
    let node: unknown = dictionary;
    for (const part of key.split(".")) {
      node = (node as Record<string, unknown> | undefined)?.[part];
    }
    // A text that is missing shows its key: never a blank
    return typeof node === "string" ? interpolate(node, params) : key;
  }) as Translate<D>;
}
