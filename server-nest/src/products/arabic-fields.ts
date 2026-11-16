import type { Prisma } from '../generated/prisma/client.js';
import {
  hasArabic,
  normalizeArabic,
} from '../common/utils/arabic-text.util.js';

// A text from a form: the spaces around it are removed, and an empty one means "nothing" (NULL)
export const cleanText = (value: string | null): string | null =>
  (value ?? '').trim() || null;

// What to save for the Arabic name and description of a product.
// undefined = not sent: nothing is written, so the saved text stays. Sent empty = cleared (NULL).
// `searchAr` is the Arabic name without its spelling variants: what the Arabic search reads.
// It always follows the name: when the name changes or is cleared, it changes with it
export function arabicData(
  nameAr: string | null | undefined,
  descriptionAr: string | null | undefined,
): {
  nameAr?: string | null;
  descriptionAr?: string | null;
  searchAr?: string;
} {
  const data: {
    nameAr?: string | null;
    descriptionAr?: string | null;
    searchAr?: string;
  } = {};

  if (nameAr !== undefined) {
    const clean = cleanText(nameAr);
    data.nameAr = clean;
    data.searchAr = clean === null ? '' : normalizeArabic(clean);
  }
  if (descriptionAr !== undefined) {
    data.descriptionAr = cleanText(descriptionAr);
  }
  return data;
}

// The condition of a product search. A text with Arabic letters is looked for in the Arabic name
// (written the same way on both sides, see normalizeArabic) AND in the English name, because a text
// can be a mix of both. A Latin text is only looked for in the English name, as it always was
export function nameSearch(search: string): Prisma.ProductWhereInput {
  const english: Prisma.ProductWhereInput = {
    name: { contains: search, mode: 'insensitive' },
  };

  // A text that is only marks has nothing left after the cleaning: it would match every product
  const normalized = normalizeArabic(search);
  if (!hasArabic(search) || normalized === '') return english;

  return { OR: [{ searchAr: { contains: normalized } }, english] };
}
