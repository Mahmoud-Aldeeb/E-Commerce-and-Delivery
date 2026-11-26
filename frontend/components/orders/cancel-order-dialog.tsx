"use client";

import { useState } from "react";
import { useFormat, useT } from "@/components/i18n/i18n-provider";
import Modal from "@/components/ui/modal";
import { orderNumberInText } from "@/lib/orders";
import { useCancelOrder } from "@/lib/queries/orders";
import type { Order } from "@/types";

// `value` is what is sent to the store (always English: the team reads one language),
// `label` is the key of the text the customer sees
const REASONS = [
  { value: "Ordered by mistake", label: "orders.reasonMistake" },
  { value: "I changed my mind", label: "orders.reasonMind" },
  { value: "Found a better price", label: "orders.reasonPrice" },
  { value: "Delivery is taking too long", label: "orders.reasonSlow" },
  { value: "Other", label: "orders.reasonOther" },
] as const;

export default function CancelOrderDialog({ order, onClose }: { order: Order; onClose: () => void }) {
  const t = useT();
  const format = useFormat();
  const cancel = useCancelOrder();
  const [choice, setChoice] = useState<string>(REASONS[0].value);
  const [details, setDetails] = useState("");

  // What goes back where: the card gets what it paid, and the wallet gets what it paid
  const wallet = order.walletAmountUsed ?? 0;
  const cardPart = order.paymentMethod === "card" ? Math.round((order.total - wallet) * 100) / 100 : 0;
  const refundText = [
    cardPart > 0 && t("orders.cancelRefundCard", { amount: format.price(cardPart) }),
    wallet > 0 && t("orders.cancelRefundWallet", { amount: format.price(wallet) }),
  ]
    .filter(Boolean)
    .join(" ");
  // The reason is optional: "Other" without details sends no reason
  const reason = choice === "Other" ? details.trim() : choice;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    cancel.mutate({ id: order.id, reason: reason || undefined }, { onSuccess: onClose });
  }

  return (
    <Modal title={t("orders.cancelDialogTitle")} onClose={onClose} maxWidth="max-w-sm">
      <form onSubmit={handleSubmit}>
        <p className="text-sm text-ink-soft">
          {t("orders.orderSentence", { number: orderNumberInText(order.id) })}
        </p>

        <p className="mt-3 rounded-control bg-canvas px-3 py-2 text-sm text-ink-soft">
          {refundText || t("orders.cancelNothing")}
        </p>

        <fieldset className="mt-4">
          <legend className="field-label">{t("orders.cancelWhy")}</legend>
          <div className="space-y-2">
            {REASONS.map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-center gap-3 rounded-control border px-3 py-2.5 text-sm transition-colors focus-within:ring-2 focus-within:ring-primary-600/30 ${choice === option.value ? "border-primary-600 bg-primary-50" : "border-line hover:border-line-strong"
                  }`}
              >
                <input
                  type="radio"
                  name="cancel-reason"
                  checked={choice === option.value}
                  onChange={() => setChoice(option.value)}
                  className="size-4 accent-primary-700"
                />
                {t(option.label)}
              </label>
            ))}
          </div>
        </fieldset>

        {choice === "Other" && (
          <textarea
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            rows={3}
            maxLength={200}
            placeholder={t("orders.reasonDetails")}
            aria-label={t("orders.reasonAria")}
            className="input mt-3 resize-none"
          />
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} disabled={cancel.isPending} className="btn btn-secondary">
            {t("orders.keepOrder")}
          </button>
          <button type="submit" disabled={cancel.isPending} className="btn btn-danger">
            {cancel.isPending ? t("orders.cancelling") : t("orders.cancelOrder")}
          </button>
        </div>
      </form>
    </Modal>
  );
}