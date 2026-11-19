import AnnouncementBar from "@/components/layout/announcement-bar";
import CartSidebar from "@/components/layout/cart-sidebar";
import Footer from "@/components/layout/footer";
import Navbar from "@/components/layout/navbar";
import { CategoryLabelsProvider } from "@/components/i18n/category-labels";
import { getCategoryList } from "@/lib/server/categories";
import { safely } from "@/lib/server/safely";

// Every page inside the (shop) group gets the announcement bar, header, footer and cart drawer
export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  // A failed load only hides the categories of the header: the page itself still works
  const categories = (await safely(getCategoryList)) ?? [];

  // The Arabic name of each category, by its English name (the key of filters and links)
  const labels = Object.fromEntries(
    categories.flatMap((category): [string, string][] =>
      category.nameAr ? [[category.name, category.nameAr]] : [],
    ),
  );

  return (
    <CategoryLabelsProvider labels={labels}>
      <div className="flex min-h-screen flex-col">
        <AnnouncementBar />
        <Navbar categories={categories.map((category) => category.name)} />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartSidebar />
      </div>
    </CategoryLabelsProvider>
  );
}