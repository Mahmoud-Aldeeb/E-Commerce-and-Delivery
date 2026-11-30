import type { Metadata } from "next";
import { Suspense } from "react";
import DeliveryLoginView from "@/components/delivery/delivery-login-view";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("deliveryPages.login") };
}

export default function DeliveryLoginPage() {
  // useSearchParams (inside the view) must be wrapped in Suspense
  return (
    <Suspense>
      <DeliveryLoginView />
    </Suspense>
  );
}