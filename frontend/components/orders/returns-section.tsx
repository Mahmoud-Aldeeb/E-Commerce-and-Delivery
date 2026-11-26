"use client";

import { useState } from "react";
import Link from "@/components/i18n/link";
import { useQuery } from "@tanstack/react-query";
import { Undo2Icon } from "lucide-react";
import { useFormat, useT } from "@/components/i18n/i18n-provider";
import ReturnDialog from "@/components/orders/return-dialog";
import ReturnItems from "@/components/returns/return-items";
import ReturnStatusBadge from "@/components/returns/return-status-badge";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { translateApiError } from "@/lib/i18n/api-errors";
import type { Formatter } from "@/lib/i18n/format";
import { orderReturnsOptions, useCancelReturn } from "@/lib/queries/returns";
import { REASON_KEYS, returnNumber } from "@/lib/returns";
import type { Order, ReturnRequest } from "@/types";

type T = ReturnType<typeof useT>;

const round2 = (value: number) => Math.round(value * 100) / 100;

// "your mobile wallet (01012345678)", "your InstaPay (mona@instapay)", "your card".
// Only a mobile wallet or an InstaPay refund has details: the API checks them
function destinationOf(request: ReturnRequest, t: T): string {
  const details = request.refundDestinationDetails ?? "-";
  if (request.refundMethod === "MOBILE_WALLET") return t("returns.destMobile", { details });
  if (request.refundMethod === "INSTAPAY") return t("returns.destInstapay", { details });
  return t("returns.destCard");
}

// Where the money will go, before it is paid
function whereItGoes(request: ReturnRequest, t: T, format: Formatter): string {
  const wallet = request.walletRefundAmount;
  const rest = round2(request.refundAmount - wallet);

  if (rest <= 0) return t("returns.toWalletOnly", { amount: format.price(request.refundAmount) });

  const destination = destinationOf(request, t);
  if (wallet > 0) {
    return t("returns.toWalletAndRest", {
      wallet: format.price(wallet),
      rest: format.price(rest),
      destination,
    });
  }
  return t("returns.toDestination", { amount: format.price(request.refundAmount), destination });
}

// What the store said, and where the money is, in words a customer understands
function StatusNote({ request }: { request: ReturnRequest }) {
  const t = useT();
  const format = useFormat();
  let text: string;

  if (request.status === "REQUESTED") {
    text = t("returns.noteRequested", { where: whereItGoes(request, t, format) });
  } else if (request.status === "APPROVED") {
    text = t("returns.noteApproved", {
      note: request.adminNote ?? t("returns.approvedDefault"),
      where: whereItGoes(request, t, format),
    });
  } else if (request.status === "COMPLETED") {
    const wallet = request.walletRefundAmount;
    const rest = round2(request.refundAmount - wallet);
    const parts: string[] = [];

    if (wallet > 0) parts.push(t("returns.doneWallet", { amount: format.price(wallet) }));
    if (rest > 0 && request.refundMethod === "ORIGINAL_PAYMENT") {
      const amount = format.price(rest);
      if (request.refundStatus === "refunded") parts.push(t("returns.doneCard", { amount }));
      else if (request.refundStatus === "pending") parts.push(t("returns.donePending", { amount }));
      else parts.push(t("returns.doneReview", { amount }));
    } else if (rest > 0) {
      const amount = format.price(rest);
      const destination = destinationOf(request, t);
      parts.push(
        request.refundStatus === "manual-pending"
          ? t("returns.doneManualPending", { amount, destination })
          : t("returns.doneManualSent", { amount, destination }),
      );
    }
    text = parts.length > 0 ? parts.join(" ") : t("returns.doneNothing");
  } else if (request.status === "REJECTED") {
    text = request.adminNote ? t("returns.rejectedNote", { note: request.adminNote }) : t("returns.rejected");
  } else {
    text = t("returns.cancelled");
  }

  return (
    <p className="mt-2 text-xs text-ink-soft">
      {text}
      {request.status === "COMPLETED" && request.walletRefundAmount > 0 && (
        <>
          {" "}
          <Link href="/wallet" className="font-medium text-primary-700 hover:underline">
            {t("returns.seeWallet")}
          </Link>
        </>
      )}
    </p>
  );
}

// On the page of a delivered order: can it be returned, and the returns it already has
export default function ReturnsSection({ order }: { order: Order }) {
  const t = useT();
  const format = useFormat();
  const { data, isPending, isError, refetch } = useQuery(orderReturnsOptions(order.id));
  const cancel = useCancelReturn();
  const [asking, setAsking] = useState(false);
  const [cancelling, setCancelling] = useState<ReturnRequest | null>(null);

  if (isPending) return <div className="skeleton h-28 w-full" aria-busy="true" />;

  if (isError || !data) {
    return (
      <section className="card p-5">
        <h2 className="text-sm font-semibold">{t("returns.title")}</h2>
        <p className="mt-1 text-xs text-ink-muted">{t("returns.loadError")}</p>
        <button onClick={() => refetch()} className="btn btn-secondary btn-sm mt-3 w-full">
          {t("error.retry")}
        </button>
      </section>
    );
  }

  const eligibility = data.eligibility;
  const hasUnits = data.lines.some((line) => line.available > 0);

  return (
    <section className="card p-5">
      <h2 className="text-sm font-semibold">{t("returns.title")}</h2>

      {eligibility.eligible && hasUnits ? (
        <>
          <p className="mt-1 text-xs text-ink-muted">
            {t("returns.eligibleText", { date: format.date(eligibility.windowEndsAt) })}
          </p>
          <button onClick={() => setAsking(true)} className="btn btn-secondary btn-sm mt-3 w-full">
            <Undo2Icon className="size-4" /> {t("returns.returnButton")}
          </button>
        </>
      ) : !eligibility.eligible ? (
        <p className="mt-1 text-xs text-ink-muted">{translateApiError(eligibility.message)}.</p>
      ) : (
        <p className="mt-1 text-xs text-ink-muted">{t("returns.allInReturn")}</p>
      )}

      {data.returnRequests.length > 0 && (
        <ul className="mt-4 space-y-5 border-t border-line pt-4">
          {data.returnRequests.map((request) => (
            <li key={request.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  {/* A code keeps its own direction: "#R-AB12CD34" would flip in an Arabic page */}
                  <p dir="ltr" className="text-start font-mono text-xs font-semibold">
                    {returnNumber(request.id)}
                  </p>
                  <p className="text-xs text-ink-muted">{format.dateTime(request.createdAt)}</p>
                </div>
                <ReturnStatusBadge status={request.status} />
              </div>

              <div className="mt-3">
                <ReturnItems items={request.items} />
              </div>
              <p className="mt-2 text-xs text-ink-soft">
                {t(REASON_KEYS[request.reason])}
                {request.comment ? `: ${request.comment}` : ""}
              </p>

              <StatusNote request={request} />

              {request.status === "REQUESTED" && (
                <button
                  onClick={() => setCancelling(request)}
                  className="btn btn-secondary btn-sm mt-3 w-full hover:text-danger"
                >
                  {t("returns.cancelRequest")}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {asking && <ReturnDialog order={order} data={data} onClose={() => setAsking(false)} />}

      {cancelling && (
        <ConfirmDialog
          title={t("returns.cancelTitle")}
          description={t("returns.cancelText")}
          confirmLabel={t("returns.cancelRequest")}
          isPending={cancel.isPending}
          onConfirm={() => cancel.mutate(cancelling.id, { onSuccess: () => setCancelling(null) })}
          onCancel={() => setCancelling(null)}
        />
      )}
    </section>
  );
}