// Compares two dictionaries: the same keys, no empty text, the same {params} in every text.
// It gives the list of problems (empty = fine)
function leaves(node: unknown, prefix = "", into = new Map<string, string>()) {
  if (typeof node === "string") {
    into.set(prefix, node);
  } else if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      leaves(value, prefix ? `${prefix}.${key}` : key, into);
    }
  }
  return into;
}

const paramsOf = (text: string) =>
  [...text.matchAll(/\{(\w+)\}/g)]
    .map((match) => match[1])
    .sort()
    .join(", ");

export function compareDictionaries(
  base: unknown,
  other: unknown,
  name: string,
): string[] {
  const from = leaves(base);
  const to = leaves(other);
  const problems: string[] = [];

  for (const [key, text] of from) {
    const translated = to.get(key);
    if (translated === undefined) problems.push(`${name} is missing "${key}"`);
    else if (translated.trim() === "")
      problems.push(`${name} has an empty text for "${key}"`);
    else if (paramsOf(text) !== paramsOf(translated)) {
      problems.push(
        `"${key}" has {${paramsOf(translated)}} in ${name} but {${paramsOf(text)}} in English`,
      );
    }
  }
  for (const key of to.keys()) {
    if (!from.has(key)) problems.push(`${name} has "${key}", English does not`);
  }
  return problems;
}
