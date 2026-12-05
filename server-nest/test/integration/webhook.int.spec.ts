import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { Logger } from '@nestjs/common';
import { OrderCancellationService } from '../../src/orders/order-cancellation.service.js';
import { PaymobWebhookService } from '../../src/paymob/paymob-webhook.service.js';
import { line, makeOrder, makeProduct, makeUser } from './factories.js';
import {
  createTestPrisma,
  resetDatabase,
  type TestDatabase,
} from './support.js';

// The services import these only so Nest can inject them: the tests hand them fakes instead
vi.mock('../../src/prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));
vi.mock('../../src/paymob/paymob.service.js', () => ({
  PaymobService: class PaymobService {},
}));
vi.mock('../../src/inngest/inngest.service.js', () => ({
  InngestService: class InngestService {},
}));

let db: TestDatabase;

beforeAll(() => {
  db = createTestPrisma();
});
afterAll(async () => {
  await db.close();
});
beforeEach(async () => {
  await resetDatabase(db.prisma);
  // The services write to the log: keep the output of the tests clean
  vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
  vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
});

// The unpaid card order of 2 units of "p1" (23.59), waiting for the payment 555 at Paymob
async function seed(stock: number) {
  await makeUser(db.prisma, 'u1');
  await makeProduct(db.prisma, 'p1', { stock });
  await makeOrder(db.prisma, 'u1', 'o1', {
    paymentMethod: 'card',
    isPaid: false,
    items: [line('p1', 2, 10)],
    total: 23.59,
    finalAmountPaid: 23.59,
    paymentRef: '555',
  });
}

// Only the database is real. Paymob, the background jobs and the config are fakes
function makeService() {
  const refund = vi
    .fn()
    .mockResolvedValue({ outcome: 'refunded', refundId: 're_1' });
  const paymob = { refund };
  const inngest = { sendSafely: vi.fn().mockResolvedValue(undefined) };
  const cancellation = new OrderCancellationService(
    db.prisma as never,
    paymob as never,
  );
  const service = new PaymobWebhookService(
    db.prisma as never,
    inngest as never,
    { get: vi.fn().mockReturnValue('hmac_secret') } as never,
    cancellation,
  );
  return { service, refund, inngest };
}

// The notification of a successful payment of 23.59 EGP (transaction 777 of the payment 555)
const payment = (overrides: Record<string, unknown> = {}) =>
  ({
    id: 777,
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

const stockOf = async () =>
  (
    await db.prisma.product.findUniqueOrThrow({
      where: { id: 'p1' },
      select: { stock: true },
    })
  ).stock;
const orderRow = () =>
  db.prisma.order.findUniqueOrThrow({ where: { id: 'o1' } });

describe('a Paymob payment on a real database', () => {
  it('takes the stock ONCE when Paymob sends the same notification six times at the same moment', async () => {
    await seed(10);
    const { service, inngest } = makeService();

    await Promise.all(
      Array.from({ length: 6 }, () => service.handle(payment())),
    );

    expect(await stockOf()).toBe(8);
    expect(await orderRow()).toMatchObject({
      isPaid: true,
      paymentIntentId: '777',
      status: 'Placed',
    });
    expect(inngest.sendSafely).toHaveBeenCalledTimes(1);
  });

  it('does not mark the order paid when the amount is not the one it waits for', async () => {
    await seed(10);
    const { service, inngest } = makeService();

    await service.handle(payment({ amount_cents: 100 }));

    expect(await orderRow()).toMatchObject({ isPaid: false });
    expect(await stockOf()).toBe(10);
    expect(inngest.sendSafely).not.toHaveBeenCalled();
  });

  it('does nothing for a payment that no order has', async () => {
    await seed(10);
    const { service } = makeService();

    await service.handle(payment({ order: { id: 999 } }));

    expect(await orderRow()).toMatchObject({ isPaid: false });
    expect(await stockOf()).toBe(10);
  });

  it('cancels and refunds when the item sold out after the payment, and leaves the stock alone', async () => {
    await seed(1); // 2 units were ordered, 1 is left
    const { service, refund, inngest } = makeService();

    await service.handle(payment());

    expect(await orderRow()).toMatchObject({
      status: 'Cancelled',
      isPaid: true,
      paymentIntentId: '777',
      refundStatus: 'refunded',
      refundId: 're_1',
      deliveryOtp: '',
    });
    expect(await stockOf()).toBe(1);
    expect(refund).toHaveBeenCalledTimes(1);
    expect(refund).toHaveBeenCalledWith({
      transactionId: '777',
      amountMinor: 2359,
    });
    expect(inngest.sendSafely).not.toHaveBeenCalled();
  });

  it('refunds ONCE when the same sold-out notification arrives six times at the same moment', async () => {
    await seed(1);
    const { service, refund } = makeService();

    await Promise.all(
      Array.from({ length: 6 }, () => service.handle(payment())),
    );

    expect(refund).toHaveBeenCalledTimes(1);
    expect(await orderRow()).toMatchObject({
      status: 'Cancelled',
      refundStatus: 'refunded',
    });
    expect(await stockOf()).toBe(1);
  });

  it('does nothing when the notification of an order that was already cancelled and refunded arrives again', async () => {
    await seed(1);
    const { service, refund } = makeService();
    await service.handle(payment());

    await service.handle(payment());

    expect(refund).toHaveBeenCalledTimes(1);
    expect(await orderRow()).toMatchObject({
      status: 'Cancelled',
      refundId: 're_1',
    });
  });
});
