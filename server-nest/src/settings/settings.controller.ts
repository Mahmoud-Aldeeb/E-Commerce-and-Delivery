import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { SettingsService } from './settings.service.js';
import { UpdateStoreSettingsDto } from './dto/update-store-settings.dto.js';
import { StoreSettingsResponseDto } from './dto/store-settings-response.dto.js';
import { AuthGuard } from '../common/guards/auth/auth.guard.js';
import { AdminGuard } from '../common/guards/admin/admin.guard.js';

@ApiTags('Settings')
@Controller('settings') // + prefix 'api' = /api/settings
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get('store')
  @ApiOperation({
    summary:
      'The delivery fee, the free-delivery amount and the tax rate. Public: the shop shows them',
  })
  @ApiOkResponse({ type: StoreSettingsResponseDto })
  async getStore() {
    return { settings: await this.settings.getStore() };
  }

  @Put('store')
  @UseGuards(AuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change the store rules (admin only)' })
  @ApiOkResponse({ type: StoreSettingsResponseDto })
  @ApiBadRequestResponse({ description: 'A number is missing or out of range' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid token' })
  @ApiForbiddenResponse({ description: 'Admin access required' })
  async updateStore(@Body() dto: UpdateStoreSettingsDto) {
    return { settings: await this.settings.updateStore(dto) };
  }
}
