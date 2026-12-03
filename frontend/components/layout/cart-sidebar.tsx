"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "@/components/i18n/link";
import {
  ArrowRightIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { useFormat, useLang, useT } from "@/components/i18n/i18n-provider";
import { useStoreSettings } from "@/components/settings/store-settings-provider";
import { useCart } from "@/context/cart-context";
import { keyOf, lineImage, maxQuantity, variantLabel } from "@/lib/cart-line";
import { optionLabel, productName } from "@/lib/i18n/content";
import { renderRich } from "@/lib/i18n/rich";
import { calculateTotals } from "@/lib/pricing";

export default function CartSidebar() {
  const {
    items,
    selectedItems,
    selectedCount,
    selectedTotal,
    isSelected,
    toggleSelected,
    setAllSelected,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const lang = useLang();
  const t = useT();
  const format = useFormat();
  const rates = useStoreSettings();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // While the drawer is open: Escape closes it, the page behind does not scroll,
  // and the keyboard focus moves inside it
  useEffect(() => {
    if (!isCartOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsCartOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const allSelected = items.length > 0 && selectedItems.length === items.length;
  const noneSelected = selectedItems.length === 0;
  const leftOut = items.length - selectedItems.length;

  // The delivery fee depends on what is ordered, so everything here uses the selected lines
  const totals = calculateTotals(rates, selectedTotal);
  const hasFreeDelivery = totals.deliveryFee === 0;
  const remainingForFree = Math.max(rates.freeDeliveryThreshold - selectedTotal, 0.01);
  const progress = Math.min((selectedTotal / rates.freeDeliveryThreshold) * 100, 100);
  const close = () => setIsCartOpen(false);

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/40" onClick={close} aria-hidden="true" />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t("cart.label")}
        className="animate-slide-in-right fixed inset-y-0 end-0 z-50 flex w-full max-w-md flex-col bg-surface shadow-pop"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line p-5">
          <div className="flex items-center gap-2">
            <ShoppingBagIcon className="size-5" />
            <h2 className="text-lg font-semibold">{t("cart.title")}</h2>
            <span className="badge badge-neutral">{t.plural("cart.items", items.length)}</span>
          </div>
          <button
            ref={closeButtonRef}
            onClick={close}
            className="btn btn-ghost p-2"
            aria-label={t("cart.closeLabel")}
          >
            <XIcon className="size-5" />
          </button>
        </div>

        {/* Free delivery progress */}
        {!noneSelected && (
          <div className="border-b border-line bg-canvas px-5 py-3">
            <p className="text-xs text-ink-soft">
              {hasFreeDelivery ? (
                <span className="font-medium text-primary-800">{t("cart.freeDeliveryGot")}</span>
              ) : (
                renderRich(t("cart.addMoreForFree", { amount: format.price(remainingForFree) }), {
                  b: (chunk) => <strong>{chunk}</strong>,
                })
              )}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-primary-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Select all */}
        {items.length > 1 && (
          <div className="flex items-center justify-between border-b border-line px-5 py-2.5">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                className="size-4 accent-primary-700"
                checked={allSelected}
                // Some ticked and some not: the box shows a dash
                ref={(element) => {
                  if (element) element.indeterminate = !allSelected && !noneSelected;
                }}
                onChange={() => setAllSelected(!allSelected)}
              />
              {t("cart.selectAll")}
            </label>
            <span className="text-xs text-ink-muted">
              {t("cart.selectedOf", {
                selected: format.number(selectedItems.length),
                total: format.number(items.length),
              })}
            </span>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBagIcon className="mb-4 size-14 text-line-strong" />
              <h3 className="text-lg font-semibold">{t("cart.emptyTitle")}</h3>
              <p className="mt-1 text-sm text-ink-soft">{t("cart.emptyText")}</p>
              <Link href="/products" onClick={close} className="btn btn-primary mt-5">
                {t("cart.continueShopping")}
              </Link>
            </div>
          ) : (
            items.map((item) => {
              // The same shirt in M and in L are two lines: everything below works by this key
              const key = keyOf(item);
              const name = productName(lang, item.product);
              const option = item.variant ? optionLabel(variantLabel(item.variant), lang) : "";
              // The name the customer knows the line by: "Shirt (M / Black)"
              const label = option ? `${name} (${option})` : name;
              // The stock of the option, or of the product when it has no options
              const atLimit = item.quantity >= maxQuantity(item.product, item.variant);
              const selected = isSelected(key);

              return (
                <div
                  key={key}
                  className={`flex items-center gap-3 rounded-card border p-3 transition-colors ${selected ? "border-line" : "border-line bg-canvas"
                    }`}
                >
                  <input
                    type="checkbox"
                    className="size-4 shrink-0 accent-primary-700"
                    checked={selected}
                    onChange={() => toggleSelected(key)}
                    aria-label={t("cart.includeInOrder", { name: label })}
                  />
                  <Image
                    src={lineImage(item)}
                    alt={name}
                    width={64}
                    height={64}
                    className={`size-16 shrink-0 rounded-control bg-canvas object-cover ${selected ? "" : "opacity-60"
                      }`}
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.product.id}`}
                      onClick={close}
                      className="line-clamp-2 text-sm font-medium hover:text-primary-700"
                    >
                      {name}
                    </Link>
                    {option && <p className="mt-0.5 text-xs text-ink-soft">{option}</p>}
                    <p className="mt-0.5 text-sm text-ink-soft">
                      <bdi>{format.price(item.product.price)}</bdi>
                    </p>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => updateQuantity(key, item.quantity - 1)}
                          className="btn btn-secondary size-7 p-0"
                          aria-label={t("cart.decrease", { name: label })}
                        >
                          <MinusIcon className="size-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold">
                          {format.number(item.quantity)}
                        </span>
                        <button
                          onClick={() => updateQuantity(key, item.quantity + 1)}
                          disabled={atLimit}
                          className="btn btn-secondary size-7 p-0"
                          aria-label={t("cart.increase", { name: label })}
                          title={atLimit ? t("cart.noMoreStock") : undefined}
                        >
                          <PlusIcon className="size-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">
                          <bdi>{format.price(item.product.price * item.quantity)}</bdi>
                        </span>
                        <button
                          onClick={() => removeFromCart(key)}
                          className="rounded p-1 text-ink-muted transition-colors hover:text-danger"
                          aria-label={t("cart.remove", { name: label })}
                        >
                          <Trash2Icon className="size-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Summary */}
        {items.length > 0 && (
          <div className="space-y-2 border-t border-line p-5">
            {noneSelected ? (
              <p className="py-2 text-center text-sm text-ink-soft">{t("cart.tickItems")}</p>
            ) : (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-ink-soft">{t.plural("cart.subtotal", selectedCount)}</span>
                  <span className="font-medium">
                    <bdi>{format.price(totals.subtotal)}</bdi>
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-ink-soft">{t("cart.delivery")}</span>
                  <span className="font-medium">
                    {hasFreeDelivery ? (
                      <span className="text-success">{t("cart.free")}</span>
                    ) : (
                      <bdi>{format.price(totals.deliveryFee)}</bdi>
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-ink-soft">{t("cart.estimatedTax")}</span>
                  <span className="font-medium">
                    <bdi>{format.price(totals.tax)}</bdi>
                  </span>
                </div>
                <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
                  <span>{t("cart.total")}</span>
                  <span>
                    <bdi>{format.price(totals.total)}</bdi>
                  </span>
                </div>
              </>
            )}

            {leftOut > 0 && !noneSelected && (
              <p className="text-xs text-ink-muted">{t.plural("cart.itemsStay", leftOut)}</p>
            )}

            {noneSelected ? (
              <button disabled className="btn btn-primary btn-lg mt-2 w-full">
                {t("cart.selectToCheckout")}
              </button>
            ) : (
              <Link
                href="/checkout"
                onClick={close}
                className="btn btn-primary btn-lg mt-2 w-full"
              >
                {allSelected
                  ? t("cart.proceedToCheckout")
                  : t("cart.checkoutSelected", { count: format.number(selectedCount) })}
                <ArrowRightIcon className="size-4 rtl:-scale-x-100" />
              </Link>
            )}
          </div>
        )}
      </aside>
    </>
  );
}