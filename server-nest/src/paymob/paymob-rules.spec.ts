import { describe, expect, it } from 'vitest';
import {
  buildIntentionBody,
  callbackHmacText,
  computeHmac,
  interpretRefund,
  isSuccessfulPayment,
  isValidHmac,
  readTransaction,
  splitName,
  type PaymobTransaction,
} from './paymob-rules.js';

const transaction = (
  overrides: Record<string, unknown> = {},
): PaymobTransaction =>
  ({
    amount_cents: 2359,
    created_at: '2026-12-01T10:00:00',
    currency: 'EGP',
    error_occured: false,
    has_parent_transaction: false,
    id: 777,
    integration_id: 11,
    is_3d_secure: true,
    is_auth: false,
    is_capture: false,
    is_refunded: false,
    is_standalone_payment: true,
    is_voided: false,
    order: { id: 555 },
    owner: 99,
    pending: false,
    source_data: { pan: '2346', sub_type: 'MasterCard', type: 'card' },
    success: true,
    ...overrides,
  }) as PaymobTransaction;

describe('callbackHmacText', () => {
  it('joins the fields in the order Paymob signs them, booleans as true/false', () => {
    expect(callbackHmacText(transaction())).toBe(
      '23592026-12-01T10:00:00EGPfalsefalse77711truefalsefalsefalsetruefalse55599false2346MasterCardcardtrue',
    );
  });

  it('counts a missing field as empty', () => {
    expect(callbackHmacText({ id: 5 })).toBe('5');
  });
});

describe('isValidHmac', () => {
  const secret = 'hmac_secret';

  it('accepts the signature of the same fields', () => {
    expect(
      isValidHmac(secret, transaction(), computeHmac(secret, transaction())),
    ).toBe(true);
  });

  it('accepts it in capitals too', () => {
    const hmac = computeHmac(secret, transaction()).toUpperCase();
    expect(isValidHmac(secret, transaction(), hmac)).toBe(true);
  });

  it('refuses a transaction that was changed after it was signed', () => {
    const hmac = computeHmac(secret, transaction());
    expect(isValidHmac(secret, transaction({ amount_cents: 1 }), hmac)).toBe(
      false,
    );
    expect(isValidHmac(secret, transaction({ success: false }), hmac)).toBe(
      false,
    );
  });

  it('refuses another secret, a missing signature and text that is not a signature', () => {
    const hmac = computeHmac(secret, transaction());
    expect(isValidHmac('other', transaction(), hmac)).toBe(false);
    expect(isValidHmac(secret, transaction(), undefined)).toBe(false);
    expect(isValidHmac(secret, transaction(), '')).toBe(false);
    expect(isValidHmac(secret, transaction(), 'not-a-hex-text')).toBe(false);
    expect(isValidHmac(secret, transaction(), hmac.slice(0, -2))).toBe(false);
  });
});

describe('readTransaction', () => {
  it('gives the transaction of a TRANSACTION message', () => {
    const obj = transaction();
    expect(readTransaction({ type: 'TRANSACTION', obj })).toBe(obj);
  });

  it.each([
    null,
    'text',
    {},
    { type: 'TOKEN', obj: {} },
    { type: 'TRANSACTION' },
    { type: 'TRANSACTION', obj: null },
  ])('gives nothing for %j', (body) => {
    expect(readTransaction(body)).toBeNull();
  });
});

describe('isSuccessfulPayment', () => {
  it('accepts a finished, successful payment', () => {
    expect(isSuccessfulPayment(transaction())).toBe(true);
  });

  it.each([
    { success: false },
    { pending: true },
    { is_refunded: true },
    { is_voided: true },
    { has_parent_transaction: true },
  ])('refuses a transaction with %j', (overrides) => {
    expect(isSuccessfulPayment(transaction(overrides))).toBe(false);
  });
});

describe('splitName', () => {
  it.each([
    ['Mona Ali', 'Mona', 'Ali'],
    ['  Mona   Ali  Hassan ', 'Mona', 'Ali Hassan'],
    ['Mona', 'Mona', 'NA'],
    ['', 'Customer', 'NA'],
    [undefined, 'Customer', 'NA'],
  ])('splits %j', (name, first, last) => {
    expect(splitName(name)).toEqual({ firstName: first, lastName: last });
  });
});

describe('buildIntentionBody', () => {
  const request = {
    amountMinor: 1859,
    reference: 'o1',
    description: 'Order payment',
    customer: {
      name: 'Mona Ali',
      email: 'mona@example.com',
      phone: '+20 101 234-5678',
    },
    address: { street: '12 Nile St', city: 'Cairo', state: '' },
    redirectionUrl: 'https://shop.example/orders/o1?clearCart=true',
  };

  it('asks for the amount in piastres, EGP, both payment methods and both callbacks', () => {
    const body = buildIntentionBody(
      request,
      [111, 222],
      'https://api.example/api/paymob',
    );

    expect(body).toMatchObject({
      amount: 1859,
      currency: 'EGP',
      payment_methods: [111, 222],
      special_reference: 'o1',
      notification_url: 'https://api.example/api/paymob',
      redirection_url: 'https://shop.example/orders/o1?clearCart=true',
      items: [{ name: 'Order payment', amount: 1859, quantity: 1 }],
    });
  });

  it('gives the customer, with a clean phone number, and "NA" for what it does not have', () => {
    const { billing_data } = buildIntentionBody(request, [1], 'https://x');

    expect(billing_data).toMatchObject({
      first_name: 'Mona',
      last_name: 'Ali',
      email: 'mona@example.com',
      phone_number: '+201012345678',
      street: '12 Nile St',
      city: 'Cairo',
      state: 'NA',
      country: 'EG',
    });
  });
});

describe('interpretRefund', () => {
  it.each([
    [200, { success: true, pending: false, id: 9 }, 'refunded', '9'],
    [201, { success: true, id: 9 }, 'refunded', '9'],
    [200, { success: true, pending: true, id: 9 }, 'pending', '9'],
    [200, { success: false, id: 9 }, 'failed', null],
    [200, { something: 'else' }, 'pending', null],
    [200, null, 'pending', null],
    [400, { detail: 'refused' }, 'failed', null],
    [401, null, 'failed', null],
    [500, null, 'pending', null],
    [502, { success: true }, 'pending', null],
  ])('reads HTTP %j with %j as %s', (status, data, outcome, refundId) => {
    expect(interpretRefund(status, data)).toEqual({ outcome, refundId });
  });
});
