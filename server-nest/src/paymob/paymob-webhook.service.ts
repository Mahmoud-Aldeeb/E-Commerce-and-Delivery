import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InngestService } from '../inngest/inngest.service.js';
import type { Order, Prisma } from '../generated/prisma/client.js';
import { OrderCancellationService } from '../orders/order-cancellation.service.js';
import {
  InsufficientStockError,
  takeStock,
  type StoredItem,
} from '../orders/stock.util.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  debitWallet,
  InsufficientWalletError,
} from '../wallet/wallet.ledger.js';
import { toCents } from '../wallet/wallet-rules.js';
import {
  isSuccessfulPayment,
  isValidHmac,
  readTransaction,
  type PaymobTransaction,
} from './paymob-rules.js';

const WALLET_SHORT_NOTE =
  'Cancelled automatically: the wallet balance was no longer enough when the payment arrived';

@Injectable()
export class PaymobWebhookService {
  private readonly logger = new Logger(PaymobWebhookService.name);

  constructor(
    private prisma: PrismaService,
    private inngest: InngestService,
    private config: ConfigService,
    private cancellation: OrderCancellationService,
  ) {}

  // Proves the notification really comes from Paymob (its HMAC, a signature of the fields).
  // Gives back the transaction, or null when the message is not a payment at all
  verify(body: unknown, hmac: string | undefined): PaymobTransaction | null {
    const transaction = readTransaction(body);
    if (!transaction) return null;

    const secret = this.config.get<string>('PAYMOB_HMAC_SECRET');
    if (!secret) {
      this.logger.error('PAYMOB_HMAC_SECRET is not configured');
      throw new InternalServerErrorException('Webhook secret not configured');
    }
    if (!isValidHmac(secret, transaction, hmac)) {
      this.logger.warn(
        'A Paymob notification with a wrong signature was refused',
      );
      throw new BadRequestException('Callback verification failed');
    }
    return transaction;
  }

  async handle(transaction: PaymobTransaction) {
    if (!isSuccessfulPayment(transaction)) {
      // A failed try, a refund or a void: the order stays as it is (the customer can try again)
      this.logger.log(
        `Transaction ${transaction.id} is not a successful payment: nothing to do`,
      );
      return;
    }

    const paymentRef = String(transaction.order?.id);
    const order = await this.prisma.order.findUnique({
      where: { paymentRef },
    });
    if (!order) {
      this.logger.warn(
        `No order has the payment ${paymentRef} (transaction ${transaction.id})`,
      );
      return;
    }

    // What arrived must be exactly what the order waits for: a payment of another amount or in
    // another currency never marks it paid (someone has to look at it)
    const expected = toCents(order.finalAmountPaid ?? order.total);
    if (
      Number(transaction.amount_cents) !== expected ||
      String(transaction.currency).toUpperCase() !== 'EGP'
    ) {
      this.logger.error(
        `Transaction ${transaction.id} paid ${transaction.amount_cents} ${transaction.currency} but order ${order.id} waits for ${expected} EGP piastres: it was NOT marked paid`,
      );
      return;
    }

    await this.markPaid(order, String(transaction.id));
  }

  private toItems(items: Prisma.JsonValue): StoredItem[] {
    return Array.isArray(items) ? (items as unknown as StoredItem[]) : [];
  }

  private async markPaid(order: Order, transactionId: string) {
    let paidOrder: Order | null;
    try {
      // Marking the order as paid, taking the stock and the wallet money succeed or fail together
      paidOrder = await this.prisma.$transaction(async (tx) => {
        // Only the FIRST delivery of this notification flips isPaid. Paymob can send it again:
        // the repeats find count = 0 and do nothing, so stock is never taken twice
        const { count } = await tx.order.updateMany({
          where: { id: order.id, isPaid: false },
          data: { isPaid: true, paymentIntentId: transactionId },
        });
        if (count === 0) return null;

        const paid = await tx.order.findUniqueOrThrow({
          where: { id: order.id },
        });

        // The stock first, the wallet after: the same lock order everywhere
        await takeStock(tx, this.toItems(paid.items));

        // The wallet pays its part now, with the stock: an abandoned checkout never holds money
        if (paid.walletAmountUsed > 0) {
          await debitWallet(tx, {
            userId: paid.userId,
            cents: toCents(paid.walletAmountUsed),
            type: 'ORDER_PAYMENT',
            reference: `order:${paid.id}`,
            orderId: paid.id,
          });
        }
        return paid;
      });
    } catch (error) {
      // The transaction was rolled back, so the order is still unpaid in the database.
      // The customer HAS paid: cancel the order and give the money back
      if (error instanceof InsufficientStockError) {
        await this.cancellation.cancelOutOfStock(order.id, transactionId);
        return;
      }
      if (error instanceof InsufficientWalletError) {
        await this.cancellation.cancelOutOfStock(
          order.id,
          transactionId,
          WALLET_SHORT_NOTE,
        );
        return;
      }
      // Anything else: Paymob tries the notification again
      throw error;
    }

    if (!paidOrder) {
      this.logger.log(`Order ${order.id} was already processed`);
      return;
    }

    // One event per PRODUCT: two sizes of the same shirt must not alert the admin twice
    const productIds = [
      ...new Set(this.toItems(paidOrder.items).map((item) => item.product)),
    ];
    await this.inngest.sendSafely([
      { name: 'order/placed', data: { orderId: order.id } },
      ...productIds.map((productId) => ({
        name: 'inventory/stock.updated',
        data: { productId },
      })),
    ]);
  }
}
