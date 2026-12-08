"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/i18n/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeftIcon, Loader2Icon, PackageIcon, PhoneIcon, TriangleAlertIcon } from "lucide-react";
import toast from "react-hot-toast";
import { useFormat, useT } from "@/components/i18n/i18n-provider";
import { useLocalizedRouter } from "@/components/i18n/use-localized-router";
import LiveMap from "@/components/orders/live-map";
import { DeliveryAddressCard, OrderItemsCard } from "@/components/orders/order-details";
import OrderOtpCard from "@/components/orders/order-otp-card";
import OrderStatusBadge from "@/components/orders/order-status-badge";
import OrderTimeline from "@/components/orders/order-timeline";
import EmptyState from "@/components/ui/empty-state";
import PageLoader from "@/components/ui/page-loader";
import { useCart } from "@/context/cart-context";
import { getErrorStatus } from "@/lib/api";
import { awaitingPayment, canCustomerCancel, isActiveOrder, orderNumberInText, toMapPoint, VEHICLE_KEYS } from "@/lib/orders";
import { orderDetailOptions } from "@/lib/queries/orders";
import CancelOrderDialog from "@/components/orders/cancel-order-dialog";
import ReorderButton from "@/components/orders/reorder-button";
import EtaCard from "@/components/orders/eta-card";
import ReturnsSection from "@/components/orders/returns-section";
const POLL_LIVE_MS = 10_000; // an order that is on its way: refresh the status and the location
const POLL_PAYMENT_MS = 2_000; // waiting for the payment confirmation
const PAYMENT_WAIT_MS = 60_000; // stop waiting after a minute



export default function OrderTrackingView({ id }: { id: string }) {
  const t = useT();
  const format = useFormat();
  // The localized router keeps the "/ar" prefix when the payment parameter is removed from the address
  const router = useLocalizedRouter();
  const { removeOrderedItems } = useCart();
  const [waitedTooLong, setWaitedTooLong] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const handledPaymentReturn = useRef(false);
  const {
    data: order,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    ...orderDetailOptions(id),
    // One request gives the status, the location and the courier: poll it while the order
    // is still moving. A finished order (or an unreachable payment) stops the polling.
    refetchInterval: (query) => {
      const current = query.state.data;
      if (!current) return false;
      if (awaitingPayment(current)) return waitedTooLong ? false : POLL_PAYMENT_MS;
      return isActiveOrder(current) ? POLL_LIVE_MS : false;
    },
  });

  // Coming back from the payment page (?clearCart=true): the products of THIS order leave the cart.
  // The payment page sends the customer back whether the payment worked, failed or was cancelled,
  // so the address proves nothing: the cart is emptied only when the ORDER is really paid (the page
  // keeps asking while it waits for the confirmation). A payment that did not happen leaves the cart as it was.
  // The order has to be loaded first: its items say what to remove. The ref makes it happen
  // once, even while the page keeps refreshing the order
  const orderedItems = order?.items;
  useEffect(() => {
    if (!order || !orderedItems || handledPaymentReturn.current) return;
    if (new URLSearchParams(window.location.search).get("clearCart") !== "true") return;
    if (awaitingPayment(order)) return;

    handledPaymentReturn.current = true;
    removeOrderedItems(
      orderedItems.map((item) => ({
        product: item.product,
        variant: item.variant ?? null,
        quantity: item.quantity,
      })),
    );
    router.replace(`/orders/${id}`); // remove the parameter: a refresh must not do it again
  }, [id, order, orderedItems, removeOrderedItems, router]);

  // Give up polling for the payment after a minute
  useEffect(() => {
    const timer = window.setTimeout(() => setWaitedTooLong(true), PAYMENT_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Tell the customer the moment the payment is confirmed
  const wasAwaitingPayment = useRef(false);
  useEffect(() => {
    if (!order) return;
    const waiting = awaitingPayment(order);
    if (wasAwaitingPayment.current && !waiting) toast.success(t("orders.paymentConfirmed"));
    wasAwaitingPayment.current = waiting;
  }, [order, t]);

  if (isPending) return <PageLoader />;

  if (isError || !order) {
    const notFound = getErrorStatus(error) === 404;

    return (
      <div className="container-page max-w-2xl py-16">
        <EmptyState
          icon={notFound ? PackageIcon : TriangleAlertIcon}
          title={notFound ? t("orders.notFoundTitle") : t("orders.couldntLoad")}
          description={notFound ? t("orders.notFoundText") : undefined}
          action={
            notFound ? (
              <Link href="/orders" className="btn btn-primary">
                {t("orders.goToOrders")}
              </Link>
            ) : (
              <button onClick={() => refetch()} className="btn btn-secondary">
                {t("error.retry")}
              </button>
            )
          }
        />
      </div>
    );
  }

  const waitingForPayment = awaitingPayment(order);
  const active = isActiveOrder(order);
  const destination = toMapPoint(order.shippingAddress);
  const livePoint = toMapPoint(order.liveLocation);
  const courier = livePoint && { ...livePoint, updatedAt: order.liveLocation?.updatedAt };
  const partner = order.deliveryPartner;
  const vehicleKey = partner
    ? VEHICLE_KEYS[(partner.vehicleType ?? "") as keyof typeof VEHICLE_KEYS]
    : undefined;

  return (
    <div className="container-page py-6">
      <Link
        href="/orders"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeftIcon className="size-4 rtl:rotate-180" /> {t("nav.myOrders")}
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {t("orders.order", { number: orderNumberInText(order.id) })}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {t("orders.placedOn", { date: format.date(order.createdAt) })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} className="text-sm" />
      </div>

      {waitingForPayment && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-card border border-primary-100 bg-primary-50 p-4 text-sm text-primary-800"
        >
          {!waitedTooLong && <Loader2Icon className="mt-0.5 size-4 shrink-0 animate-spin" />}
          <div className="flex-1">
            <p className="font-semibold">
              {waitedTooLong ? t("orders.notConfirmedTitle") : t("orders.confirmingTitle")}
            </p>
            <p className="mt-0.5 text-primary-800/80">
              {waitedTooLong ? t("orders.notConfirmedText") : t("orders.confirmingText")}
            </p>
            {waitedTooLong && (
              <button onClick={() => refetch()} className="btn btn-secondary btn-sm mt-3">
                {t("orders.checkAgain")}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <OrderOtpCard order={order} />

          {order.status === "Out for Delivery" && <EtaCard eta={order.eta ?? null} />}

          {active && !waitingForPayment && <LiveMap destination={destination} courier={courier} />}

          <OrderTimeline order={order} />

          {partner && active && (
            <section className="card flex items-center justify-between gap-3 p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-primary-700 font-semibold text-white">
                  {partner.name.charAt(0).toUpperCase()}
                </span>
                <div>
                  <p className="text-sm font-semibold">{partner.name}</p>
                  <p className="text-xs text-ink-muted">
                    {t("orders.courierLine", {
                      vehicle: vehicleKey ? t(vehicleKey) : t("orders.courier"),
                    })}
                  </p>
                </div>
              </div>
              <a
                href={`tel:${partner.phone}`}
                className="btn btn-secondary p-2.5"
                aria-label={t("orders.call", { name: partner.name })}
              >
                <PhoneIcon className="size-4" />
              </a>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <DeliveryAddressCard address={order.shippingAddress} />
          <OrderItemsCard order={order} />
          {canCustomerCancel(order) && (
            <section className="card p-5">
              <h2 className="text-sm font-semibold">{t("orders.cancelTitle")}</h2>
              <p className="mt-1 text-xs text-ink-muted">
                {order.paymentMethod === "card" || order.paymentMethod === "wallet"
                  ? t("orders.cancelHintRefund")
                  : t("orders.cancelHint")}
              </p>
              <button
                onClick={() => setCancelling(true)}
                className="btn btn-secondary btn-sm mt-3 w-full hover:text-danger"
              >
                {t("orders.cancelOrder")}
              </button>
            </section>
          )}

          {!active && order.items.length > 0 && (
            <section className="card p-5">
              <h2 className="text-sm font-semibold">{t("orders.againTitle")}</h2>
              <p className="mt-1 text-xs text-ink-muted">{t("orders.againText")}</p>
              <ReorderButton order={order} className="btn-sm mt-3 w-full" />
            </section>
          )}

          {order.status === "Delivered" && <ReturnsSection order={order} />}
        </div>
      </div>
      {cancelling && <CancelOrderDialog order={order} onClose={() => setCancelling(false)} />}
    </div>
  );
}