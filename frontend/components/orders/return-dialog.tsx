"use client";

import { useMemo } from "react";
import Image from "next/image";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MinusIcon, PlusIcon } from "lucide-react";
import { z } from "zod";
import { useFormat, useLang, useT } from "@/components/i18n/i18n-provider";
import Modal from "@/components/ui/modal";
import { lineKey } from "@/lib/cart-line";
import { localized, optionLabel } from "@/lib/i18n/content";
import { useCreateReturn, type NewReturn, type OrderReturns } from "@/lib/queries/returns";
import { isInstapayAddress, normalizeMobile } from "@/lib/refund-destination";
import type { Order, ReturnRefundMethod } from "@/types";

type T = ReturnType<typeof useT>;

// What the customer can choose for a cash order. The texts are keys of the dictionary
const REFUND_OPTIONS = [
  { value: "STORE_WALLET", label: "returns.optWallet", badge: "returns.optWalletBadge", text: "returns.optWalletText" },
  { value: "MOBILE_WALLET", label: "returns.optMobile", badge: null, text: "returns.optMobileText" },
  { value: "INSTAPAY", label: "returns.optInstapay", badge: null, text: "returns.optInstapayText" },
] as const satisfies readonly {
  value: ReturnRefundMethod;
  label: string;
  badge: string | null;
  text: string;
}[];

// A field is only required when its own refund method is selected.
// Built from `t` so the messages are in the language of the page
function makeSchema(t: T) {
  return z
    .object({
      quantities: z.record(z.string(), z.number()),
      // Only a manufacturing defect can be returned: the store decides from this description
      comment: z
        .string()
        .refine((value) => value.trim().length >= 10, t("returns.errComment"))
        .refine((value) => value.trim().length <= 500, t("returns.errCommentMax")),
      refundMethod: z.string(),
      mobile: z.string(),
      instapay: z.string(),
    })
    .superRefine((values, ctx) => {
      if (!Object.values(values.quantities).some((quantity) => quantity > 0)) {
        ctx.addIssue({ code: "custom", path: ["quantities"], message: t("returns.errQuantities") });
      }
      if (values.refundMethod === "MOBILE_WALLET" && !normalizeMobile(values.mobile)) {
        ctx.addIssue({ code: "custom", path: ["mobile"], message: t("returns.errMobile") });
      }
      if (
        values.refundMethod === "INSTAPAY" &&
        !isInstapayAddress(values.instapay) &&
        !normalizeMobile(values.instapay)
      ) {
        ctx.addIssue({ code: "custom", path: ["instapay"], message: t("returns.errInstapay") });
      }
    });
}

type FormValues = z.infer<ReturnType<typeof makeSchema>>;

interface ReturnDialogProps {
  order: Order;
  data: OrderReturns;
  onClose: () => void;
}

export default function ReturnDialog({ order, data, onClose }: ReturnDialogProps) {
  const t = useT();
  const lang = useLang();
  const format = useFormat();
  const create = useCreateReturn();
  const schema = useMemo(() => makeSchema(t), [t]);
  // Only the lines that still have units to return
  const lines = data.lines.filter((line) => line.available > 0);
  // The way the order was paid decides what can be chosen: the first method is the default
  const methods: ReturnRefundMethod[] = data.refundMethods?.length ? data.refundMethods : ["STORE_WALLET"];
  const canChoose = methods.length > 1;
  const walletPaid = order.walletAmountUsed ?? 0;
  const endsAt = data.eligibility.windowEndsAt;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      quantities: {},
      comment: "",
      refundMethod: methods[0],
      mobile: "",
      instapay: "",
    },
  });
  // useWatch (not watch): the compiler of React can memoize it safely
  const method = useWatch({ control, name: "refundMethod" });

  // The error of a record field can also be an object (one error per key): only a text is shown
  const quantitiesError = errors.quantities?.message;
  const quantitiesMessage = typeof quantitiesError === "string" ? quantitiesError : undefined;

  function onSubmit(values: FormValues) {
    const items = lines.flatMap((line) => {
      const quantity = values.quantities[lineKey(line.product, line.variant)] ?? 0;
      return quantity > 0 ? [{ product: line.product, variant: line.variant, quantity }] : [];
    });

    const request: NewReturn = {
      orderId: order.id,
      items,
      reason: "DEFECTIVE",
      comment: values.comment.trim(),
    };
    if (canChoose) {
      request.refundMethod = values.refundMethod as ReturnRefundMethod;
      if (values.refundMethod === "MOBILE_WALLET") request.refundDestinationDetails = values.mobile.trim();
      if (values.refundMethod === "INSTAPAY") request.refundDestinationDetails = values.instapay.trim();
    }

    create.mutate(request, { onSuccess: onClose });
  }

  return (
    <Modal title={t("returns.dialogTitle")} onClose={onClose} maxWidth="max-w-lg">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <p className="rounded-control bg-canvas px-3 py-2 text-sm text-ink-soft">
          {t("returns.policy")}
          {endsAt ? ` ${t("returns.policyUntil", { date: format.date(endsAt) })}` : ""}
        </p>

        <fieldset>
          <legend className="field-label">{t("returns.whichItems")}</legend>
          <Controller
            name="quantities"
            control={control}
            render={({ field }) => (
              <ul className="max-h-64 space-y-3 overflow-y-auto">
                {lines.map((line) => {
                  const key = lineKey(line.product, line.variant);
                  const quantity = field.value[key] ?? 0;
                  const name = localized(lang, line.name, line.nameAr);
                  const price = format.price(line.price);
                  const max = format.number(line.available);
                  const change = (next: number) =>
                    field.onChange({ ...field.value, [key]: Math.min(Math.max(next, 0), line.available) });

                  return (
                    <li key={key} className="flex items-center gap-3">
                      {line.image ? (
                        <Image
                          src={line.image}
                          alt=""
                          width={44}
                          height={44}
                          className="size-11 shrink-0 rounded-control bg-canvas object-cover"
                        />
                      ) : (
                        <span className="size-11 shrink-0 rounded-control bg-canvas" aria-hidden="true" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{name}</p>
                        <p className="text-xs text-ink-muted">
                          {line.variantLabel
                            ? t("returns.itemLineVariant", {
                              variant: optionLabel(line.variantLabel, lang),
                              price,
                              max,
                            })
                            : t("returns.itemLine", { price, max })}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => change(quantity - 1)}
                          disabled={quantity <= 0}
                          className="btn btn-secondary size-9 p-0"
                          aria-label={t("returns.fewer", { name })}
                        >
                          <MinusIcon className="size-4" />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold" aria-live="polite">
                          {format.number(quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => change(quantity + 1)}
                          disabled={quantity >= line.available}
                          className="btn btn-secondary size-9 p-0"
                          aria-label={t("returns.more", { name })}
                        >
                          <PlusIcon className="size-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          />
          {quantitiesMessage && (
            <p role="alert" className="field-error">
              {quantitiesMessage}
            </p>
          )}
        </fieldset>

        <div>
          <label htmlFor="return-comment" className="field-label">
            {t("returns.defectLabel")}
          </label>
          <textarea
            id="return-comment"
            rows={4}
            maxLength={500}
            placeholder={t("returns.defectPlaceholder")}
            className={`input resize-none ${errors.comment ? "input-error" : ""}`}
            aria-invalid={Boolean(errors.comment)}
            aria-describedby={errors.comment ? "return-comment-error" : undefined}
            {...register("comment")}
          />
          {errors.comment?.message && (
            <p id="return-comment-error" role="alert" className="field-error">
              {errors.comment.message}
            </p>
          )}
        </div>

        <fieldset>
          <legend className="field-label">{t("returns.whereRefund")}</legend>
          {canChoose ? (
            <div className="space-y-2">
              {REFUND_OPTIONS.map((option) => {
                const selected = method === option.value;

                return (
                  <div
                    key={option.value}
                    className={`rounded-control border transition-colors ${selected ? "border-primary-600 bg-primary-50" : "border-line"
                      }`}
                  >
                    <label className="flex cursor-pointer items-start gap-3 px-3 py-3 text-sm focus-within:ring-2 focus-within:ring-primary-600/30">
                      <input
                        type="radio"
                        value={option.value}
                        className="mt-0.5 size-4 accent-primary-700"
                        {...register("refundMethod")}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2 font-medium">
                          {t(option.label)}
                          {option.badge && <span className="badge badge-success">{t(option.badge)}</span>}
                        </span>
                        <span className="mt-0.5 block text-xs text-ink-soft">{t(option.text)}</span>
                      </span>
                    </label>

                    {selected && option.value === "MOBILE_WALLET" && (
                      <div className="px-3 pb-3 ps-10">
                        <label htmlFor="return-mobile" className="field-label">
                          {t("returns.mobileLabel")}
                        </label>
                        <input
                          id="return-mobile"
                          type="tel"
                          dir="ltr"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="01012345678"
                          className={`input ${errors.mobile ? "input-error" : ""}`}
                          aria-invalid={Boolean(errors.mobile)}
                          aria-describedby={errors.mobile ? "return-mobile-error" : undefined}
                          {...register("mobile")}
                        />
                        {errors.mobile?.message && (
                          <p id="return-mobile-error" role="alert" className="field-error">
                            {errors.mobile.message}
                          </p>
                        )}
                      </div>
                    )}

                    {selected && option.value === "INSTAPAY" && (
                      <div className="px-3 pb-3 ps-10">
                        <label htmlFor="return-instapay" className="field-label">
                          {t("returns.instapayLabel")}
                        </label>
                        <input
                          id="return-instapay"
                          dir="ltr"
                          autoComplete="off"
                          placeholder="name@instapay"
                          className={`input ${errors.instapay ? "input-error" : ""}`}
                          aria-invalid={Boolean(errors.instapay)}
                          aria-describedby={errors.instapay ? "return-instapay-error" : undefined}
                          {...register("instapay")}
                        />
                        {errors.instapay?.message && (
                          <p id="return-instapay-error" role="alert" className="field-error">
                            {errors.instapay.message}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="rounded-control bg-canvas px-3 py-2 text-sm text-ink-soft">
              {methods[0] === "ORIGINAL_PAYMENT" ? t("returns.toCardNote") : t("returns.toWalletNote")}
            </p>
          )}
          {walletPaid > 0 && (
            <p className="mt-2 text-xs text-ink-muted">
              {t("returns.walletPaidNote", { amount: format.price(walletPaid) })}
            </p>
          )}
        </fieldset>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} disabled={create.isPending} className="btn btn-secondary">
            {t("common.cancel")}
          </button>
          <button type="submit" disabled={create.isPending} className="btn btn-primary">
            {create.isPending ? t("returns.sending") : t("returns.send")}
          </button>
        </div>
      </form>
    </Modal>
  );
}