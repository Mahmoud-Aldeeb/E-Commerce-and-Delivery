"use client";

import { useState } from "react";
import Link from "@/components/i18n/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowDownRightIcon, ArrowUpRightIcon, TriangleAlertIcon, WalletIcon } from "lucide-react";
import { useFormat, useT } from "@/components/i18n/i18n-provider";
import EmptyState from "@/components/ui/empty-state";
import Pager from "@/components/ui/pager";
import { orderNumberInText } from "@/lib/orders";
import { walletOptions, type WalletTransaction } from "@/lib/queries/wallet";

// Each type of transaction has its text in the dictionary
const TYPE_TEXT = {
  RETURN_REFUND: "wallet.returnRefund",
  ORDER_PAYMENT: "wallet.orderPayment",
  ORDER_REFUND: "wallet.orderRefund",
} as const satisfies Record<WalletTransaction["type"], string>;

export default function WalletView() {
  const t = useT();
  const format = useFormat();
  const [page, setPage] = useState(1);

  const { data, isPending, isError, isPlaceholderData, refetch } = useQuery({
    ...walletOptions(page),
    // Keep showing the previous page while the next one loads: no flash of skeletons
    placeholderData: keepPreviousData,
  });

  const transactions = data?.transactions ?? [];

  return (
    <div className="container-page max-w-3xl py-8">
      <h1 className="text-2xl font-bold tracking-tight">{t("wallet.title")}</h1>

      {isError ? (
        <div className="mt-6">
          <EmptyState
            icon={TriangleAlertIcon}
            title={t("wallet.loadError")}
            description={t("wallet.loadErrorText")}
            action={
              <div className="flex gap-2">
                <button onClick={() => refetch()} className="btn btn-secondary">
                  {t("error.retry")}
                </button>
                <Link href="/login?redirect=/wallet" className="btn btn-primary">
                  {t("nav.signIn")}
                </Link>
              </div>
            }
          />
        </div>
      ) : isPending ? (
        <div className="mt-6 space-y-3" aria-busy="true">
          <div className="skeleton h-32 w-full" />
          <div className="skeleton h-16 w-full" />
          <div className="skeleton h-16 w-full" />
        </div>
      ) : (
        <>
          <section
            className="card mt-6 flex flex-wrap items-center justify-between gap-4 p-6"
            aria-label={t("wallet.balanceLabel")}
          >
            <div className="flex items-center gap-4">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                <WalletIcon className="size-6" />
              </span>
              <div>
                <p className="text-sm text-ink-muted">{t("wallet.balance")}</p>
                <p className="text-3xl font-bold tracking-tight">
                  <bdi>{format.price(data.balance)}</bdi>
                </p>
              </div>
            </div>
            <p className="max-w-xs text-sm text-ink-soft">{t("wallet.explain")}</p>
          </section>

          <h2 className="mb-3 mt-8 text-lg font-semibold">{t("wallet.history")}</h2>

          {transactions.length === 0 ? (
            <EmptyState
              icon={WalletIcon}
              title={t("wallet.emptyTitle")}
              description={t("wallet.emptyText")}
              action={
                <Link href="/orders" className="btn btn-primary">
                  {t("wallet.viewOrders")}
                </Link>
              }
            />
          ) : (
            <>
              <ul className={`space-y-3 transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
                {transactions.map((transaction) => {
                  const credit = transaction.amount > 0;

                  return (
                    <li key={transaction.id} className="card flex items-center gap-4 p-4">
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-full ${credit ? "bg-success-soft text-success" : "bg-canvas text-ink-soft"
                          }`}
                        aria-hidden="true"
                      >
                        {credit ? <ArrowUpRightIcon className="size-5" /> : <ArrowDownRightIcon className="size-5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{t(TYPE_TEXT[transaction.type])}</p>
                        <p className="text-xs text-ink-muted">
                          {format.dateTime(transaction.createdAt)}
                          {transaction.orderId && (
                            <>
                              {" · "}
                              <Link
                                href={`/orders/${transaction.orderId}`}
                                className="font-medium text-primary-700 hover:underline"
                              >
                                {t("wallet.order", { number: orderNumberInText(transaction.orderId) })}
                              </Link>
                            </>
                          )}
                        </p>
                      </div>
                      <div className="text-end">
                        <p className={`text-sm font-semibold ${credit ? "text-success" : ""}`}>
                          <bdi>
                            {credit ? "+" : "-"}
                            {format.price(Math.abs(transaction.amount))}
                          </bdi>
                        </p>
                        <p className="text-xs text-ink-muted">
                          {t("wallet.balanceAfter", { amount: format.price(transaction.balanceAfter) })}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <Pager page={data.page} pages={data.pages} onChange={setPage} className="mt-6" />
            </>
          )}
        </>
      )}
    </div>
  );
}