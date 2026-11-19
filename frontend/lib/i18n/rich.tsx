import { Fragment, type ReactNode } from "react";

// A text with <b>...</b> places (the dictionary cannot hold JSX): each tag is drawn by a function.
// renderRich("Add <b>$5</b> more", { b: (chunk) => <strong>{chunk}</strong> })
export function renderRich(
  text: string,
  tags: Record<string, (chunk: string) => ReactNode>,
): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;

  for (const match of text.matchAll(/<(\w+)>(.*?)<\/\1>/g)) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const draw = tags[match[1]];
    parts.push(draw ? draw(match[2]) : match[2]);
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));

  return parts.map((part, index) => <Fragment key={index}>{part}</Fragment>);
}