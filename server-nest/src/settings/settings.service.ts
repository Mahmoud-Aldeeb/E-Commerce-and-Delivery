import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateStoreSettingsDto } from './dto/update-store-settings.dto.js';
import { toRow, toView, type StoreSettingsView } from './settings-rules.js';

// The migration creates this row and the database refuses any other id
const STORE_ROW_ID = 'store';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async getStore(): Promise<StoreSettingsView> {
    const row = await this.prisma.storeSettings.findUnique({
      where: { id: STORE_ROW_ID },
    });
    // No made-up numbers: a customer must never pay a fee that nobody chose
    if (!row) {
      throw new InternalServerErrorException('Store settings are missing');
    }
    return toView(row);
  }

  async updateStore(dto: UpdateStoreSettingsDto): Promise<StoreSettingsView> {
    const row = await this.prisma.storeSettings.update({
      where: { id: STORE_ROW_ID },
      data: toRow(dto),
    });
    return toView(row);
  }
}
