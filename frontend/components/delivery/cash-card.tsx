"use client";

import { useQuery } from "@tanstack/react-query";
import { BanknoteIcon } from "lucide-react";
import { useFormat, useLang, useT } from "@/components/i18n/i18n-provider";
import { formatDayKey, formatStoreDateTime } from "@/lib/cash";
import { myCashOptions } from "@/lib/queries/cash";

// What the courier holds that belongs to the store: read only. The store records what he hands over
export default function CashCard() {
  const t = useT();
  const lang = useLang();
  const format = useFormat();
  const { data, isPending, isError, refetch } = useQuery(myCashOptions());

  if (isPending) return <div className="skeleton mb-5 h-28 w-full" aria-busy="true" />;

  if (isError) {
    return (
      <section className="card mb-5 flex items-center justify-between gap-3 p-4">
        <p className="text-sm text-ink-soft">{t("delivery.cashLoadError")}</p>
        <button onClick={() => refetch()} className="btn btn-secondary btn-sm">
          {t("error.retry")}
        </button>
      </section>
    );
  }

  const { balance, today, week, settlements } = data;
  const nothingOwed = balance.owed <= 0;

  return (
    <section className="card mb-5 p-4">
      <div className="flex items-center gap-3">
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-full ${nothingOwed ? "bg-canvas text-ink-muted" : "bg-warning-soft text-warning"
            }`}
        >
          <BanknoteIcon className="size-5" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase text-ink-muted">{t("delivery.cashTitle")}</p>
          <p className="text-2xl font-bold">
            <bdi>{format.price(balance.owed)}</bdi>
          </p>
        </div>
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        {nothingOwed ? t("delivery.cashNothing") : t("delivery.cashExplain")}
      </p>

      <details className="mt-3 border-t border-line pt-3 text-sm">
        <summary className="cursor-pointer font-medium text-primary-700">
          {t("delivery.cashDetails")}
        </summary>

        <dl className="mt-3 space-y-1.5">
          <div className="flex justify-between gap-3">
            <dt className="text-ink-soft">
              {t("delivery.cashToday", { deliveries: t.plural("delivery.cashDeliveries", today.orders) })}
            </dt>
            <dd className="font-medium">
              <bdi>{format.price(today.collected)}</bdi>
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-ink-soft">
              {t("delivery.cashSince", {
                date: formatDayKey(week.weekStart, lang),
                deliveries: t.plural("delivery.cashDeliveries", week.orders),
              })}
            </dt>
            <dd className="font-medium">
              <bdi>{format.price(week.collected)}</bdi>
            </dd>
          </div>
        </dl>

        <h3 className="mt-4 text-xs font-semibold uppercase text-ink-muted">{t("delivery.lastHandovers")}</h3>
        {settlements.length === 0 ? (
          <p className="mt-1 text-ink-muted">{t("delivery.noHandovers")}</p>
        ) : (
          <ul className="mt-1 divide-y divide-line">
            {settlements.map((settlement) => (
              <li key={settlement.id} className="flex items-start justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="text-ink-soft">{formatStoreDateTime(settlement.settledAt, lang)}</p>
                  {settlement.note && <p className="truncate text-xs text-ink-muted">{settlement.note}</p>}
                </div>
                <span className="shrink-0 font-medium">
                  <bdi>{format.price(settlement.amount)}</bdi>
                </span>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-3 text-xs text-ink-muted">{t("delivery.cairoTime")}</p>
      </details>
    </section>
  );
}