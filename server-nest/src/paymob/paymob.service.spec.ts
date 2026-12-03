import { afterEach, describe, expect, it, vi } from 'vitest';
import { BadGatewayException, Logger } from '@nestjs/common';
import { PaymobService } from './paymob.service.js';

const env: Record<string, string> = {
  PAYMOB_SECRET_KEY: 'sk_test',
  PAYMOB_PUBLIC_KEY: 'pk_test',
  PAYMOB_CARD_INTEGRATION_ID: '111',
  PAYMOB_WALLET_INTEGRATION_ID: '222',
  API_PUBLIC_URL: 'https://api.example/',
};
const config = {
  getOrThrow: (name: string) => {
    const value = env[name];
    if (value === undefined) throw new Error(`missing ${name}`);
    return value;
  },
};

const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);

afterEach(() => {
  fetchMock.mockReset();
  vi.restoreAllMocks();
});

const answer = (status: number, body: unknown) => ({
  status,
  text: async () => JSON.stringify(body),
});

function setup() {
  vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  return new PaymobService(config as never);
}

const request = {
  amountMinor: 1859,
  reference: 'o1',
  description: 'Order payment',
  customer: {
    name: 'Mona Ali',
    email: 'mona@example.com',
    phone: '+201012345678',
  },
  address: { street: '12 Nile St', city: 'Cairo', state: 'Cairo' },
  redirectionUrl: 'https://shop.example/orders/o1?clearCart=true',
};

describe('createCheckout', () => {
  it('asks Paymob with the secret key and gives the payment page and the payment id', async () => {
    const service = setup();
    fetchMock.mockResolvedValue(
      answer(201, {
        client_secret: 'secret_1',
        intention_order_id: 555,
        id: 'pi_1',
      }),
    );

    const result = await service.createCheckout(request);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://accept.paymob.com/v1/intention/');
    expect(init.method).toBe('POST');
    expect(init.headers.Authorization).toBe('Token sk_test');
    const body = JSON.parse(init.body);
    expect(body).toMatchObject({
      amount: 1859,
      currency: 'EGP',
      payment_methods: [111, 222],
      special_reference: 'o1',
      // The slash at the end of the public address is dropped
      notification_url: 'https://api.example/api/paymob',
      redirection_url: 'https://shop.example/orders/o1?clearCart=true',
    });
    expect(result).toEqual({
      url: 'https://accept.paymob.com/unifiedcheckout/?publicKey=pk_test&clientSecret=secret_1',
      paymobOrderId: '555',
    });
  });

  it.each([
    ['Paymob refuses', answer(400, { detail: 'bad data' })],
    [
      'the answer has no client secret',
      answer(201, { intention_order_id: 555 }),
    ],
    ['the answer has no payment id', answer(201, { client_secret: 's' })],
  ])('says the payment could not start when %s', async (_name, reply) => {
    const service = setup();
    fetchMock.mockResolvedValue(reply);

    const error = await service
      .createCheckout(request)
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(BadGatewayException);
    expect(error).toHaveProperty(
      'message',
      'The payment could not be started. Please try again',
    );
  });

  it('says the same when Paymob does not answer', async () => {
    const service = setup();
    fetchMock.mockRejectedValue(new Error('timeout'));

    const error = await service
      .createCheckout(request)
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(BadGatewayException);
  });
});

describe('refund', () => {
  it('refunds the amount of the payment and says it is refunded', async () => {
    const service = setup();
    fetchMock.mockResolvedValue(
      answer(200, { success: true, pending: false, id: 9 }),
    );

    const result = await service.refund({
      transactionId: '777',
      amountMinor: 579,
    });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      'https://accept.paymob.com/api/acceptance/void_refund/refund',
    );
    expect(init.headers.Authorization).toBe('Token sk_test');
    expect(JSON.parse(init.body)).toEqual({
      transaction_id: 777,
      amount_cents: 579,
    });
    expect(result).toEqual({ outcome: 'refunded', refundId: '9' });
  });

  it('is "failed" when Paymob refuses clearly: nothing was refunded', async () => {
    const service = setup();
    fetchMock.mockResolvedValue(answer(400, { detail: 'no balance' }));

    expect(
      await service.refund({ transactionId: '777', amountMinor: 579 }),
    ).toEqual({
      outcome: 'failed',
      refundId: null,
    });
  });

  it('is "pending" when Paymob does not answer: it may have gone through', async () => {
    const service = setup();
    fetchMock.mockRejectedValue(new Error('timeout'));

    expect(
      await service.refund({ transactionId: '777', amountMinor: 579 }),
    ).toEqual({
      outcome: 'pending',
      refundId: null,
    });
  });

  it('is "failed", and asks nothing, for a payment that is not a Paymob one', async () => {
    const service = setup();

    expect(
      await service.refund({ transactionId: 'pi_123', amountMinor: 579 }),
    ).toEqual({
      outcome: 'failed',
      refundId: null,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
