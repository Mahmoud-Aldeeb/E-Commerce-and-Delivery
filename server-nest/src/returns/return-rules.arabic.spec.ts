import { describe, expect, it } from 'vitest';
import { availableLines, parseLines, planReturn } from './return-rules.js';

// The Arabic name of an order line travels into its returns: the Arabic site shows it
describe('the Arabic name of a return line', () => {
  const shirt = {
    product: 'p1',
    variant: 'v1',
    variantLabel: 'M / Black',
    name: 'Shirt',
    nameAr: 'قميص',
    image: 'i.png',
    price: 10,
    quantity: 2,
  };
  const cap = { product: 'p2', name: 'Cap', image: '', price: 5, quantity: 1 };

  it('is kept when the order line has one', () => {
    expect(parseLines([shirt])[0].nameAr).toBe('قميص');
  });

  it('is not added when the order line of an old order has none', () => {
    expect(parseLines([cap])[0]).not.toHaveProperty('nameAr');
  });

  it('ignores an empty or a non-text value', () => {
    const lines = parseLines([
      { ...cap, nameAr: '' },
      { ...shirt, product: 'p3', nameAr: 5 },
    ]);
    expect(lines[0]).not.toHaveProperty('nameAr');
    expect(lines[1]).not.toHaveProperty('nameAr');
  });

  it('reaches the lines of a new return', () => {
    const plan = planReturn(
      parseLines([shirt, cap]),
      [],
      [{ product: 'p1', variant: 'v1', quantity: 1 }],
    );
    expect(plan.ok).toBe(true);
    if (plan.ok) expect(plan.lines[0].nameAr).toBe('قميص');
  });

  it('is not invented for the line of an old order in a new return', () => {
    const plan = planReturn(
      parseLines([cap]),
      [],
      [{ product: 'p2', quantity: 1 }],
    );
    expect(plan.ok).toBe(true);
    if (plan.ok) expect(plan.lines[0]).not.toHaveProperty('nameAr');
  });

  it('stays on the lines that can still be returned', () => {
    const [line] = availableLines(parseLines([shirt]), []);
    expect(line.nameAr).toBe('قميص');
  });
});
