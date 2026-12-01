"use client";

import Image from "next/image";
import Link from "@/components/i18n/link";
import { ShoppingCartIcon, SlidersHorizontalIcon, StarIcon } from "lucide-react";
import { useFormat, useLang, useT } from "@/components/i18n/i18n-provider";
import { useCart } from "@/context/cart-context";
import { discountPercent } from "@/lib/format";
import { productName } from "@/lib/i18n/content";
import type { Product } from "@/types";
import FavoriteButton from "@/components/product/favorite-button";

const LOW_STOCK_LIMIT = 5;

interface ProductCardProps {
  product: Product;
  /** Load the image at once. Only for cards that are visible without scrolling */
  eager?: boolean;
}

export default function ProductCard({ product, eager = false }: ProductCardProps) {
  const { items, addToCart } = useCart();
  const lang = useLang();
  const t = useT();
  const format = useFormat();
  const name = productName(lang, product);

  // A product with sizes/colours is bought on its own page, by choosing one
  const hasOptions = product.variantCount > 0;

  // Every line of this product, in whatever option
  const inCart = items
    .filter((item) => item.product.id === product.id)
    .reduce((sum, item) => sum + item.quantity, 0);
  // For a product with options this is the TOTAL of its options: only "nothing left at all" is true to say
  const stock = product.stock;
  const outOfStock = stock !== null && stock <= 0;
  // The cart never holds more than the available stock (a product without options only)
  const atLimit = !hasOptions && stock !== null && inCart >= stock;
  const lowStock = !hasOptions && stock !== null && stock > 0 && stock <= LOW_STOCK_LIMIT;
  const discount = discountPercent(product.price, product.originalPrice);
  const hasRating = (product.rating ?? 0) > 0;

  return (
    <article className="card group relative flex h-full flex-col overflow-hidden transition-shadow hover:shadow-pop">
      {/* The image link is skipped by keyboard users: the title link below goes to the same page */}
      <Link
        href={`/products/${product.id}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-square bg-canvas"
      >
        <Image
          src={product.image}
          alt={name}
          fill
          loading={eager ? "eager" : "lazy"}
          // The first cards are the biggest thing a phone shows: ask for their images before the rest
          fetchPriority={eager ? "high" : undefined}
          sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {discount > 0 && !outOfStock && (
          // A minus sign and digits are read left to right, also inside an Arabic page
          <span dir="ltr" className="badge badge-danger absolute start-3 top-3">
            -{format.percent(discount)}
          </span>
        )}
        {outOfStock && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-surface/70">
            <span className="badge badge-neutral">{t("product.outOfStock")}</span>
          </span>
        )}
      </Link>

      {/* Outside the links: a button inside a link is not valid HTML */}
      <FavoriteButton
        productId={product.id}
        productName={name}
        className="absolute end-2 top-2 z-10 rounded-full bg-surface/90 shadow-card"
      />

      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link
          href={`/products/${product.id}`}
          className="line-clamp-2 min-h-10 text-sm font-medium transition-colors hover:text-primary-700"
        >
          {name}
        </Link>

        {hasRating && (
          <div className="flex items-center gap-1 text-xs text-ink-soft">
            <StarIcon className="size-3.5 fill-amber-400 text-amber-400" />
            <span className="font-medium">{format.rating(product.rating ?? 0)}</span>
            {(product.reviewCount ?? 0) > 0 && (
              <span className="text-ink-muted">({format.number(product.reviewCount ?? 0)})</span>
            )}
          </div>
        )}

        {lowStock && stock !== null && (
          <p className="text-xs font-medium text-warning">
            {t("product.onlyLeft", { count: format.number(stock) })}
          </p>
        )}

        {/* When both prices do not fit in a narrow card, the old price drops to the next line instead of being cut off */}
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
          <span className="text-lg font-bold">
            <bdi>{format.price(product.price)}</bdi>
          </span>
          {discount > 0 && (
            <span className="text-sm text-ink-muted line-through">
              <bdi>{format.price(product.originalPrice)}</bdi>
            </span>
          )}
        </div>

        {hasOptions && !outOfStock ? (
          <Link
            href={`/products/${product.id}`}
            className="btn btn-primary w-full"
            aria-label={t("product.chooseOptionsAria", { name })}
          >
            <SlidersHorizontalIcon className="size-4" />
            {t("product.chooseOptions")}
          </Link>
        ) : (
          <button
            onClick={() => addToCart(product)}
            disabled={outOfStock || atLimit}
            className="btn btn-primary w-full"
            aria-label={t("product.addToCartAria", { name })}
          >
            <ShoppingCartIcon className="size-4" />
            {outOfStock ? t("product.outOfStock") : atLimit ? t("product.maxInCart") : t("product.addToCart")}
          </button>
        )}
      </div>
    </article>
  );
}