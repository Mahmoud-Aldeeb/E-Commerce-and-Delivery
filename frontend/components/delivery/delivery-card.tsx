"use client";

import {
  KeyRoundIcon,
  MapPinIcon,
  NavigationIcon,
  PhoneIcon,
  TruckIcon,
  XCircleIcon,
} from "lucide-react";
import { useFormat, useT } from "@/components/i18n/i18n-provider";
import OrderStatusBadge from "@/components/orders/order-status-badge";
import { formatAddress } from "@/lib/format";
import { cashToCollect, itemCount, orderNumber, toMapPoint } from "@/lib/orders";
import type { DeliveryTab } from "@/lib/queries/delivery";
import type { Order } from "@/types";

interface DeliveryCardProps {
  order: Order;
  tab: DeliveryTab;
  /** True while this order's status is being saved */
  busy: boolean;
  onAdvance: (order: Order) => void;
  onDeliver: (order: Order) => void;
  onCancel: (order: Order) => void;
}

export default function DeliveryCard({
  order,
  tab,
  busy,
  onAdvance,
  onDeliver,
  onCancel,
}: DeliveryCardProps) {
  const t = useT();
  const format = useFormat();
  const customer = order.user;
  // The next step a courier can take, by the current status
  const advanceKey =
    order.status === "Assigned"
      ? "delivery.markPacked"
      : order.status === "Packed"
        ? "delivery.startDelivery"
        : null;
  const customerName = customer?.name ?? t("delivery.customer");
  // What he takes from the hand of the customer: the wallet part is not cash
  const cash = cashToCollect(order);
  const walletPaid = order.walletAmountUsed ?? 0;
  const isCash = order.paymentMethod !== "card" && order.paymentMethod !== "wallet";

  // Exact coordinates when the order has them, the written address otherwise
  const point = toMapPoint(order.shippingAddress);
  const destination = point
    ? `${point.lat},${point.lng}`
    : encodeURIComponent(formatAddress(order.shippingAddress));
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;

  return (
    <article className="card overflow-hidden">
      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <span dir="ltr" className="font-mono text-sm font-semibold">{orderNumber(order.id)}</span>
          <OrderStatusBadge status={order.status} />
        </div>
        <span className="text-sm font-semibold">
          <bdi>{format.price(order.total)}</bdi>
        </span>
      </header>

      <div className="space-y-4 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-800">
              {customerName.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{customerName}</p>
              {customer?.phone && (
                <p dir="ltr" className="text-start text-xs text-ink-muted">{customer.phone}</p>
              )}
            </div>
          </div>
          {customer?.phone && (
            <a
              href={`tel:${customer.phone}`}
              className="btn btn-secondary p-2.5"
              aria-label={t("orders.call", { name: customerName })}
            >
              <PhoneIcon className="size-4" />
            </a>
          )}
        </div>

        <div className="flex items-start gap-3">
          <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary-700" />
          <p className="flex-1 text-sm text-ink-soft">{formatAddress(order.shippingAddress)}</p>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm shrink-0"
          >
            <NavigationIcon className="size-3.5" /> {t("delivery.navigate")}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          {isCash ? (
            <span className="badge badge-warning">
              {walletPaid > 0
                ? t("delivery.collectWallet", {
                  amount: format.price(cash),
                  wallet: format.price(walletPaid),
                })
                : t("delivery.collect", { amount: format.price(cash) })}
            </span>
          ) : order.paymentMethod === "wallet" ? (
            <span className="badge badge-success">{t("delivery.paidWallet")}</span>
          ) : (
            <span className={`badge ${order.isPaid ? "badge-success" : "badge-warning"}`}>
              {order.isPaid ? t("delivery.paidOnline") : t("delivery.cardPending")}
            </span>
          )}
          <span className="text-ink-muted">{t.plural("orders.itemCount", itemCount(order))}</span>
        </div>
      </div>

      {tab === "active" ? (
        <div className="flex flex-wrap gap-2 border-t border-line px-5 py-3">
          {advanceKey && (
            <button onClick={() => onAdvance(order)} disabled={busy} className="btn btn-primary">
              <TruckIcon className="size-4" />
              {busy ? t("addresses.saving") : t(advanceKey)}
            </button>
          )}
          {order.status === "Out for Delivery" && (
            <button onClick={() => onDeliver(order)} className="btn btn-primary">
              <KeyRoundIcon className="size-4" /> {t("delivery.enterCode")}
            </button>
          )}
          <button onClick={() => onCancel(order)} className="btn btn-ghost ms-auto text-danger hover:text-danger">
            <XCircleIcon className="size-4" /> {t("common.cancel")}
          </button>
        </div>
      ) : (
        <div className="border-t border-line px-5 py-3 text-xs text-ink-muted">
          {format.dateTime(order.updatedAt)}
        </div>
      )}
    </article>
  );
}