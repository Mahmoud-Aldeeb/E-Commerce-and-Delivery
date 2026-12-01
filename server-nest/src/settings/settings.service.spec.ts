import { describe, expect, it, vi } from 'vitest';
import { InternalServerErrorException } from '@nestjs/common';
import { SettingsService } from './settings.service.js';

// The service imports it only so Nest can inject it
vi.mock('../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));

const row = {
  id: 'store',
  deliveryFeeMinor: 5000,
  freeDeliveryThresholdMinor: 100000,
  taxRateBps: 1400,
  updatedAt: new Date(),
};

function build(found: typeof row | null) {
  const prisma = {
    storeSettings: {
      findUnique: vi.fn().mockResolvedValue(found),
      update: vi.fn().mockResolvedValue(row),
    },
  };
  return { service: new SettingsService(prisma as never), prisma };
}

describe('SettingsService', () => {
  it('gives the numbers in pounds and percent', async () => {
    const { service } = build(row);

    await expect(service.getStore()).resolves.toEqual({
      deliveryFee: 50,
      freeDeliveryThreshold: 1000,
      taxRatePercent: 14,
    });
  });

  it('refuses to invent numbers when the row is missing', async () => {
    const { service } = build(null);

    await expect(service.getStore()).rejects.toBeInstanceOf(
      InternalServerErrorException,
    );
  });

  it('saves piastres and basis points', async () => {
    const { service, prisma } = build(row);

    await service.updateStore({
      deliveryFee: 49.99,
      freeDeliveryThreshold: 1000,
      taxRatePercent: 14,
    });

    expect(prisma.storeSettings.update).toHaveBeenCalledWith({
      where: { id: 'store' },
      data: {
        deliveryFeeMinor: 4999,
        freeDeliveryThresholdMinor: 100000,
        taxRateBps: 1400,
      },
    });
  });
});
