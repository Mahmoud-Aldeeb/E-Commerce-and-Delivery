import type { Metadata } from "next";
import DashboardView from "@/components/delivery/dashboard-view";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("deliveryPages.dashboard") };
}

export default function DeliveryDashboardPage() {
  return <DashboardView />;
}