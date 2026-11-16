import { describe, expect, it, vi } from 'vitest';
import { ProductsService } from './products.service.js';

// The service imports it only so Nest can inject it: the tests hand it a fake instead
vi.mock('../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));

// A product as the database gives it, with its internal search text
const row = {
  id: 'p1',
  name: 'Watch',
  price: 10,
  originalPrice: null,
  nameAr: 'ساعة',
  searchAr: 'ساعه',
  variants: [],
};

function setup() {
  const tx = {
    product: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => ({
        id: 'p1',
        ...data,
      })),
      update: vi.fn().mockResolvedValue({}),
    },
    productVariant: {
      createMany: vi.fn(),
      updateMany: vi.fn().mockResolvedValue({ count: 0 }),
    },
  };
  const prisma = {
    category: { findUnique: vi.fn().mockResolvedValue({ id: 'c1' }) },
    product: {
      findUnique: vi.fn().mockResolvedValue(row),
      findMany: vi.fn().mockResolvedValue([row]),
      count: vi.fn().mockResolvedValue(1),
    },
    $transaction: vi.fn(async (work: (client: unknown) => unknown) => work(tx)),
  };
  return { service: new ProductsService(prisma as never), tx, prisma };
}

const newProduct = (extra: Record<string, unknown> = {}) =>
  ({
    name: 'Watch',
    image: 'w.png',
    category: 'Electronics',
    price: 10,
    stock: 5,
    ...extra,
  }) as never;

// What the update of the product saved (the second argument of the transaction work)
const savedByUpdate = (tx: ReturnType<typeof setup>['tx']) =>
  (tx.product.update.mock.calls[0][0] as { data: Record<string, unknown> })
    .data;

// An update starts by reading the product that exists
const existing = { image: 'w.png', images: [], _count: { variants: 0 } };

describe('createProduct with the Arabic texts', () => {
  it('saves the cleaned Arabic name and description, and the search text of the name', async () => {
    const { service, tx } = setup();

    await service.createProduct(
      newProduct({ nameAr: ' ساعة ذكية ', descriptionAr: 'ساعة بنبض القلب' }),
    );

    expect(tx.product.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        nameAr: 'ساعة ذكية',
        descriptionAr: 'ساعة بنبض القلب',
        searchAr: 'ساعه ذكيه',
      }),
    });
  });

  it('writes no Arabic field for a product without Arabic texts', async () => {
    const { service, tx } = setup();

    await service.createProduct(newProduct());

    const { data } = tx.product.create.mock.calls[0][0];
    expect(data).not.toHaveProperty('nameAr');
    expect(data).not.toHaveProperty('descriptionAr');
    expect(data).not.toHaveProperty('searchAr');
  });
});

describe('updateProduct with the Arabic texts', () => {
  it('changes the Arabic name together with its search text, and leaves the description', async () => {
    const { service, tx, prisma } = setup();
    prisma.product.findUnique
      .mockResolvedValueOnce(existing)
      .mockResolvedValue(row);

    await service.updateProduct('p1', { nameAr: 'مدرسة' } as never);

    const data = savedByUpdate(tx);
    expect(data).toMatchObject({ nameAr: 'مدرسة', searchAr: 'مدرسه' });
    expect(data).not.toHaveProperty('descriptionAr');
  });

  it('clears the Arabic name and its search text when it is sent empty', async () => {
    const { service, tx, prisma } = setup();
    prisma.product.findUnique
      .mockResolvedValueOnce(existing)
      .mockResolvedValue(row);

    await service.updateProduct('p1', { nameAr: '' } as never);

    expect(savedByUpdate(tx)).toMatchObject({ nameAr: null, searchAr: '' });
  });

  it('leaves every Arabic field as it is when none is sent', async () => {
    const { service, tx, prisma } = setup();
    prisma.product.findUnique
      .mockResolvedValueOnce(existing)
      .mockResolvedValue(row);

    await service.updateProduct('p1', { price: 12 } as never);

    const data = savedByUpdate(tx);
    expect(data).not.toHaveProperty('nameAr');
    expect(data).not.toHaveProperty('descriptionAr');
    expect(data).not.toHaveProperty('searchAr');
  });
});

describe('searching products', () => {
  it('keeps the search of a Latin text exactly as it was', async () => {
    const { service, prisma } = setup();

    await service.getProducts({ search: 'watch' } as never);

    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { name: { contains: 'watch', mode: 'insensitive' } },
      }),
    );
  });

  it('also looks an Arabic text up in the Arabic search text', async () => {
    const { service, prisma } = setup();

    await service.getProducts({ search: 'أحمد' } as never);

    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [
            { searchAr: { contains: 'احمد' } },
            { name: { contains: 'أحمد', mode: 'insensitive' } },
          ],
        },
      }),
    );
    expect(prisma.product.count).toHaveBeenCalledWith({
      where: expect.objectContaining({ OR: expect.any(Array) }),
    });
  });
});

describe('what the API shows', () => {
  it('gives the Arabic texts of a product, but never its internal search text', async () => {
    const { service } = setup();

    const { product } = await service.getProduct('p1');

    expect(product).toMatchObject({ nameAr: 'ساعة' });
    expect(product).not.toHaveProperty('searchAr');
  });

  it('keeps the search text out of the lists too', async () => {
    const { service } = setup();

    const { products } = await service.getProducts({} as never);

    expect(products[0]).toMatchObject({ nameAr: 'ساعة' });
    expect(products[0]).not.toHaveProperty('searchAr');
  });
});
