"use client";

import Image from "next/image";
import { CheckIcon, ChevronLeftIcon, Loader2Icon } from "lucide-react";
import { PAYMENT_METHODS, type PaymentMethod } from "@/components/checkout/payment-methods";
import type { Step } from "@/components/checkout/step-indicator";
import { useFormat, useLang, useT } from "@/components/i18n/i18n-provider";
import { keyOf, lineImage, variantLabel } from "@/lib/cart-line";
import { formatAddress } from "@/lib/format";
import { optionLabel, productName } from "@/lib/i18n/content";
import type { calculateTotals } from "@/lib/pricing";
import type { Address, CartItem } from "@/types";

interface ReviewStepProps {
  address: Address;
  /** How the rest is paid (it does not matter when the wallet pays everything) */
  paymentMethod: PaymentMethod;
  /** What the store wallet pays (0 = it is not used) */
  walletAmount: number;
  /** What is left to pay by card or in cash */
  toPay: number;
  /** The wallet pays the whole order */
  coversAll: boolean;
  items: CartItem[];
  totals: ReturnType<typeof calculateTotals>;
  busy: boolean;
  /** Why the order cannot be placed right now (for example while a coupon is being checked) */
  disabledReason?: string | null;
  onEdit: (step: Step) => void;
  onBack: () => void;
  onPlaceOrder: () => void;
}

export default function ReviewStep({
  address,
  paymentMethod,
  walletAmount,
  toPay,
  coversAll,
  items,
  totals,
  busy,
  disabledReason = null,
  onEdit,
  onBack,
  onPlaceOrder,
}: ReviewStepProps) {
  const t = useT();
  const lang = useLang();
  const format = useFormat();
  const method = PAYMENT_METHODS.find((item) => item.value === paymentMethod);
  const methodText = method ? t(method.label) : "";
  const isCard = paymentMethod === "card" && !coversAll;

  const paymentText = coversAll
    ? t("checkout.walletPaid", { amount: format.price(walletAmount) })
    : walletAmount > 0
      ? t("checkout.paySplit", {
        wallet: format.price(walletAmount),
        method: methodText,
        rest: format.price(toPay),
      })
      : methodText;

  return (
    <section className="card animate-fade-in p-6">
      <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold">
        <CheckIcon className="size-5 text-primary-700" /> {t("checkout.reviewTitle")}
      </h2>

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-card bg-canvas p-4">
          <div className="mb-1 flex items-center justify-between">
            <h3 className="text-sm font-semibold">{t("checkout.deliverTo")}</h3>
            <button onClick={() => onEdit("address")} className="text-xs font-medium text-primary-700 hover:underline">
              {t("checkout.change")}
            </button>
          </div>
          <p className="text-sm text-ink-soft">
            <span className="font-medium text-ink">{address.label}</span>
            <br />
            {formatAddress(address)}
          </p>
        </div>

        <div className="rounded-card bg-canvas p-4">
          <div className="mb-1 flex items-center justify-between">
            <h3 className="text-sm font-semibold">{t("checkout.paymentLabel")}</h3>
            <button onClick={() => onEdit("payment")} className="text-xs font-medium text-primary-700 hover:underline">
              {t("checkout.change")}
            </button>
          </div>
          <p className="text-sm text-ink-soft">{paymentText}</p>
        </div>
      </div>

      <ul className="mb-6 divide-y divide-line">
        {items.map((item) => {
          const name = productName(lang, item.product);

          return (
            // The same shirt in M and in L are two lines: the key tells them apart
            <li key={keyOf(item)} className="flex items-center gap-3 py-3">
              <Image
                src={lineImage(item)}
                alt={name}
                width={48}
                height={48}
                className="size-12 shrink-0 rounded-control bg-canvas object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 text-sm font-medium">{name}</p>
                {item.variant && (
                  <p className="text-xs text-ink-soft">{optionLabel(variantLabel(item.variant), lang)}</p>
                )}
                <p className="text-xs text-ink-muted">
                  <bdi>
                    {format.number(item.quantity)} × {format.price(item.product.price)}
                  </bdi>
                </p>
              </div>
              <span className="text-sm font-semibold">
                <bdi>{format.price(item.product.price * item.quantity)}</bdi>
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mb-4 text-xs text-ink-muted">{t("checkout.otpNote")}</p>
      {disabledReason && (
        <p role="status" className="mb-3 text-sm text-ink-soft">
          {disabledReason}
        </p>
      )}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button onClick={onBack} disabled={busy} className="btn btn-secondary">
          <ChevronLeftIcon className="size-4 rtl:rotate-180" /> {t("checkout.back")}
        </button>
        <button
          onClick={onPlaceOrder}
          disabled={busy || Boolean(disabledReason)}
          className="btn btn-primary btn-lg"
        >
          {busy && <Loader2Icon className="size-4 animate-spin" />}
          {busy
            ? isCard
              ? t("checkout.taking")
              : t("checkout.placing")
            : coversAll
              ? t("checkout.placeWallet")
              : t("checkout.place", { amount: format.price(walletAmount > 0 ? toPay : totals.total) })}
        </button>
      </div>
    </section>
  );
}