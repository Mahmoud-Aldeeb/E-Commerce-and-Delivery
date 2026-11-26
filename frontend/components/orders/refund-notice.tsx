"use client";

import { CreditCardIcon } from "lucide-react";
import { useFormat, useT } from "@/components/i18n/i18n-provider";
import type { Order } from "@/types";

// Shown on a cancelled order that was paid (by card, or from the store wallet): says where the money is
export default function RefundNotice({ order }: { order: Order }) {
  const t = useT();
  const format = useFormat();
  const wallet = order.walletAmountUsed ?? 0;
  const cardPaid = order.paymentMethod === "card" && order.isPaid;
  if (!cardPaid && wallet <= 0) return null;

  const cardAmount = format.price(Math.round((order.total - wallet) * 100) / 100);
  const cardText = !cardPaid
    ? null
    : order.refundStatus === "refunded"
      ? t("orders.refundCardDone", { amount: cardAmount })
      : order.refundStatus === "pending"
        ? t("orders.refundCardPending", { amount: cardAmount })
        : t("orders.refundCardReview", { amount: cardAmount });
  const walletText = wallet > 0 ? t("orders.refundWallet", { amount: format.price(wallet) }) : null;

  return (
    <div role="status" className="flex items-start gap-3 rounded-control bg-canvas p-3 text-sm text-ink-soft">
      <CreditCardIcon className="mt-0.5 size-4 shrink-0 text-primary-700" />
      <div>
        <p className="font-medium text-ink">
          {cardPaid && order.refundStatus !== "refunded"
            ? t("orders.refundOnItsWay")
            : t("orders.refundIssued")}
        </p>
        {walletText && <p className="mt-0.5">{walletText}</p>}
        {cardText && <p className="mt-0.5">{cardText}</p>}
      </div>
    </div>
  );
}