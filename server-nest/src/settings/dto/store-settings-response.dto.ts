import { ApiProperty } from '@nestjs/swagger';

export class StoreSettingsDto {
  @ApiProperty({ example: 50 }) deliveryFee!: number;
  @ApiProperty({ example: 1000 }) freeDeliveryThreshold!: number;
  @ApiProperty({ example: 14 }) taxRatePercent!: number;
}

export class StoreSettingsResponseDto {
  @ApiProperty({ type: StoreSettingsDto }) settings!: StoreSettingsDto;
}
