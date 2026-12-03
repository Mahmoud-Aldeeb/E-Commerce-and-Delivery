"use client";

import { useFormat, useT } from "@/components/i18n/i18n-provider";
import { useStoreSettings } from "@/components/settings/store-settings-provider";
import { renderRich } from "@/lib/i18n/rich";
import type { calculateTotals } from "@/lib/pricing";

interface OrderSummaryProps {
  itemCount: number;
  totals: ReturnType<typeof calculateTotals>;
  /** The coupon that gives the discount, shown next to it */
  couponCode?: string | null;
  /** What the store wallet pays of the total (0 = it is not used) */
  walletAmount?: number;
  /** What is left to pay by card or in cash */
  toPay?: number;
  /** Lines of the cart that are NOT part of this order */
  leftInCart?: number;
  /** Opens the cart, to change what is ticked */
  onEditCart?: () => void;
  /** The coupon box */
  children?: React.ReactNode;
}

export default function OrderSummary({
  itemCount,
  totals,
  couponCode,
  walletAmount = 0,
  toPay = 0,
  leftInCart = 0,
  onEditCart,
  children,
}: OrderSummaryProps) {
  const t = useT();
  const format = useFormat();
  const rates = useStoreSettings();
  const freeDelivery = totals.deliveryFee === 0;
  // Free delivery depends on what is paid for the items, after the discount
  const remaining = rates.freeDeliveryThreshold - (totals.subtotal - totals.discount);

  return (
    <aside className="card h-fit p-5 lg:sticky lg:top-32" aria-label={t("checkout.summary")}>
      <h2 className="mb-4 text-base font-semibold">{t("checkout.summary")}</h2>

      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-soft">{t.plural("cart.subtotal", itemCount)}</dt>
          <dd><bdi>{format.price(totals.subtotal)}</bdi></dd>
        </div>
        {totals.discount > 0 && (
          <div className="flex justify-between">
            <dt className="text-ink-soft">
              {couponCode ? t("orders.discountCode", { code: couponCode }) : t("orders.discount")}
            </dt>
            <dd className="text-success"><bdi>-{format.price(totals.discount)}</bdi></dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-ink-soft">{t("orders.delivery")}</dt>
          <dd>
            {freeDelivery ? (
              <span className="text-success">{t("orders.free")}</span>
            ) : (
              <bdi>{format.price(totals.deliveryFee)}</bdi>
            )}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-soft">{t("orders.tax")}</dt>
          <dd><bdi>{format.price(totals.tax)}</bdi></dd>
        </div>
        <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
          <dt>{t("orders.total")}</dt>
          <dd><bdi>{format.price(totals.total)}</bdi></dd>
        </div>
        {walletAmount > 0 && (
          <>
            <div className="flex justify-between">
              <dt className="text-ink-soft">{t("orders.paidFromWallet")}</dt>
              <dd className="text-success"><bdi>-{format.price(walletAmount)}</bdi></dd>
            </div>
            <div className="flex justify-between font-semibold">
              <dt>{t("checkout.leftToPay")}</dt>
              <dd><bdi>{format.price(toPay)}</bdi></dd>
            </div>
          </>
        )}
      </dl>

      {children && <div className="mt-4 border-t border-line pt-4">{children}</div>}

      {!freeDelivery && (
        <p className="mt-4 rounded-control bg-primary-50 px-3 py-2 text-xs text-primary-800">
          {renderRich(t("cart.addMoreForFree", { amount: format.price(Math.max(remaining, 0.01)) }), {
            b: (chunk) => <strong>{chunk}</strong>,
          })}
        </p>
      )}

      {leftInCart > 0 && (
        <p className="mt-3 text-xs text-ink-muted">
          {t.plural("cart.itemsStay", leftInCart)}{" "}
          {onEditCart && (
            <button
              type="button"
              onClick={onEditCart}
              className="font-medium text-primary-700 hover:underline"
            >
              {t("checkout.changeSelection")}
            </button>
          )}
        </p>
      )}
    </aside>
  );
}