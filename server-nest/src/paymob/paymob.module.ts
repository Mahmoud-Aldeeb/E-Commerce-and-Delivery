import { Global, Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module.js';
import { PaymobService } from './paymob.service.js';
import { PaymobWebhookController } from './paymob-webhook.controller.js';
import { PaymobWebhookService } from './paymob-webhook.service.js';

@Global()
@Module({
  // The webhook cancels orders through OrderCancellationService, which OrdersModule exports
  imports: [OrdersModule],
  controllers: [PaymobWebhookController],
  providers: [PaymobService, PaymobWebhookService],
  exports: [PaymobService],
})
export class PaymobModule {}
