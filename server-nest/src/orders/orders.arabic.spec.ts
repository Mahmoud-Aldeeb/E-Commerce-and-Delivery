import { describe, expect, it, vi } from 'vitest';
import { OrdersService } from './orders.service.js';

// The service imports these only so Nest can inject them: the tests hand it fakes instead
vi.mock('../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));
vi.mock('../paymob/paymob.service.js', () => ({
  PaymobService: class PaymobService {},
}));
vi.mock('../inngest/inngest.service.js', () => ({
  InngestService: class InngestService {},
}));
vi.mock('./order-cancellation.service.js', () => ({
  OrderCancellationService: class OrderCancellationService {},
}));
vi.mock('../coupons/coupons.service.js', () => ({
  CouponsService: class CouponsService {},
}));

const watch = {
  id: 'p1',
  name: 'Watch',
  image: 'watch.png',
  price: 10,
  stock: 20,
  variants: [],
};

const dto = {
  items: [{ product: 'p1', quantity: 2 }],
  shippingAddress: {
    label: 'Home',
    address: '12 Nile St',
    city: 'Cairo',
    state: 'Cairo',
    zip: '11511',
    lat: 30,
    lng: 31,
  },
  paymentMethod: 'cash',
} as never;

function setup(product: Record<string, unknown>) {
  const tx = {
    order: {
      create: vi.fn(async ({ data }: { data: object }) => ({
        id: 'o1',
        ...data,
      })),
    },
    product: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    productVariant: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
  };
  const prisma = {
    user: {
      findUnique: vi.fn().mockResolvedValue({
        phone: '+20 101 234 5678',
        walletBalanceCents: 0,
      }),
    },
    product: { findMany: vi.fn().mockResolvedValue([product]) },
    // 1.99 delivery, free above 20, 8% tax: a fixture, like in the other order tests
    storeSettings: {
      findUnique: vi.fn().mockResolvedValue({
        id: 'store',
        deliveryFeeMinor: 199,
        freeDeliveryThresholdMinor: 2000,
        taxRateBps: 800,
        updatedAt: new Date(),
      }),
    },
    $transaction: vi.fn(async (work: (client: unknown) => unknown) => work(tx)),
  };
  const service = new OrdersService(
    prisma as never,
    {} as never,
    { send: vi.fn().mockResolvedValue(undefined) } as never,
    {} as never,
    { resolve: vi.fn() } as never,
  );
  return { service, tx };
}

// The first item of the order that was saved
const savedItem = (tx: ReturnType<typeof setup>['tx']) =>
  (tx.order.create.mock.calls[0][0] as { data: { items: object[] } }).data
    .items[0];

describe('the Arabic name in the items of an order', () => {
  it('is kept with the order, next to the English name', async () => {
    const { service, tx } = setup({ ...watch, nameAr: 'ساعة' });

    await service.createOrder('u1', dto);

    expect(savedItem(tx)).toMatchObject({ name: 'Watch', nameAr: 'ساعة' });
  });

  it('is not written for a product that has none', async () => {
    const { service, tx } = setup(watch);

    await service.createOrder('u1', dto);

    expect(savedItem(tx)).toMatchObject({ name: 'Watch' });
    expect(savedItem(tx)).not.toHaveProperty('nameAr');
  });
});
