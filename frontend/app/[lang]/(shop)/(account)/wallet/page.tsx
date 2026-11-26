import type { Metadata } from "next";
import WalletView from "@/components/account/wallet-view";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("accountPages.wallet") };
}

export default function WalletPage() {
  return <WalletView />;
}