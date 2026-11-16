import { describe, expect, it, vi } from 'vitest';
import { CategoriesService } from './categories.service.js';

// The service imports it only so Nest can inject it: the tests hand it a fake instead
vi.mock('../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));

function setup() {
  const prisma = {
    category: {
      findFirst: vi.fn().mockResolvedValue(null), // the name is free
      findUnique: vi.fn().mockResolvedValue({ id: 'c1' }), // the category exists
      aggregate: vi.fn().mockResolvedValue({ _max: { sortOrder: null } }),
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => ({
        id: 'c1',
        ...data,
        _count: { products: 0 },
      })),
      update: vi.fn(async ({ data }: { data: Record<string, unknown> }) => ({
        id: 'c1',
        name: 'Fashion',
        ...data,
        _count: { products: 2 },
      })),
    },
  };
  return { service: new CategoriesService(prisma as never), prisma };
}

describe('the Arabic name of a category', () => {
  it('is saved cleaned when a category is created, and comes back in the answer', async () => {
    const { service, prisma } = setup();

    const result = await service.createCategory({
      name: 'Fashion',
      nameAr: '  الأزياء ',
    } as never);

    expect(prisma.category.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { name: 'Fashion', sortOrder: 1, nameAr: 'الأزياء' },
      }),
    );
    expect(result.category).toMatchObject({
      nameAr: 'الأزياء',
      productCount: 0,
    });
  });

  it('writes nothing for it when it is not sent', async () => {
    const { service, prisma } = setup();

    await service.createCategory({ name: 'Fashion' } as never);

    expect(prisma.category.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: { name: 'Fashion', sortOrder: 1 } }),
    );
  });

  it('is changed by an update', async () => {
    const { service, prisma } = setup();

    await service.updateCategory('c1', { nameAr: 'الأزياء' } as never);

    expect(prisma.category.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ nameAr: 'الأزياء' }),
      }),
    );
  });

  it('is cleared by an update that sends it empty', async () => {
    const { service, prisma } = setup();

    await service.updateCategory('c1', { nameAr: '' } as never);

    expect(prisma.category.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ nameAr: null }),
      }),
    );
  });

  it('is left as it is by an update that does not send it', async () => {
    const { service, prisma } = setup();

    await service.updateCategory('c1', { sortOrder: 3 } as never);

    const { data } = prisma.category.update.mock.calls[0][0];
    expect(data).not.toHaveProperty('nameAr');
  });
});
