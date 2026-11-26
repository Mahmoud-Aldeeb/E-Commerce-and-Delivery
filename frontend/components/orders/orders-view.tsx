"use client";

import { useEffect, useState } from "react";
import Link from "@/components/i18n/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { PackageIcon, TriangleAlertIcon } from "lucide-react";
import { useFormat, useT } from "@/components/i18n/i18n-provider";
import { useLocalizedRouter } from "@/components/i18n/use-localized-router";
import OrderCard from "@/components/orders/order-card";
import EmptyState from "@/components/ui/empty-state";
import Pager from "@/components/ui/pager";
import { useCart } from "@/context/cart-context";
import { ordersOptions, type OrderTab } from "@/lib/queries/orders";

// The texts of each tab are keys of the dictionary
const TABS = {
  all: { label: "orders.tabAll", emptyTitle: "orders.emptyAllTitle", emptyText: "orders.emptyAllText" },
  active: { label: "orders.tabActive", emptyTitle: "orders.emptyActiveTitle", emptyText: "orders.emptyActiveText" },
  delivered: { label: "orders.tabDelivered", emptyTitle: "orders.emptyDeliveredTitle", emptyText: "orders.emptyDeliveredText" },
  cancelled: { label: "orders.tabCancelled", emptyTitle: "orders.emptyCancelledTitle", emptyText: "orders.emptyCancelledText" },
} as const satisfies Record<OrderTab, { label: string; emptyTitle: string; emptyText: string }>;

const TAB_ORDER = ["all", "active", "delivered", "cancelled"] as const satisfies readonly OrderTab[];

export default function OrdersView() {
  const t = useT();
  const format = useFormat();
  // The localized router adds "/ar" to the address in the Arabic site
  const router = useLocalizedRouter();
  const { clearCart } = useCart();

  const [tab, setTab] = useState<OrderTab>("all");
  const [page, setPage] = useState(1);

  const { data, isPending, isError, isPlaceholderData, refetch } = useQuery({
    ...ordersOptions(tab, page),
    // Keep showing the previous page while the next one loads: no flash of skeletons
    placeholderData: keepPreviousData,
  });

  // Fallback for links that still end with ?clearCart=true (the new link goes to the order page)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("clearCart") === "true") {
      clearCart();
      router.replace("/orders");
    }
  }, [clearCart, router]);

  const orders = data?.orders ?? [];
  // There are orders, but the requested page is past the last one (for example after a cancel)
  const pastLastPage = Boolean(data && orders.length === 0 && data.total > 0);

  function changeTab(next: OrderTab) {
    setTab(next);
    setPage(1); // a new filter starts again from the first page
  }

  function goToPage(next: number) {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="container-page max-w-3xl py-8">
      <h1 className="text-2xl font-bold tracking-tight">{t("nav.myOrders")}</h1>

      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label={t("orders.filterLabel")}>
        {TAB_ORDER.map((key) => (
          <button
            key={key}
            onClick={() => changeTab(key)}
            aria-pressed={tab === key}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${tab === key
              ? "bg-primary-700 text-white"
              : "bg-surface text-ink-soft ring-1 ring-line hover:bg-canvas"
              }`}
          >
            {t(TABS[key].label)}
            {data && <span className="ms-1.5 opacity-70">{format.number(data.counts[key])}</span>}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {isPending ? (
          <div className="space-y-3" aria-busy="true">
            {[0, 1, 2].map((item) => (
              <div key={item} className="card space-y-4 p-5">
                <div className="skeleton h-5 w-40" />
                <div className="skeleton h-14 w-2/3" />
                <div className="skeleton h-4 w-full" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            icon={TriangleAlertIcon}
            title={t("orders.loadError")}
            action={
              <button onClick={() => refetch()} className="btn btn-secondary">
                {t("error.retry")}
              </button>
            }
          />
        ) : pastLastPage ? (
          <EmptyState
            icon={PackageIcon}
            title={t("orders.pastLast")}
            action={
              <button onClick={() => setPage(1)} className="btn btn-secondary">
                {t("orders.firstPage")}
              </button>
            }
          />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={PackageIcon}
            title={t(TABS[tab].emptyTitle)}
            description={t(TABS[tab].emptyText)}
            action={
              tab === "all" ? (
                <Link href="/products" className="btn btn-primary">
                  {t("orders.startShopping")}
                </Link>
              ) : undefined
            }
          />
        ) : (
          <>
            <ul className={`space-y-3 transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
              {orders.map((order) => (
                <li key={order.id}>
                  <OrderCard order={order} />
                </li>
              ))}
            </ul>
            {data && <Pager page={data.page} pages={data.pages} onChange={goToPage} className="mt-6" />}
          </>
        )}
      </div>
    </div>
  );
}