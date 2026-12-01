// The store rules the admin can change. The database keeps money in piastres and the tax in basis
// points (whole numbers: no 0.1 + 0.2 noise). The API and the pricing work in pounds and percent
export interface StoreSettingsRow {
  deliveryFeeMinor: number;
  freeDeliveryThresholdMinor: number;
  taxRateBps: number;
}

export interface StoreSettingsView {
  /** In EGP */
  deliveryFee: number;
  /** In EGP: an order ABOVE this (after the discount) gets free delivery */
  freeDeliveryThreshold: number;
  /** 14 = 14% */
  taxRatePercent: number;
}

// Two decimals: 49.99 pounds is 4999 piastres, and 14.25 percent is 1425 basis points
export const toMinor = (value: number) => Math.round(value * 100);

export const toView = (row: StoreSettingsRow): StoreSettingsView => ({
  deliveryFee: row.deliveryFeeMinor / 100,
  freeDeliveryThreshold: row.freeDeliveryThresholdMinor / 100,
  taxRatePercent: row.taxRateBps / 100,
});

export const toRow = (view: StoreSettingsView): StoreSettingsRow => ({
  deliveryFeeMinor: toMinor(view.deliveryFee),
  freeDeliveryThresholdMinor: toMinor(view.freeDeliveryThreshold),
  taxRateBps: toMinor(view.taxRatePercent),
});
