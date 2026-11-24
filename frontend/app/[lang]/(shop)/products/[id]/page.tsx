import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductDetails from "@/components/product/product-details";
import ProductPageSkeleton from "@/components/product/product-page-skeleton";
import RelatedProducts from "@/components/product/related-products";
import Breadcrumbs from "@/components/ui/breadcrumbs";
import { categoryName, productDescription, productName } from "@/lib/i18n/content";
import { getI18n } from "@/lib/i18n/server";
import { getProduct } from "@/lib/server/products";
import { getCategoryList } from "@/lib/server/categories";
import { buildHref } from "@/lib/product-filters";
import { safely } from "@/lib/server/safely";
import ReviewsSection from "@/components/reviews/reviews-section";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [{ lang, t }, product] = await Promise.all([getI18n(), safely(() => getProduct(id))]);

  if (!product) return { title: t("productPage.notFound") };

  const name = productName(lang, product);
  const description = (
    productDescription(lang, product) || t("productPage.buyOnline", { name })
  ).slice(0, 160);

  return {
    title: name,
    description,
    openGraph: { title: name, description, images: [{ url: product.image }] },
  };
}

// The id comes from the URL (request-time data), so the product lives under Suspense
async function ProductContent({ params }: Props) {
  const { id } = await params;
  // A real failure (not a 404) is thrown here and handled by the error page.
  // The category list only gives the Arabic names: without it the English ones are shown
  const [{ lang, t }, categoryList, product] = await Promise.all([
    getI18n(),
    safely(getCategoryList),
    getProduct(id),
  ]);

  if (!product) notFound();

  const categories = categoryList ?? [];
  const name = productName(lang, product);
  const description = productDescription(lang, product);
  const categoryLabel = categoryName(lang, product.category, categories);

  // Structured data: lets Google show the price and availability in search results.
  // It carries the name and the description of the language of the page
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    image: [product.image, ...product.images],
    description: description ?? undefined,
    category: categoryLabel,
    // Real ratings now: they come from the verified reviews. A product with no review has none
    ...(product.rating && product.reviewCount
      ? {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: product.rating.toFixed(1),
          reviewCount: product.reviewCount,
        },
      }
      : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: product.price.toFixed(2),
      availability:
        (product.stock ?? 1) > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t("products.title"), href: "/products" },
          {
            label: categoryLabel,
            href: buildHref("/products", { category: product.category }),
          },
          { label: name },
        ]}
      />

      {/* The key resets the chosen size, colour and image when another product is opened */}
      <ProductDetails key={product.id} product={product} categoryLabel={categoryLabel} />

      <ReviewsSection productId={product.id} productName={product.name} />

      {/* Secondary content streams in by itself: it never delays the product above */}
      <Suspense fallback={null}>
        <RelatedProducts productId={product.id} category={product.category} />
      </Suspense>

      {/* "<" is escaped so a product name can never close the script tag */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <div className="container-page py-6 pb-28 lg:pb-10">
      <Suspense fallback={<ProductPageSkeleton />}>
        <ProductContent params={params} />
      </Suspense>
    </div>
  );
}