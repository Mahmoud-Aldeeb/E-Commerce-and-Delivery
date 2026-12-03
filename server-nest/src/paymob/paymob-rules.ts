// The rules of the Paymob payments: pure functions, no network and no Nest
import { createHmac, timingSafeEqual } from 'crypto';

// What the shop reads of a "transaction" that Paymob reports
export interface PaymobTransaction {
  id: number | string;
  success: boolean;
  pending: boolean;
  is_refunded: boolean;
  is_voided: boolean;
  has_parent_transaction: boolean;
  amount_cents: number | string;
  currency: string;
  order: { id: number | string };
  [key: string]: unknown;
}

// What the shop asks Paymob for when a card order starts
export interface CheckoutRequest {
  /** What the customer pays, in piastres */
  amountMinor: number;
  /** The id of our order: Paymob keeps it as the "special reference" */
  reference: string;
  /** What the customer reads on the payment page */
  description: string;
  customer: { name: string; email: string; phone: string };
  address: { street: string; city: string; state: string };
  /** Where the customer goes after the payment */
  redirectionUrl: string;
}

export interface Checkout {
  /** The page of the payment: the customer pays there with a card or a mobile wallet */
  url: string;
  /** The id of the payment at Paymob: it comes back in the notification */
  paymobOrderId: string;
}

export interface PaymobRefundResult {
  outcome: 'refunded' | 'pending' | 'failed';
  /** The id of the refund at Paymob, when it gave one */
  refundId: string | null;
}

// The fields that sign a notification, in the order Paymob concatenates them (its documentation)
export const HMAC_FIELDS = [
  'amount_cents',
  'created_at',
  'currency',
  'error_occured',
  'has_parent_transaction',
  'id',
  'integration_id',
  'is_3d_secure',
  'is_auth',
  'is_capture',
  'is_refunded',
  'is_standalone_payment',
  'is_voided',
  'order.id',
  'owner',
  'pending',
  'source_data.pan',
  'source_data.sub_type',
  'source_data.type',
  'success',
] as const;

// "order.id" reads transaction.order.id. A missing value counts as an empty text
const valueAt = (source: unknown, path: string): string => {
  let current: unknown = source;
  for (const key of path.split('.')) {
    if (typeof current !== 'object' || current === null) return '';
    current = (current as Record<string, unknown>)[key];
  }
  return current === undefined || current === null ? '' : String(current);
};

export const callbackHmacText = (transaction: unknown): string =>
  HMAC_FIELDS.map((field) => valueAt(transaction, field)).join('');

export const computeHmac = (secret: string, transaction: unknown): string =>
  createHmac('sha512', secret)
    .update(callbackHmacText(transaction))
    .digest('hex');

// Compared in constant time. Text that is not a SHA-512 in hex has the wrong length: refused
export function isValidHmac(
  secret: string,
  transaction: unknown,
  received: string | undefined,
): boolean {
  if (!received) return false;
  const expected = Buffer.from(computeHmac(secret, transaction), 'hex');
  const given = Buffer.from(received.toLowerCase(), 'hex');
  return expected.length === given.length && timingSafeEqual(expected, given);
}

// The notification is { type: 'TRANSACTION', obj: {...} }. Any other message is not a payment
export function readTransaction(body: unknown): PaymobTransaction | null {
  if (typeof body !== 'object' || body === null) return null;
  const { type, obj } = body as { type?: unknown; obj?: unknown };
  if (type !== 'TRANSACTION' || typeof obj !== 'object' || obj === null) {
    return null;
  }
  return obj as PaymobTransaction;
}

// Only a finished, successful PAYMENT counts: not a failed try, a refund, a void or a pending one
export const isSuccessfulPayment = (transaction: PaymobTransaction): boolean =>
  transaction.success === true &&
  transaction.pending === false &&
  transaction.is_refunded === false &&
  transaction.is_voided === false &&
  transaction.has_parent_transaction === false;

// Paymob wants a first and a last name: the first word and the rest ("NA" when there is none)
export function splitName(name: string | null | undefined): {
  firstName: string;
  lastName: string;
} {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  return {
    firstName: words[0] ?? 'Customer',
    lastName: words.slice(1).join(' ') || 'NA',
  };
}

// The body of "create a payment". Paymob asks for the customer's details with the amount; the
// fields it does not need are "NA", the usual way to fill them
export function buildIntentionBody(
  request: CheckoutRequest,
  integrations: number[],
  notificationUrl: string,
) {
  const { firstName, lastName } = splitName(request.customer.name);
  return {
    amount: request.amountMinor,
    currency: 'EGP',
    payment_methods: integrations,
    items: [
      {
        name: request.description,
        amount: request.amountMinor,
        description: request.description,
        quantity: 1,
      },
    ],
    billing_data: {
      first_name: firstName,
      last_name: lastName,
      email: request.customer.email,
      phone_number: request.customer.phone.replace(/[\s-]/g, ''),
      apartment: 'NA',
      floor: 'NA',
      building: 'NA',
      street: request.address.street || 'NA',
      city: request.address.city || 'NA',
      state: request.address.state || 'NA',
      country: 'EG',
    },
    special_reference: request.reference,
    notification_url: notificationUrl,
    redirection_url: request.redirectionUrl,
  };
}

// What a refund answer means. The rule: never assume it worked.
// - a clear refusal (4xx, or success: false) = failed: nothing was refunded, a retry is safe
// - a server error = pending: it may have gone through, so nobody retries by himself
// - an answer we do not understand = pending
export function interpretRefund(
  status: number,
  data: unknown,
): PaymobRefundResult {
  if (status >= 500) return { outcome: 'pending', refundId: null };
  if (status < 200 || status >= 300)
    return { outcome: 'failed', refundId: null };

  const body =
    typeof data === 'object' && data !== null
      ? (data as Record<string, unknown>)
      : {};
  const refundId =
    body.id === undefined || body.id === null ? null : String(body.id);

  if (body.pending === true) return { outcome: 'pending', refundId };
  if (body.success === true) return { outcome: 'refunded', refundId };
  if (body.success === false) return { outcome: 'failed', refundId: null };
  return { outcome: 'pending', refundId };
}
