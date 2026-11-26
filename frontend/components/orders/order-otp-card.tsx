"use client";

import { KeyRoundIcon } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import { OTP_STATUSES } from "@/lib/orders";
import type { Order } from "@/types";

export default function OrderOtpCard({ order }: { order: Order }) {
  const t = useT();

  // The API sends the code only to the customer who placed the order
  if (!order.deliveryOtp || !OTP_STATUSES.includes(order.status)) return null;

  const digits = order.deliveryOtp.split("");

  return (
    <section className="rounded-card bg-primary-700 p-6 text-white">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-full bg-white/15">
          <KeyRoundIcon className="size-5" />
        </span>
        <div>
          <h2 className="font-semibold">{t("orders.otpTitle")}</h2>
          <p className="text-xs text-white/75">{t("orders.otpHint")}</p>
        </div>
      </div>

      {/* Read aloud as separate digits; the boxes below are only visual */}
      <p className="sr-only">{t("orders.otpSr", { digits: digits.join(" ") })}</p>
      {/* A code is read from left to right in every language: the boxes never turn around */}
      <div dir="ltr" className="mt-4 flex gap-2" aria-hidden="true">
        {digits.map((digit, index) => (
          <span
            key={index}
            className="flex h-14 w-11 items-center justify-center rounded-control bg-white/15 font-mono text-2xl font-bold"
          >
            {digit}
          </span>
        ))}
      </div>
    </section>
  );
}