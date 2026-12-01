import { describe, expect, it } from 'vitest';
import { toMinor, toRow, toView } from './settings-rules.js';

describe('toMinor', () => {
  it('turns pounds into piastres without binary noise', () => {
    expect(toMinor(49.99)).toBe(4999);
    expect(toMinor(0.1 + 0.2)).toBe(30);
    expect(toMinor(1000)).toBe(100000);
  });
});

describe('the settings view', () => {
  it('shows pounds and percent', () => {
    expect(
      toView({
        deliveryFeeMinor: 5000,
        freeDeliveryThresholdMinor: 100000,
        taxRateBps: 1400,
      }),
    ).toEqual({
      deliveryFee: 50,
      freeDeliveryThreshold: 1000,
      taxRatePercent: 14,
    });
  });

  it('goes back to the stored numbers, a tax with decimals too', () => {
    expect(
      toRow({
        deliveryFee: 49.99,
        freeDeliveryThreshold: 750.5,
        taxRatePercent: 14.25,
      }),
    ).toEqual({
      deliveryFeeMinor: 4999,
      freeDeliveryThresholdMinor: 75050,
      taxRateBps: 1425,
    });
  });
});
