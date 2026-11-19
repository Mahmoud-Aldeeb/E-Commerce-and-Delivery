import Link from "@/components/i18n/link";
import SectionHeader from "@/components/ui/section-header";
import { localized } from "@/lib/i18n/content";
import { getI18n } from "@/lib/i18n/server";
import { buildHref } from "@/lib/product-filters";
import { getCategoryList } from "@/lib/server/categories";
import { safely } from "@/lib/server/safely";

export default async function Categories() {
  const categories = (await safely(getCategoryList)) ?? [];

  // Secondary content: show nothing when it failed or when there are no categories yet
  if (categories.length === 0) return null;

  const { lang, t } = await getI18n();

  return (
    <section className="py-10">
      <SectionHeader title={t("home.categories.title")} subtitle={t("home.categories.subtitle")} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
        {categories.map((category) => (
          <Link
            key={category.name}
            // The English name is the key of the filter, in both languages
            href={buildHref("/products", { category: category.name })}
            className="card flex items-center justify-center p-4 text-center text-sm font-medium leading-tight transition-colors hover:border-primary-600 hover:text-primary-700"
          >
            {localized(lang, category.name, category.nameAr)}
          </Link>
        ))}
      </div>
    </section>
  );
}