import { InternalServerErrorException } from '@nestjs/common';
import type { PrismaClient } from '../generated/prisma/client.js';
import { toView, type StoreSettingsView } from './settings-rules.js';

// The migration creates this row and the database refuses any other id
export const STORE_ROW_ID = 'store';

// A function and not a service: the orders and the coupons already hold a Prisma client (or the
// client of a transaction), and this reads the numbers with whichever one they have
export async function loadStoreSettings(
  db: Pick<PrismaClient, 'storeSettings'>,
): Promise<StoreSettingsView> {
  const row = await db.storeSettings.findUnique({
    where: { id: STORE_ROW_ID },
  });
  // No made-up numbers: a customer must never pay a fee that nobody chose
  if (!row) {
    throw new InternalServerErrorException('Store settings are missing');
  }
  return toView(row);
}
