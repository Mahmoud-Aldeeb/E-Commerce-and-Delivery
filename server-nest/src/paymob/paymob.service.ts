import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  buildIntentionBody,
  interpretRefund,
  type Checkout,
  type CheckoutRequest,
  type PaymobRefundResult,
} from './paymob-rules.js';

const BASE_URL = 'https://accept.paymob.com'; // Egypt
const TIMEOUT_MS = 15_000;
const START_FAILED = 'The payment could not be started. Please try again';

@Injectable()
export class PaymobService {
  private readonly logger = new Logger(PaymobService.name);

  constructor(private config: ConfigService) {}

  private async post(
    path: string,
    body: unknown,
  ): Promise<{ status: number; data: unknown }> {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Token ${this.config.getOrThrow<string>('PAYMOB_SECRET_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      // A slow Paymob must never hang a request of ours
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const text = await response.text();
    let data: unknown = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    return { status: response.status, data };
  }

  // Starts the payment of a card order: gives the page where the customer pays (card or mobile
  // wallet) and the id of the payment. Paymob calls us back at API_PUBLIC_URL/api/paymob
  async createCheckout(request: CheckoutRequest): Promise<Checkout> {
    const integrations = [
      'PAYMOB_CARD_INTEGRATION_ID',
      'PAYMOB_WALLET_INTEGRATION_ID',
    ].map((name) => Number(this.config.getOrThrow<string>(name)));
    const notificationUrl = `${this.config
      .getOrThrow<string>('API_PUBLIC_URL')
      .replace(/\/+$/, '')}/api/paymob`;
    const publicKey = this.config.getOrThrow<string>('PAYMOB_PUBLIC_KEY');

    let result: { status: number; data: unknown };
    try {
      result = await this.post(
        '/v1/intention/',
        buildIntentionBody(request, integrations, notificationUrl),
      );
    } catch (error) {
      this.logger.error(
        `Paymob did not answer when the payment of order ${request.reference} started: ${(error as Error).message}`,
      );
      throw new BadGatewayException(START_FAILED);
    }

    const body = (
      typeof result.data === 'object' && result.data !== null ? result.data : {}
    ) as Record<string, unknown>;
    const clientSecret = body.client_secret;
    const paymobOrderId = body.intention_order_id;

    if (
      result.status < 200 ||
      result.status >= 300 ||
      typeof clientSecret !== 'string' ||
      paymobOrderId === undefined ||
      paymobOrderId === null
    ) {
      // The answer holds the reason (or the names of what it sent instead): never the secret key
      this.logger.error(
        `Paymob refused the payment of order ${request.reference} (HTTP ${result.status}): ${
          result.status >= 200 && result.status < 300
            ? `fields: ${Object.keys(body).join(', ')}`
            : JSON.stringify(result.data)?.slice(0, 500)
        }`,
      );
      throw new BadGatewayException(START_FAILED);
    }

    return {
      url: `${BASE_URL}/unifiedcheckout/?publicKey=${encodeURIComponent(publicKey)}&clientSecret=${encodeURIComponent(clientSecret)}`,
      paymobOrderId: String(paymobOrderId),
    };
  }

  // Refunds `amountMinor` piastres of a payment. It NEVER throws: a failed refund must not undo what
  // already happened (a cancellation, a completed return). The answer says what to record
  async refund(request: {
    transactionId: string;
    amountMinor: number;
  }): Promise<PaymobRefundResult> {
    const id = Number(request.transactionId);
    if (!Number.isInteger(id)) {
      this.logger.error(
        `Payment "${request.transactionId}" is not a Paymob payment: refund it by hand`,
      );
      return { outcome: 'failed', refundId: null };
    }

    try {
      const { status, data } = await this.post(
        '/api/acceptance/void_refund/refund',
        { transaction_id: id, amount_cents: request.amountMinor },
      );
      const result = interpretRefund(status, data);
      if (result.outcome !== 'refunded') {
        this.logger.warn(
          `The refund of payment ${id} is "${result.outcome}" (HTTP ${status}): ${JSON.stringify(data)?.slice(0, 300)}`,
        );
      }
      return result;
    } catch (error) {
      // No answer: the refund MAY have gone through. It is "pending" and nobody retries it by himself
      this.logger.error(
        `No answer when refunding payment ${id}: ${(error as Error).message}. Check Paymob before trying again`,
      );
      return { outcome: 'pending', refundId: null };
    }
  }
}
