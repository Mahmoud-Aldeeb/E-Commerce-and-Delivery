import type { Metadata } from "next";
import { ZapIcon } from "lucide-react";
import Breadcrumbs from "@/components/ui/breadcrumbs";
import ProductList from "@/components/product/product-list";
import { getI18n } from "@/lib/i18n/server";
import { getFlashDeals } from "@/lib/server/products";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("deals.title"), description: t("deals.description") };
}

export default async function DealsPage() {
  const [{ t }, deals] = await Promise.all([getI18n(), getFlashDeals()]);

  return (
    <div className="container-page py-6">
      <Breadcrumbs items={[{ label: t("deals.title") }]} />

      <header className="mb-8 flex items-center gap-4 rounded-card border border-primary-100 bg-primary-50 p-6 sm:p-8">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-700 text-white">
          <ZapIcon className="size-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("deals.title")}</h1>
          <p className="mt-1 text-sm text-ink-soft">{t("deals.text")}</p>
        </div>
      </header>

      <ProductList products={deals} eagerCount={5} emptyMessage={t("deals.empty")} />
    </div>
  );
}