// The numbers of the store that decide the price of an order. They are the admin's settings (the API
// keeps them in the database): the shop reads them, it never holds a number of its own
export interface StoreSettings {
  /** The delivery fee, in EGP */
  deliveryFee: number;
  /** An order ABOVE this amount (after the discount) gets free delivery, in EGP */
  freeDeliveryThreshold: number;
  /** The tax in percent: 14 = 14% */
  taxRatePercent: number;
}

const round2 = (value: number) => Math.round(value * 100) / 100;

// Same formulas as the API (server-nest/src/orders/order-pricing.ts), so the page shows the number
// the customer will really pay. Delivery and tax work on what is left AFTER the discount
export function calculateTotals(
  rates: StoreSettings,
  rawSubtotal: number,
  rawDiscount = 0,
) {
  const subtotal = round2(rawSubtotal);

  // A discount is never negative, and never more than the items cost
  const discount = Math.min(Math.max(round2(rawDiscount), 0), subtotal);
  const payable = round2(subtotal - discount);

  const deliveryFee =
    payable > rates.freeDeliveryThreshold ? 0 : rates.deliveryFee;
  const tax = round2((payable * rates.taxRatePercent) / 100);
  const total = round2(payable + deliveryFee + tax);
  return { subtotal, discount, deliveryFee, tax, total };
}
