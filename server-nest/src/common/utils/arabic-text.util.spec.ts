import { describe, expect, it } from 'vitest';
import { hasArabic, normalizeArabic } from './arabic-text.util.js';

describe('normalizeArabic', () => {
  it.each([
    ['أحمد', 'احمد'], // alef with hamza
    ['إسلام', 'اسلام'],
    ['آلة', 'اله'], // madda, and teh marbuta
    ['مدرسة', 'مدرسه'],
    ['على', 'علي'], // alef maqsura
    ['م\u064F\u062D\u064E\u0645\u0651\u064E\u062F', 'محمد'], // short vowels and shadda
    ['ك\u0640\u0640\u0640تاب', 'كتاب'], // the stretch line
    ['ساعة ذكية ١٢٣', 'ساعه ذكيه 123'], // Arabic-Indic digits
    ['۱۲۳', '123'], // Persian digits
    ['مؤمن', 'مومن'],
    ['رئيس', 'رييس'],
    ['\uFEFB', 'لا'], // the ligature of lam and alef
    ['  هاتف    ذكي  ', 'هاتف ذكي'], // spaces
    ['ساعة Apple', 'ساعه apple'], // a mixed text: the Latin part is lower case
    ['', ''],
  ])('turns %j into %j', (input, expected) => {
    expect(normalizeArabic(input)).toBe(expected);
  });

  it('makes the spellings of one word equal, so a search finds them all', () => {
    const spellings = ['أحمد', 'احمد', 'إحمد'].map(normalizeArabic);

    expect(new Set(spellings).size).toBe(1);
  });
});

describe('hasArabic', () => {
  it.each([
    ['ساعة', true],
    ['Watch ساعة', true],
    ['Watch', false],
    ['123', false],
    ['', false],
  ])('says %j has Arabic letters: %j', (value, expected) => {
    expect(hasArabic(value)).toBe(expected);
  });
});
