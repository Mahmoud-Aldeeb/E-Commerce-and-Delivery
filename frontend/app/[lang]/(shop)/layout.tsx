import AnnouncementBar from "@/components/layout/announcement-bar";
import CartSidebar from "@/components/layout/cart-sidebar";
import Footer from "@/components/layout/footer";
import Navbar from "@/components/layout/navbar";
import { CategoryLabelsProvider } from "@/components/i18n/category-labels";
import LoadError from "@/components/product/load-error";
import StoreSettingsProvider from "@/components/settings/store-settings-provider";
import { getI18n } from "@/lib/i18n/server";
import { getCategoryList } from "@/lib/server/categories";
import { safely } from "@/lib/server/safely";
import { getStoreSettings } from "@/lib/server/settings";

// Every page inside the (shop) group gets the announcement bar, header, footer and cart drawer
export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  // A failed load only hides the categories of the header: the page itself still works
  const [categoryList, settings, { t }] = await Promise.all([
    safely(getCategoryList),
    safely(getStoreSettings),
    getI18n(),
  ]);
  const categories = categoryList ?? [];

  // The Arabic name of each category, by its English name (the key of filters and links)
  const labels = Object.fromEntries(
    categories.flatMap((category): [string, string][] =>
      category.nameAr ? [[category.name, category.nameAr]] : [],
    ),
  );
  const names = categories.map((category) => category.name);

  return (
    <CategoryLabelsProvider labels={labels}>
      <div className="flex min-h-screen flex-col">
        {settings ? (
          // The prices, the cart and the checkout all read the store settings from here
          <StoreSettingsProvider initial={settings}>
            <AnnouncementBar />
            <Navbar categories={names} />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartSidebar />
          </StoreSettingsProvider>
        ) : (
          // Without the delivery fee and the tax no price can be shown: the pages say so instead of guessing
          <>
            <Navbar categories={names} />
            <main className="flex-1">
              <div className="container-page py-6">
                <LoadError message={t("products.loadError")} />
              </div>
            </main>
            <Footer />
          </>
        )}
      </div>
    </CategoryLabelsProvider>
  );
}