import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { randomUUID } from 'crypto';
import { PaymobService } from '../paymob/paymob.service.js';
import { InngestService } from '../inngest/inngest.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';
import { FINISHED_STATUSES } from '../common/constants/order-status.constants.js';
import { CancelOrderDto } from './dto/cancel-order.dto.js';
import { OrderCancellationService } from './order-cancellation.service.js';
import {
  CUSTOMER_CANCELLABLE_STATUSES,
  omitPrivateOrderFields,
  PRIVATE_ORDER_FIELDS,
} from './order-rules.js';
import type { Order } from '../generated/prisma/client.js';
import { InsufficientStockError, takeStock } from './stock.util.js';
import { pageArgs, pageInfo } from '../common/utils/pagination.util.js';
import {
  ADMIN_ORDER_TABS,
  ADMIN_TAB_FILTERS,
  type AdminOrderTab,
} from './admin-order-tabs.js';
import { GetAllOrdersQueryDto } from './dto/get-all-orders-query.dto.js';
import { GetOrdersQueryDto } from './dto/get-orders-query.dto.js';
import { calculateTotals } from './order-pricing.js';
import { CouponsService } from '../coupons/coupons.service.js';
import { estimateDeliveryEta } from './delivery-eta.js';
import { variantLabel } from '../products/variant-rules.js';
import {
  debitWallet,
  InsufficientWalletError,
} from '../wallet/wallet.ledger.js';
import {
  isBelowCardMinimum,
  MIN_CARD_PAYMENT,
  splitPayment,
  toCents,
} from '../wallet/wallet-rules.js';
import { loadStoreSettings } from '../settings/load-store-settings.js';

// Card orders stay hidden until the payment is confirmed
export const HIDE_UNPAID_CARD_ORDERS: Prisma.OrderWhereInput = {
  NOT: [{ paymentMethod: 'card', isPaid: false }],
};

// "all" (or nothing) = no filter, "active" = not finished,
// "delivered" and "cancelled" = that status, anything else = that exact status
function statusFilter(status?: string): Prisma.OrderWhereInput {
  if (!status || status === 'all') return {};
  if (status === 'active') return { status: { notIn: FINISHED_STATUSES } };
  if (status === 'delivered') return { status: 'Delivered' };
  if (status === 'cancelled') return { status: 'Cancelled' };
  return { status };
}

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private prisma: PrismaService,
    private paymob: PaymobService,
    private inngest: InngestService,
    private cancellation: OrderCancellationService,
    private coupons: CouponsService,
  ) {}

  // Background events must never make an already-created order fail
  private async emitEvents(events: Parameters<InngestService['send']>[0]) {
    try {
      await this.inngest.send(events);
    } catch (error) {
      this.logger.error('Failed to send Inngest events', error as Error);
    }
  }

  // POST /api/orders
  async createOrder(userId: string, dto: CreateOrderDto, origin?: string) {
    const { items, shippingAddress } = dto;

    // The courier calls the customer: no phone number, no order
    const customer = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        email: true,
        phone: true,
        walletBalanceCents: true,
      },
    });
    if (!customer?.phone) {
      throw new BadRequestException(
        'Add a phone number so the courier can reach you',
      );
    }

    // Prices always come from the database, never from the client
    const products = await this.prisma.product.findMany({
      where: { id: { in: items.map((item) => item.product) } },
      include: { variants: true },
    });
    const productMap = new Map(
      products.map((product) => [product.id, product]),
    );

    // A first check, only to give a clear message. takeStock below is the real protection
    const lines = items.map((item) => {
      const product = productMap.get(item.product);
      if (!product) {
        throw new NotFoundException(
          'A product in your cart is no longer available',
        );
      }

      // A product with sizes/colours is bought by choosing one; a product without them cannot
      let variant: (typeof product.variants)[number] | null = null;
      if (product.variants.length > 0) {
        if (!item.variant) {
          throw new BadRequestException(
            `Choose the options of "${product.name}"`,
          );
        }
        variant =
          product.variants.find((candidate) => candidate.id === item.variant) ??
          null;
      }
      if (product.variants.length > 0 ? !variant : Boolean(item.variant)) {
        throw new ConflictException(
          `The options of "${product.name}" changed. Please add it to your cart again`,
        );
      }

      // The name the customer sees in the messages: "Shirt (M / Black)"
      const name = variant
        ? `${product.name} (${variantLabel(variant)})`
        : product.name;
      const available = variant ? variant.stock : (product.stock ?? 0);
      if (available < item.quantity) {
        throw new ConflictException(
          available > 0
            ? `Only ${available} left of "${name}"`
            : `"${name}" is out of stock`,
        );
      }
      return { item, product, variant, name };
    });

    const orderItems = lines.map(({ item, product, variant }) => ({
      product: product.id,
      // Only an order with options remembers them: an old order, or a product without options, has none
      ...(variant
        ? { variant: variant.id, variantLabel: variantLabel(variant) }
        : {}),
      name: product.name,
      // The Arabic name, kept with the order like the English one: the Arabic site shows it.
      // A product without one adds nothing, and an old order has none
      ...(product.nameAr ? { nameAr: product.nameAr } : {}),
      image: variant?.image || product.image,
      price: product.price,
      quantity: item.quantity,
    }));

    const itemsTotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    // The discount is worked out HERE, from the database: a discount sent by the client is
    // never trusted. An invalid code stops the order before anything is saved
    const coupon = dto.couponCode?.trim()
      ? await this.coupons.resolve(userId, dto.couponCode, itemsTotal)
      : null;

    // The delivery fee, the free-delivery amount and the tax are the settings of the store (the
    // database), read now: an order is priced with the numbers of the moment it is placed
    const rates = await loadStoreSettings(this.prisma);

    // The prices, the fees and the rounding live in order-pricing.ts (and are tested there)
    const { subtotal, discount, deliveryFee, tax, total } = calculateTotals(
      rates,
      itemsTotal,
      coupon?.discount ?? 0,
    );

    // How the order is paid. The wallet is used only when the customer asks for it, and the SERVER
    // works out how much it pays: the client never sends an amount
    const walletBalance = customer.walletBalanceCents ?? 0;
    const useWallet = dto.useWallet === true;
    if (useWallet && walletBalance <= 0) {
      throw new BadRequestException('Your wallet is empty');
    }
    const split = splitPayment(total, walletBalance, useWallet);

    // When the wallet pays everything the order is a "wallet" order, whatever the client sent.
    // "wallet" is never a way to pay the REST of an order
    let paymentMethod = dto.paymentMethod;
    if (split.coversAll) {
      paymentMethod = 'wallet';
    } else if (paymentMethod === 'wallet') {
      throw new BadRequestException(
        'Your wallet does not cover this order: choose how to pay the rest',
      );
    }

    const isCard = paymentMethod === 'card';
    const isWalletOnly = paymentMethod === 'wallet';

    if (isCard && isBelowCardMinimum(split.remaining)) {
      throw new BadRequestException(
        `A card payment cannot be under EGP ${MIN_CARD_PAYMENT.toFixed(2)}. Pay the rest in cash, or do not use the wallet`,
      );
    }

    // A card order starts its payment BEFORE it is saved, and is saved WITH the reference of that
    // payment: a payment that arrives can always find its order. If the payment cannot start,
    // nothing is saved. The id is chosen here because the payment needs it as its reference
    const orderId = randomUUID();
    const checkout = isCard
      ? await this.paymob.createCheckout({
          // Only what the wallet does not pay goes to the card
          amountMinor: toCents(split.remaining),
          reference: orderId,
          description: 'Order payment',
          customer: {
            name: customer.name,
            email: customer.email,
            phone: customer.phone,
          },
          address: {
            street: shippingAddress.address,
            city: shippingAddress.city,
            state: shippingAddress.state,
          },
          redirectionUrl: `${origin}/orders/${orderId}?clearCart=true`,
        })
      : null;

    let order: Order;
    try {
      // The order, its stock and its wallet money are saved together: all of them happen, or none
      order = await this.prisma.$transaction(async (tx) => {
        const created = await tx.order.create({
          data: {
            ...(checkout
              ? { id: orderId, paymentRef: checkout.paymobOrderId }
              : {}),
            userId,
            items: orderItems,
            shippingAddress: { ...shippingAddress },
            paymentMethod,
            subtotal,
            discount,
            couponId: coupon?.couponId ?? null,
            couponCode: coupon?.code ?? null,
            deliveryFee,
            tax,
            total,
            walletAmountUsed: split.walletAmount,
            finalAmountPaid: split.remaining,
            // An order the wallet pays in full is paid the moment it is placed
            isPaid: isWalletOnly,
            statusHistory: [
              {
                status: 'Placed',
                note: 'Order placed successfully',
                timestamp: new Date().toISOString(),
              },
            ],
          },
        });

        // Cash and wallet orders become real now: they take their stock, then their wallet money
        // (the stock first: the same lock order everywhere). A card order takes both when Paymob
        // confirms the payment, so a checkout that is abandoned never holds anything
        if (!isCard) {
          await takeStock(tx, orderItems);
          if (split.walletAmount > 0) {
            await debitWallet(tx, {
              userId,
              cents: toCents(split.walletAmount),
              type: 'ORDER_PAYMENT',
              reference: `order:${created.id}`,
              orderId: created.id,
            });
          }
        }

        return created;
      });
    } catch (error) {
      if (error instanceof InsufficientStockError) {
        const sold = lines.find(
          (line) =>
            line.product.id === error.productId &&
            (line.variant?.id ?? null) === error.variantId,
        );
        throw new ConflictException(
          `"${sold?.name ?? 'A product in your cart'}" was just sold out`,
        );
      }
      if (error instanceof InsufficientWalletError) {
        throw new ConflictException(
          'Your wallet balance changed. Please check it and try again',
        );
      }
      throw error;
    }

    // A card order goes to the page of the payment. It takes its stock and its wallet money when the
    // payment arrives (the webhook), so a checkout that is abandoned never holds anything
    if (checkout) {
      return { url: checkout.url };
    }
    await this.emitEvents([
      ...[...new Set(orderItems.map((item) => item.product))].map(
        (productId) => ({
          name: 'inventory/stock.updated',
          data: { productId },
        }),
      ),
      { name: 'order/placed', data: { orderId: order.id } },
    ]);

    return { order: omitPrivateOrderFields(order) };
  }

  // GET /api/orders
  async getUserOrders(userId: string, query: GetOrdersQueryDto) {
    const { limit, page = 1 } = query;

    // The customer's visible orders. The tab counts are always taken from this
    const base: Prisma.OrderWhereInput = {
      AND: [{ userId }, HIDE_UNPAID_CARD_ORDERS],
    };
    const where: Prisma.OrderWhereInput = {
      AND: [base, statusFilter(query.status)],
    };

    // The page, its total and the tab counts are read at the same time
    const [orders, total, grouped] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: { deliveryPartner: { select: { name: true, phone: true } } },
        omit: PRIVATE_ORDER_FIELDS,
        // The id breaks ties, so an order never shows on two pages (or on none)
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        ...pageArgs(limit, page),
      }),
      this.prisma.order.count({ where }),
      this.prisma.order.groupBy({
        by: ['status'],
        where: base,
        _count: { _all: true },
      }),
    ]);

    const counts = { all: 0, active: 0, delivered: 0, cancelled: 0 };
    for (const group of grouped) {
      const amount = group._count._all;
      counts.all += amount;
      if (group.status === 'Delivered') counts.delivered += amount;
      else if (group.status === 'Cancelled') counts.cancelled += amount;
      else counts.active += amount;
    }

    return { orders, ...pageInfo(total, page, limit), counts };
  }

  // GET /api/orders/all (admin)
  async getAllOrders(query: GetAllOrdersQueryDto) {
    const { limit, page = 1, tab = 'all' } = query;

    // "#A1B2C3D4" and "a1b2c3d4" find the same order
    const term = query.search?.trim().replace(/^#/, '');
    const searchFilter: Prisma.OrderWhereInput = term
      ? {
          OR: [
            { id: { contains: term, mode: 'insensitive' } },
            { user: { name: { contains: term, mode: 'insensitive' } } },
            { user: { email: { contains: term, mode: 'insensitive' } } },
          ],
        }
      : {};

    const where: Prisma.OrderWhereInput = {
      AND: [HIDE_UNPAID_CARD_ORDERS, ADMIN_TAB_FILTERS[tab], searchFilter],
    };

    const [orders, total, counts] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          user: { select: { name: true, email: true } },
          deliveryPartner: { select: { name: true, phone: true, email: true } },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        ...pageArgs(limit, page),
      }),
      this.prisma.order.count({ where }),
      this.countAdminTabs(),
    ]);

    return { orders, ...pageInfo(total, page, limit), counts };
  }

  // One count per tab. They ignore the search text, so the numbers on the tabs stay steady
  private async countAdminTabs(): Promise<Record<AdminOrderTab, number>> {
    const entries = await Promise.all(
      ADMIN_ORDER_TABS.map(
        async (key) =>
          [
            key,
            await this.prisma.order.count({
              where: { AND: [HIDE_UNPAID_CARD_ORDERS, ADMIN_TAB_FILTERS[key]] },
            }),
          ] as const,
      ),
    );

    return Object.fromEntries(entries) as Record<AdminOrderTab, number>;
  }

  // GET /api/orders/:id
  async getOrder(userId: string, id: string) {
    // Filtering by userId makes other users' orders look like "not found"
    const order = await this.prisma.order.findFirst({
      where: { id, userId },
      include: {
        deliveryPartner: {
          select: { name: true, phone: true, avatar: true, vehicleType: true },
        },
      },
      omit: PRIVATE_ORDER_FIELDS,
    });
    if (!order) throw new NotFoundException('Order not found');

    // The arrival time exists only while the order is on its way: before that the courier
    // may still be far from the customer for reasons that have nothing to do with the delivery
    const eta =
      order.status === 'Out for Delivery'
        ? estimateDeliveryEta({
            liveLocation: order.liveLocation,
            destination: order.shippingAddress,
            vehicleType: order.deliveryPartner?.vehicleType,
            now: new Date(),
          })
        : null;

    return { order: { ...order, eta } };
  }

  // PUT /api/orders/:id/status (admin)
  async updateOrderStatus(id: string, dto: UpdateOrderStatusDto) {
    // Cancelling is more than a status: the items return to stock and a card payment is refunded
    if (dto.status === 'Cancelled') {
      const { order } = await this.cancellation.cancel(id, {
        by: 'admin',
        reason: dto.note,
      });
      return { order };
    }

    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');

    // A delivered or cancelled order cannot be brought back to life
    if (FINISHED_STATUSES.includes(order.status)) {
      throw new BadRequestException('This order is already finished');
    }

    const history: Prisma.InputJsonValue[] = Array.isArray(order.statusHistory)
      ? (order.statusHistory as Prisma.InputJsonValue[])
      : [];

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: {
        status: dto.status,
        // An admin can also mark an order Delivered: it counts like a delivery by the courier
        ...(dto.status === 'Delivered' ? { deliveredAt: new Date() } : {}),
        statusHistory: [
          ...history,
          {
            status: dto.status,
            note: dto.note || `Order ${dto.status.toLowerCase()}`,
            timestamp: new Date().toISOString(),
          },
        ],
      },
    });

    return { order: updatedOrder };
  }

  // POST /api/orders/:id/cancel
  async cancelMyOrder(userId: string, id: string, dto: CancelOrderDto) {
    const { order, outcome } = await this.cancellation.cancel(id, {
      by: 'customer',
      userId,
      allowedStatuses: CUSTOMER_CANCELLABLE_STATUSES,
      reason: dto.reason,
    });

    return { order: omitPrivateOrderFields(order), refund: outcome };
  }

  // PUT /api/orders/:id/location
  async getOrderLocation(userId: string, id: string) {
    const order = await this.prisma.order.findFirst({
      where: { id, userId },
      select: { liveLocation: true, status: true },
    });
    if (!order) throw new NotFoundException('Order not found');

    return { liveLocation: order.liveLocation, status: order.status };
  }
}
