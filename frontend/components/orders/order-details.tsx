"use client";

import Image from "next/image";
import Link from "@/components/i18n/link";
import { MapPinIcon } from "lucide-react";
import { useFormat, useLang, useT } from "@/components/i18n/i18n-provider";
import { localized, optionLabel } from "@/lib/i18n/content";
import { awaitingPayment, cashToCollect, paymentKey } from "@/lib/orders";
import type { Order } from "@/types";

export function DeliveryAddressCard({ address }: { address: Order["shippingAddress"] }) {
  const t = useT();

  return (
    <section className="card p-5">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <MapPinIcon className="size-4 text-primary-700" />
        {t("orders.deliveryAddress")}
      </h2>
      <p className="text-sm leading-relaxed text-ink-soft">
        <span className="font-medium text-ink">{address.label}</span>
        <br />
        {address.address}
        <br />
        {address.city}, {address.state} {address.zip}
      </p>
    </section>
  );
}

export function OrderItemsCard({ order }: { order: Order }) {
  const t = useT();
  const lang = useLang();
  const format = useFormat();
  const fee = order.deliveryFee ?? 0;
  const wallet = order.walletAmountUsed ?? 0;

  return (
    <section className="card p-5">
      <h2 className="mb-3 text-sm font-semibold">
        {t("orders.items", { count: format.number(order.items.length) })}
      </h2>

      <ul className="space-y-3">
        {order.items.map((item, index) => {
          const name = localized(lang, item.name, item.nameAr);

          return (
            <li key={`${item.product}-${index}`} className="flex items-center gap-3">
              <Image
                src={item.image}
                alt={name}
                width={40}
                height={40}
                className="size-10 shrink-0 rounded-control bg-canvas object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{name}</p>
                {item.variantLabel && (
                  <p className="text-xs text-ink-soft">{optionLabel(item.variantLabel, lang)}</p>
                )}
                <p className="text-xs text-ink-muted">
                  <bdi>
                    {format.number(item.quantity)} × {format.price(item.price)}
                  </bdi>
                </p>
                {order.status === "Delivered" && (
                  <Link
                    href={`/products/${item.product}#reviews`}
                    className="text-xs font-medium text-primary-700 hover:underline"
                  >
                    {t("orders.rate")}
                  </Link>
                )}
              </div>
              <span className="text-sm font-semibold">
                <bdi>{format.price(item.price * item.quantity)}</bdi>
              </span>
            </li>
          );
        })}
      </ul>

      <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-soft">{t("orders.subtotal")}</dt>
          <dd><bdi>{format.price(order.subtotal)}</bdi></dd>
        </div>
        {(order.discount ?? 0) > 0 && (
          <div className="flex justify-between">
            <dt className="text-ink-soft">
              {order.couponCode
                ? t("orders.discountCode", { code: order.couponCode })
                : t("orders.discount")}
            </dt>
            <dd className="text-success"><bdi>-{format.price(order.discount)}</bdi></dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-ink-soft">{t("orders.delivery")}</dt>
          <dd>
            {fee === 0 ? (
              <span className="text-success">{t("orders.free")}</span>
            ) : (
              <bdi>{format.price(fee)}</bdi>
            )}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-soft">{t("orders.tax")}</dt>
          <dd><bdi>{format.price(order.tax)}</bdi></dd>
        </div>
        <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
          <dt>{t("orders.total")}</dt>
          <dd><bdi>{format.price(order.total)}</bdi></dd>
        </div>
        {wallet > 0 && (
          <div className="flex justify-between">
            <dt className="text-ink-soft">{t("orders.paidFromWallet")}</dt>
            <dd className="text-success"><bdi>-{format.price(wallet)}</bdi></dd>
          </div>
        )}
        {wallet > 0 && cashToCollect(order) > 0 && (
          <div className="flex justify-between">
            <dt className="text-ink-soft">{t("orders.toPayCourier")}</dt>
            <dd className="font-medium"><bdi>{format.price(cashToCollect(order))}</bdi></dd>
          </div>
        )}
        <div className="flex items-center justify-between pt-1">
          <dt className="text-ink-soft">{t("orders.payment")}</dt>
          <dd className="flex items-center gap-2">
            {t(paymentKey(order.paymentMethod))}
            {(order.paymentMethod === "card" || order.paymentMethod === "wallet") && (
              <span className={`badge ${awaitingPayment(order) ? "badge-warning" : "badge-success"}`}>
                {awaitingPayment(order) ? t("orders.awaitingPayment") : t("orders.paid")}
              </span>
            )}
          </dd>
        </div>
      </dl>
    </section>
  );
}