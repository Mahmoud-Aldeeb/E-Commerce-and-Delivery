import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateStoreSettingsDto } from './dto/update-store-settings.dto.js';
import { loadStoreSettings, STORE_ROW_ID } from './load-store-settings.js';
import { toRow, toView, type StoreSettingsView } from './settings-rules.js';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  getStore(): Promise<StoreSettingsView> {
    return loadStoreSettings(this.prisma);
  }

  async updateStore(dto: UpdateStoreSettingsDto): Promise<StoreSettingsView> {
    const row = await this.prisma.storeSettings.update({
      where: { id: STORE_ROW_ID },
      data: toRow(dto),
    });
    return toView(row);
  }
}
