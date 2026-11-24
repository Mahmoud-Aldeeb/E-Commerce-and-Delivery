import ProductList from "@/components/product/product-list";
import SectionHeader from "@/components/ui/section-header";
import { categoryName } from "@/lib/i18n/content";
import { getI18n } from "@/lib/i18n/server";
import { buildHref } from "@/lib/product-filters";
import { getCategoryList } from "@/lib/server/categories";
import { getRelatedProducts } from "@/lib/server/products";
import { safely } from "@/lib/server/safely";

export default async function RelatedProducts({
  productId,
  category,
}: {
  productId: string;
  category: string;
}) {
  const [{ lang, t }, products, categories] = await Promise.all([
    getI18n(),
    safely(() => getRelatedProducts(category)),
    safely(getCategoryList),
  ]);

  // The current product is not a suggestion for itself
  const suggestions = (products ?? []).filter((product) => product.id !== productId).slice(0, 5);

  // Secondary content: show nothing when it failed or when there is nothing to show
  if (suggestions.length === 0) return null;

  return (
    <section className="mt-14">
      <SectionHeader
        title={t("related.title")}
        subtitle={t("related.subtitle", { category: categoryName(lang, category, categories ?? []) })}
        href={buildHref("/products", { category })}
      />
      <ProductList products={suggestions} />
    </section>
  );
}