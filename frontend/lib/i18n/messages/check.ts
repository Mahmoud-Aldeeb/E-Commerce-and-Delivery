// Compares two dictionaries: the same keys, no empty text, the same {params} and <tags> in every text.
// It gives the list of problems (empty = fine)
// A text is one string, or plural forms (an object with `other`): its forms are kept together
type Entry = { forms: string[]; plural: boolean };

const FORMS = ["zero", "one", "two", "few", "many", "other"];

// The same rule as the type IsPlural: `other` and nothing but plural forms
const isPlural = (node: unknown): node is Record<string, string> =>
  typeof node === "object" &&
  node !== null &&
  typeof (node as { other?: unknown }).other === "string" &&
  Object.keys(node).every((key) => FORMS.includes(key));

function leaves(node: unknown, prefix = "", into = new Map<string, Entry>()) {
  if (typeof node === "string") {
    into.set(prefix, { forms: [node], plural: false });
  } else if (isPlural(node)) {
    into.set(prefix, { forms: Object.values(node), plural: true });
  } else if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      leaves(value, prefix ? `${prefix}.${key}` : key, into);
    }
  }
  return into;
}

const names = (texts: string[], pattern: RegExp) =>
  [
    ...new Set(
      texts.flatMap((text) =>
        [...text.matchAll(pattern)].map((match) => match[1]),
      ),
    ),
  ]
    .sort()
    .join(", ");

const paramsOf = (texts: string[]) => names(texts, /\{(\w+)\}/g);
const tagsOf = (texts: string[]) => names(texts, /<(\w+)>/g);

export function compareDictionaries(
  base: unknown,
  other: unknown,
  name: string,
): string[] {
  const from = leaves(base);
  const to = leaves(other);
  const problems: string[] = [];

  for (const [key, entry] of from) {
    const translated = to.get(key);
    if (translated === undefined) {
      problems.push(`${name} is missing "${key}"`);
    } else if (translated.plural !== entry.plural) {
      problems.push(
        `"${key}" is ${entry.plural ? "plural" : "plain"} in English but not in ${name}`,
      );
    } else if (translated.forms.some((text) => text.trim() === "")) {
      problems.push(`${name} has an empty text for "${key}"`);
    } else if (paramsOf(translated.forms) !== paramsOf(entry.forms)) {
      problems.push(
        `"${key}" has {${paramsOf(translated.forms)}} in ${name} but {${paramsOf(entry.forms)}} in English`,
      );
    } else if (tagsOf(translated.forms) !== tagsOf(entry.forms)) {
      problems.push(`"${key}" has other <tags> in ${name} than in English`);
    }
  }
  for (const key of to.keys()) {
    if (!from.has(key)) problems.push(`${name} has "${key}", English does not`);
  }
  return problems;
}
