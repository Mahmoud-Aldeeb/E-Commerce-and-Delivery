"use client";

import Image from "next/image";
import Link from "@/components/i18n/link";
import { ChevronRightIcon } from "lucide-react";
import { useFormat, useLang, useT } from "@/components/i18n/i18n-provider";
import OrderStatusBadge from "@/components/orders/order-status-badge";
import { localized } from "@/lib/i18n/content";
import { isActiveOrder, itemCount, orderNumberInText, paymentKey } from "@/lib/orders";
import type { Order } from "@/types";

const MAX_THUMBNAILS = 4;

export default function OrderCard({ order }: { order: Order }) {
  const t = useT();
  const lang = useLang();
  const format = useFormat();
  const active = isActiveOrder(order);
  const hiddenItems = order.items.length - MAX_THUMBNAILS;

  return (
    <Link
      href={`/orders/${order.id}`}
      className="card block p-5 transition-shadow hover:shadow-pop"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{t("orders.order", { number: orderNumberInText(order.id) })}</p>
          <p className="mt-0.5 text-sm text-ink-muted">{format.date(order.createdAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-4 flex items-center gap-2">
        {order.items.slice(0, MAX_THUMBNAILS).map((item, index) => (
          <Image
            key={`${item.product}-${index}`}
            src={item.image}
            alt={localized(lang, item.name, item.nameAr)}
            width={56}
            height={56}
            className="size-14 rounded-control border border-line bg-canvas object-cover"
          />
        ))}
        {hiddenItems > 0 && (
          <span className="flex size-14 items-center justify-center rounded-control bg-canvas text-xs font-semibold text-ink-soft">
            <bdi>+{format.number(hiddenItems)}</bdi>
          </span>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm">
        <div className="text-ink-soft">
          {t.plural("orders.itemCount", itemCount(order))} · {t(paymentKey(order.paymentMethod))}
        </div>
        <div className="flex items-center gap-3">
          <span className="font-semibold">
            <bdi>{format.price(order.total)}</bdi>
          </span>
          <span className="flex items-center gap-0.5 font-medium text-primary-700">
            {active ? t("orders.track") : t("orders.details")}
            <ChevronRightIcon className="size-4 rtl:rotate-180" />
          </span>
        </div>
      </div>
    </Link>
  );
}