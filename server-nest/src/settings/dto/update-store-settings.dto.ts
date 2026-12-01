import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Max, Min } from 'class-validator';

// Money in pounds with at most 2 decimals (piastres): the same shape the API gives back
export class UpdateStoreSettingsDto {
  @ApiProperty({
    example: 50,
    description: 'The delivery fee in EGP. 0 = delivery is always free',
  })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'deliveryFee must be a number with at most 2 decimals' },
  )
  @Min(0, { message: 'deliveryFee cannot be negative' })
  @Max(10000, { message: 'deliveryFee must be 10,000 or less' })
  deliveryFee!: number;

  @ApiProperty({
    example: 1000,
    description:
      'An order ABOVE this amount (after the discount) gets free delivery. 0 = every order',
  })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    {
      message: 'freeDeliveryThreshold must be a number with at most 2 decimals',
    },
  )
  @Min(0, { message: 'freeDeliveryThreshold cannot be negative' })
  @Max(1000000, { message: 'freeDeliveryThreshold must be 1,000,000 or less' })
  freeDeliveryThreshold!: number;

  @ApiProperty({ example: 14, description: 'The tax in percent (0 to 100)' })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'taxRatePercent must be a number with at most 2 decimals' },
  )
  @Min(0, { message: 'taxRatePercent cannot be negative' })
  @Max(100, { message: 'taxRatePercent must be 100 or less' })
  taxRatePercent!: number;
}
