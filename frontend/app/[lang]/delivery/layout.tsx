import type { Metadata } from "next";
import { DeliveryAuthProvider } from "@/context/delivery-auth-context";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  const name = t("deliveryPages.title");
  return {
    title: { default: name, template: `%s | ${name}` },
    robots: { index: false, follow: false },
  };
}

// The partner session exists only inside /delivery: the store pages never load it
export default function DeliveryRootLayout({ children }: { children: React.ReactNode }) {
  return <DeliveryAuthProvider>{children}</DeliveryAuthProvider>;
}