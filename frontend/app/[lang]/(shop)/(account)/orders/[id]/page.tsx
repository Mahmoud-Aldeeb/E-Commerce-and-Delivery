import type { Metadata } from "next";
import { Suspense } from "react";
import OrderTrackingView from "@/components/orders/order-tracking-view";
import PageLoader from "@/components/ui/page-loader";
import { getI18n } from "@/lib/i18n/server";

// Private page: keep it out of search engines
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("accountPages.track"), robots: { index: false } };
}

export const instant = false;

type Props = { params: Promise<{ id: string }> };

async function Tracking({ params }: Props) {
  const { id } = await params;
  return <OrderTrackingView id={id} />;
}

export default function OrderPage({ params }: Props) {
  return (
    <Suspense fallback={<PageLoader />}>
      <Tracking params={params} />
    </Suspense>
  );
}