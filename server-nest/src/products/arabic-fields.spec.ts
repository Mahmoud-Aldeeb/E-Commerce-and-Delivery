import { describe, expect, it } from 'vitest';
import { arabicData, cleanText, nameSearch } from './arabic-fields.js';

describe('cleanText', () => {
  it.each([
    ['  hello  ', 'hello'],
    ['   ', null],
    ['', null],
    [null, null],
  ])('turns %j into %j', (value, expected) => {
    expect(cleanText(value)).toBe(expected);
  });
});

describe('arabicData', () => {
  it('writes nothing when nothing was sent, so the saved texts stay', () => {
    expect(arabicData(undefined, undefined)).toEqual({});
  });

  it('cleans the Arabic name and writes the search text that goes with it', () => {
    expect(arabicData('  ساعة ذكية  ', undefined)).toEqual({
      nameAr: 'ساعة ذكية',
      searchAr: 'ساعه ذكيه',
    });
  });

  it.each([[''], ['   '], [null]])(
    'clears the Arabic name and its search text when %j is sent',
    (value) => {
      expect(arabicData(value, undefined)).toEqual({
        nameAr: null,
        searchAr: '',
      });
    },
  );

  it('does not touch the search text when only the description is sent', () => {
    expect(arabicData(undefined, ' قطن ناعم ')).toEqual({
      descriptionAr: 'قطن ناعم',
    });
  });

  it('clears the Arabic description when it is sent empty', () => {
    expect(arabicData(undefined, '')).toEqual({ descriptionAr: null });
  });

  it('writes both when both are sent', () => {
    expect(arabicData('مدرسة', 'وصف')).toEqual({
      nameAr: 'مدرسة',
      searchAr: 'مدرسه',
      descriptionAr: 'وصف',
    });
  });
});

describe('nameSearch', () => {
  it('looks a Latin text up in the English name only, as it always did', () => {
    expect(nameSearch('watch')).toEqual({
      name: { contains: 'watch', mode: 'insensitive' },
    });
  });

  it('looks an Arabic text up in the Arabic search text and in the English name', () => {
    expect(nameSearch('ساعة')).toEqual({
      OR: [
        { searchAr: { contains: 'ساعه' } },
        { name: { contains: 'ساعة', mode: 'insensitive' } },
      ],
    });
  });

  it('searches the Arabic text written the same way as the saved one', () => {
    expect(nameSearch('أحمد')).toEqual({
      OR: [
        { searchAr: { contains: 'احمد' } },
        { name: { contains: 'أحمد', mode: 'insensitive' } },
      ],
    });
  });

  it('turns the Arabic digits of the text into plain digits', () => {
    expect(nameSearch('ساعة ١٢٣')).toEqual({
      OR: [
        { searchAr: { contains: 'ساعه 123' } },
        { name: { contains: 'ساعة ١٢٣', mode: 'insensitive' } },
      ],
    });
  });

  it('falls back to the English name for a text that is only marks (it would match everything)', () => {
    expect(nameSearch('\u064E')).toEqual({
      name: { contains: '\u064E', mode: 'insensitive' },
    });
  });
});
