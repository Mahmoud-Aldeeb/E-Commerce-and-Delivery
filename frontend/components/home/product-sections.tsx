import SectionHeader from "@/components/ui/section-header";
import { getI18n } from "@/lib/i18n/server";
import { getFlashDeals, getPopularProducts } from "@/lib/server/products";
import ProductList from "../product/product-list";

// Both sections read data that the home page already prefetched on the server,
// so on the first render the products are there (no loading flash)

export async function FlashDealsSection() {
  const deals = await getFlashDeals();

  // No deals at the moment: hide the whole section instead of showing an empty box
  if (deals.length === 0) return null;

  const { t } = await getI18n();

  return (
    <section className="py-10">
      <SectionHeader
        title={t("home.deals.title")}
        subtitle={t("home.deals.subtitle")}
        href="/deals"
        linkLabel={t("home.deals.viewAll")}
      />
      <ProductList products={deals.slice(0, 5)} />
    </section>
  );
}

export async function PopularProductsSection() {
  const products = await getPopularProducts();
  const { t } = await getI18n();

  return (
    <section className="py-10">
      <SectionHeader
        title={t("home.popular.title")}
        subtitle={t("home.popular.subtitle")}
        href="/products"
      />
      <ProductList products={products} emptyMessage={t("home.popular.empty")} />
    </section>
  );
}