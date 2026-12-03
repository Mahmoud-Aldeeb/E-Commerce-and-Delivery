import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { PaymobWebhookService } from './paymob-webhook.service.js';
import { computeHmac } from './paymob-rules.js';

// The service imports these only so Nest can inject them: the tests hand it fakes instead
vi.mock('../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));
vi.mock('../inngest/inngest.service.js', () => ({
  InngestService: class InngestService {},
}));
vi.mock('../orders/order-cancellation.service.js', () => ({
  OrderCancellationService: class OrderCancellationService {},
}));

afterEach(() => {
  vi.restoreAllMocks();
});

const failureOf = (call: Promise<unknown>) =>
  call.then(
    () => undefined,
    (caught: unknown) => caught,
  );

// The notification of a successful payment of 23.59 EGP for the payment 555 at Paymob
const transaction = (overrides: Record<string, unknown> = {}) =>
  ({
    id: 777,
    created_at: '2026-12-01T10:00:00',
    success: true,
    pending: false,
    is_refunded: false,
    is_voided: false,
    has_parent_transaction: false,
    amount_cents: 2359,
    currency: 'EGP',
    order: { id: 555 },
    ...overrides,
  }) as never;

// The card order that waits for that payment: two items
const order = (overrides: Record<string, unknown> = {}) => ({
  id: 'o1',
  userId: 'u1',
  paymentRef: '555',
  total: 23.59,
  finalAmountPaid: 23.59,
  walletAmountUsed: 0,
  items: [
    { product: 'a', quantity: 2 },
    { product: 'b', quantity: 1 },
  ],
  ...overrides,
});

function setup(found: Record<string, unknown> = order()) {
  const tx = {
    order: {
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      findUniqueOrThrow: vi.fn().mockResolvedValue(found),
    },
    // takeStock and debitWallet are the REAL functions: they call these
    product: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    productVariant: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    user: {
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      findUniqueOrThrow: vi.fn().mockResolvedValue({ walletBalanceCents: 0 }),
    },
    walletTransaction: { create: vi.fn().mockResolvedValue({}) },
  };
  const prisma = {
    $transaction: vi.fn(async (work: (client: unknown) => unknown) => work(tx)),
    order: { findUnique: vi.fn().mockResolvedValue(found) },
  };
  const inngest = { sendSafely: vi.fn() };
  const config = { get: vi.fn().mockReturnValue('hmac_secret') };
  const cancellation = { cancelOutOfStock: vi.fn() };
  const logs = {
    warn: vi
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined),
    error: vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined),
  };
  vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);

  const service = new PaymobWebhookService(
    prisma as never,
    inngest as never,
    config as never,
    cancellation as never,
  );
  return { service, tx, prisma, inngest, config, cancellation, logs };
}

describe('verify', () => {
  it('gives the transaction when the signature is genuine', () => {
    const { service } = setup();
    const obj = transaction();

    const result = service.verify(
      { type: 'TRANSACTION', obj },
      computeHmac('hmac_secret', obj),
    );

    expect(result).toBe(obj);
  });

  it('refuses a notification with a wrong or missing signature', () => {
    const { service, logs } = setup();
    const body = { type: 'TRANSACTION', obj: transaction() };

    expect(() => service.verify(body, 'a'.repeat(128))).toThrow(
      BadRequestException,
    );
    expect(() => service.verify(body, undefined)).toThrow(
      'Callback verification failed',
    );
    expect(logs.warn).toHaveBeenCalled();
  });

  it('refuses a transaction that was changed after it was signed', () => {
    const { service } = setup();
    const signed = computeHmac('hmac_secret', transaction());

    expect(() =>
      service.verify(
        { type: 'TRANSACTION', obj: transaction({ amount_cents: 1 }) },
        signed,
      ),
    ).toThrow(BadRequestException);
  });

  it('fails loudly when the secret is not configured', () => {
    const { service, config, logs } = setup();
    config.get.mockReturnValue(undefined);

    expect(() =>
      service.verify({ type: 'TRANSACTION', obj: transaction() }, 'x'),
    ).toThrow(InternalServerErrorException);
    expect(logs.error).toHaveBeenCalled();
  });

  it('gives nothing for a message that is not a payment, without asking for a signature', () => {
    const { service } = setup();

    expect(service.verify({ type: 'TOKEN', obj: {} }, undefined)).toBeNull();
    expect(service.verify('text', undefined)).toBeNull();
  });
});

describe('a successful payment', () => {
  it('marks the order paid, takes the stock and sends the events', async () => {
    const { service, tx, prisma, inngest, cancellation } = setup();

    await service.handle(transaction());

    expect(prisma.order.findUnique).toHaveBeenCalledWith({
      where: { paymentRef: '555' },
    });
    // Only the FIRST delivery flips isPaid from false. The payment id is kept: a refund needs it
    expect(tx.order.updateMany).toHaveBeenCalledWith({
      where: { id: 'o1', isPaid: false },
      data: { isPaid: true, paymentIntentId: '777' },
    });
    expect(tx.product.updateMany).toHaveBeenNthCalledWith(1, {
      where: { id: 'a', stock: { gte: 2 } },
      data: { stock: { decrement: 2 } },
    });
    expect(tx.product.updateMany).toHaveBeenNthCalledWith(2, {
      where: { id: 'b', stock: { gte: 1 } },
      data: { stock: { decrement: 1 } },
    });
    expect(tx.user.updateMany).not.toHaveBeenCalled();
    expect(inngest.sendSafely).toHaveBeenCalledWith([
      { name: 'order/placed', data: { orderId: 'o1' } },
      { name: 'inventory/stock.updated', data: { productId: 'a' } },
      { name: 'inventory/stock.updated', data: { productId: 'b' } },
    ]);
    expect(cancellation.cancelOutOfStock).not.toHaveBeenCalled();
  });

  it('does nothing when Paymob sends the same notification again (stock is never taken twice)', async () => {
    const { service, tx, inngest, cancellation } = setup();
    tx.order.updateMany.mockResolvedValue({ count: 0 }); // the first delivery already marked it paid

    await service.handle(transaction());

    expect(tx.order.findUniqueOrThrow).not.toHaveBeenCalled();
    expect(tx.product.updateMany).not.toHaveBeenCalled();
    expect(inngest.sendSafely).not.toHaveBeenCalled();
    expect(cancellation.cancelOutOfStock).not.toHaveBeenCalled();
  });

  it('cancels and refunds when an item sold out after the customer paid', async () => {
    const { service, tx, inngest, cancellation } = setup();
    tx.product.updateMany.mockResolvedValue({ count: 0 }); // no stock: the real takeStock throws

    await service.handle(transaction()); // and does not fail

    expect(cancellation.cancelOutOfStock).toHaveBeenCalledWith('o1', '777');
    expect(inngest.sendSafely).not.toHaveBeenCalled();
  });

  it('lets an unexpected error through, so Paymob tries the notification again', async () => {
    const { service, tx, cancellation } = setup();
    tx.order.findUniqueOrThrow.mockRejectedValue(new Error('database is down'));

    const error = await failureOf(service.handle(transaction()));

    expect(error).toHaveProperty('message', 'database is down');
    expect(cancellation.cancelOutOfStock).not.toHaveBeenCalled();
  });

  it('takes the stock of the options, and sends ONE stock event for the product', async () => {
    const { service, tx, inngest } = setup(
      order({
        items: [
          { product: 'a', variant: 'v1', quantity: 1 },
          { product: 'a', variant: 'v2', quantity: 2 },
        ],
      }),
    );

    await service.handle(transaction());

    expect(tx.productVariant.updateMany).toHaveBeenNthCalledWith(1, {
      where: { id: 'v1', productId: 'a', stock: { gte: 1 } },
      data: { stock: { decrement: 1 } },
    });
    expect(tx.product.updateMany).toHaveBeenCalledTimes(1);
    expect(tx.product.updateMany).toHaveBeenCalledWith({
      where: { id: 'a' },
      data: { stock: { decrement: 3 } },
    });
    expect(inngest.sendSafely).toHaveBeenCalledWith([
      { name: 'order/placed', data: { orderId: 'o1' } },
      { name: 'inventory/stock.updated', data: { productId: 'a' } },
    ]);
  });

  it('cancels and refunds when an OPTION sold out after the customer paid', async () => {
    const { service, tx, cancellation } = setup(
      order({ items: [{ product: 'a', variant: 'v1', quantity: 1 }] }),
    );
    tx.productVariant.updateMany.mockResolvedValue({ count: 0 });

    await service.handle(transaction());

    expect(cancellation.cancelOutOfStock).toHaveBeenCalledWith('o1', '777');
    expect(tx.product.updateMany).not.toHaveBeenCalled();
  });
});

describe('a successful payment of an order the wallet paid in part', () => {
  // The wallet pays 5.00 of 23.59: the card pays 18.59
  const split = () => order({ walletAmountUsed: 5, finalAmountPaid: 18.59 });
  const card = () => transaction({ amount_cents: 1859 });

  it('takes the wallet money together with the stock, the stock first', async () => {
    const { service, tx, inngest } = setup(split());

    await service.handle(card());

    expect(tx.user.updateMany).toHaveBeenCalledWith({
      where: { id: 'u1', walletBalanceCents: { gte: 500 } },
      data: { walletBalanceCents: { decrement: 500 } },
    });
    expect(tx.walletTransaction.create).toHaveBeenCalledWith({
      data: {
        userId: 'u1',
        type: 'ORDER_PAYMENT',
        amountCents: -500,
        balanceAfterCents: 0,
        reference: 'order:o1',
        orderId: 'o1',
        returnId: null,
      },
    });
    expect(tx.product.updateMany.mock.invocationCallOrder[0]).toBeLessThan(
      tx.user.updateMany.mock.invocationCallOrder[0],
    );
    expect(inngest.sendSafely).toHaveBeenCalledTimes(1);
  });

  it('cancels and refunds, with its own reason, when the wallet cannot pay any more', async () => {
    const { service, tx, inngest, cancellation } = setup(split());
    tx.user.updateMany.mockResolvedValue({ count: 0 }); // the customer spent it somewhere else

    await service.handle(card());

    expect(cancellation.cancelOutOfStock).toHaveBeenCalledWith(
      'o1',
      '777',
      expect.stringContaining('wallet'),
    );
    expect(inngest.sendSafely).not.toHaveBeenCalled();
  });
});

describe('what is not a payment of the order', () => {
  it.each([
    { success: false },
    { pending: true },
    { is_refunded: true },
    { is_voided: true },
    { has_parent_transaction: true },
  ])(
    'ignores a transaction with %j, and does not even look for the order',
    async (overrides) => {
      const { service, prisma } = setup();

      await service.handle(transaction(overrides));

      expect(prisma.order.findUnique).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    },
  );

  it('does nothing when no order has that payment', async () => {
    const { service, prisma, logs } = setup();
    prisma.order.findUnique.mockResolvedValue(null);

    await service.handle(transaction());

    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(logs.warn).toHaveBeenCalled();
  });

  it.each([
    ['another amount', { amount_cents: 2358 }],
    ['another currency', { currency: 'USD' }],
  ])(
    'does NOT mark the order paid when %s arrives, and says so',
    async (_name, overrides) => {
      const { service, prisma, logs } = setup();

      await service.handle(transaction(overrides));

      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(logs.error).toHaveBeenCalled();
    },
  );

  it('waits for the total when the order has no "final amount" (an old order)', async () => {
    const { service, tx } = setup(order({ finalAmountPaid: null }));

    await service.handle(transaction());

    expect(tx.order.updateMany).toHaveBeenCalledTimes(1);
  });
});
