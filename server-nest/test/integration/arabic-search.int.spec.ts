import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { arabicData } from '../../src/products/arabic-fields.js';
import { ProductsService } from '../../src/products/products.service.js';
import { makeProduct } from './factories.js';
import {
  createTestPrisma,
  resetDatabase,
  type TestDatabase,
} from './support.js';

// The service imports it only so Nest can inject it: the test hands it the real client instead
vi.mock('../../src/prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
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
  // The search text is saved the way the API saves it, by the same function
  await makeProduct(db.prisma, 'p1', {
    name: 'Smart Watch',
    ...arabicData('ساعة ذكية', null),
  });
  await makeProduct(db.prisma, 'p2', {
    name: 'Desk Lamp',
    ...arabicData('مصباح مكتب', null),
  });
  await makeProduct(db.prisma, 'p3', { name: 'Bag' }); // no Arabic name
});

const idsFor = async (search: string) => {
  const { products } = await new ProductsService(
    db.prisma as never,
  ).getProducts({ search } as never);
  return products.map((product) => product.id).sort();
};

describe('the Arabic search on a real database', () => {
  it.each([
    ['ساعة', ['p1']], // as it was saved
    ['ساعه', ['p1']], // the other spelling of teh marbuta
    ['ذكيه', ['p1']], // a word in the middle of the name
    ['مصباح', ['p2']],
    ['سماعة', []], // nothing has it
    ['lamp', ['p2']], // a Latin text still finds the English name
  ])('finds %j in %j', async (search, expected) => {
    expect(await idsFor(search)).toEqual(expected);
  });
});
