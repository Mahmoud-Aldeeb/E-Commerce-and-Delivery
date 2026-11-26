import type { Metadata } from "next";
import AddressesView from "@/components/address/addresses-view";
import { getI18n } from "@/lib/i18n/server";

// Private page: keep it out of search engines
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("accountPages.addresses"), robots: { index: false } };
}

export default function AddressesPage() {
  return <AddressesView />;
}