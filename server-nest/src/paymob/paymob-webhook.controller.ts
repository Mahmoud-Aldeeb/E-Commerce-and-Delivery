import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { PaymobWebhookService } from './paymob-webhook.service.js';

// Called by Paymob's servers, not by users: hidden from Swagger, no AuthGuard.
// The HMAC (in the address, as ?hmac=) is what proves the request is genuine
@ApiExcludeController()
@Controller('paymob')
export class PaymobWebhookController {
  constructor(private readonly webhook: PaymobWebhookService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async handle(@Body() body: unknown, @Query('hmac') hmac?: string) {
    const transaction = this.webhook.verify(body, hmac);
    if (transaction) await this.webhook.handle(transaction);
    return { received: true };
  }
}
