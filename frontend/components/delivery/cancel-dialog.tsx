"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import Modal from "@/components/ui/modal";
import { orderNumberInText } from "@/lib/orders";
import { useCancelDelivery } from "@/lib/queries/delivery";
import type { Order } from "@/types";

// `value` is what is sent to the store (always English: the team reads one language),
// `label` is the key of the text the courier sees
const REASONS = [
  { value: "Customer is not answering", label: "delivery.reasonNoAnswer" },
  { value: "Wrong or unreachable address", label: "delivery.reasonAddress" },
  { value: "Customer refused the order", label: "delivery.reasonRefused" },
  { value: "Other", label: "orders.reasonOther" },
] as const;

export default function CancelDialog({ order, onClose }: { order: Order; onClose: () => void }) {
  const t = useT();
  const cancel = useCancelDelivery();
  const [choice, setChoice] = useState<string>(REASONS[0].value);
  const [details, setDetails] = useState("");

  const isOther = choice === "Other";
  const reason = isOther ? details.trim() : choice;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reason) return;
    cancel.mutate({ id: order.id, reason }, { onSuccess: onClose });
  }

  return (
    <Modal title={t("delivery.cancelTitle")} onClose={onClose} maxWidth="max-w-sm">
      <form onSubmit={handleSubmit}>
        <p className="text-sm text-ink-soft">
          {t("delivery.cancelText", { number: orderNumberInText(order.id) })}
        </p>

        <fieldset className="mt-4">
          <legend className="field-label">{t("delivery.reasonLabel")}</legend>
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

        {isOther && (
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
          <button type="button" onClick={onClose} className="btn btn-secondary">
            {t("checkout.back")}
          </button>
          <button type="submit" disabled={!reason || cancel.isPending} className="btn btn-danger">
            {cancel.isPending ? t("orders.cancelling") : t("delivery.cancelDelivery")}
          </button>
        </div>
      </form>
    </Modal>
  );
}