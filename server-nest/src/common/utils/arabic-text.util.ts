// Arabic text for search: the same word written in different ways must match.
// A shopper writes "أحمد" or "احمد", "مدرسة" or "مدرسه", "على" or "علي": it is the same word to them

// The marks above and below the letters (short vowels, shadda...)
const MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
// The stretch line, like in "كـــتاب"
const TATWEEL = /\u0640/g;

export function normalizeArabic(value: string): string {
  return value
    .normalize('NFKC') // presentation forms (like the ligature of lam and alef) become plain letters
    .replace(MARKS, '')
    .replace(TATWEEL, '')
    .replace(/[أإآٱ]/g, 'ا') // alef with hamza, madda or wasla
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ى/g, 'ي') // alef maqsura
    .replace(/ة/g, 'ه') // teh marbuta
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660)) // Arabic-Indic digits
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0)) // Persian digits
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase(); // the Latin letters of a mixed text
}

// True when the text has at least one Arabic letter: the search uses the Arabic columns for it
export const hasArabic = (value: string): boolean =>
  /[\u0600-\u06FF]/.test(value);
