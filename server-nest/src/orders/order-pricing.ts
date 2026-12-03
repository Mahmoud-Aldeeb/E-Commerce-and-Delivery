// The order rules that decide how much a customer pays: ONE function. The delivery fee, the amount
// above which delivery is free and the tax are the settings of the store (the admin changes them,
// the database keeps them: see settings/), so they come in as `rates`.
// The web app keeps a copy of this function (lib/pricing.ts): change both together.
import type { StoreSettingsView } from '../settings/settings-rules.js';

// Money is pounds rounded to two decimals (piastres)
export const roundToCents = (value: number) => Math.round(value * 100) / 100;

export function calculateTotals(
  rates: StoreSettingsView,
  rawSubtotal: number,
  rawDiscount = 0,
) {
  // A sum of prices carries tiny binary noise (0.1 + 0.2 = 0.30000000000000004).
  // Rounding first keeps a subtotal that is really 1000.00 from counting as "above 1000"
  const subtotal = roundToCents(rawSubtotal);

  // A discount is never negative, and never more than the items cost
  const discount = Math.min(Math.max(roundToCents(rawDiscount), 0), subtotal);

  // What the customer pays for the items. Delivery and tax work on THIS amount
  const payable = roundToCents(subtotal - discount);

  // An amount ABOVE the threshold (not equal) gets free delivery
  const deliveryFee =
    payable > rates.freeDeliveryThreshold ? 0 : rates.deliveryFee;
  const tax = roundToCents((payable * rates.taxRatePercent) / 100);
  const total = roundToCents(payable + deliveryFee + tax);

  return { subtotal, discount, deliveryFee, tax, total };
}
