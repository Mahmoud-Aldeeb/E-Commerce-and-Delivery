"use client";

import { HeartIcon } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import { useLocalizedRouter } from "@/components/i18n/use-localized-router";
import { useAuth } from "@/context/auth-context";
import { useFavoriteIds, useToggleFavorite } from "@/lib/queries/favorites";

interface FavoriteButtonProps {
  productId: string;
  /** The name as it is shown on the page: it goes in the label of the button */
  productName: string;
  className?: string;
}

export default function FavoriteButton({ productId, productName, className = "" }: FavoriteButtonProps) {
  // The localized router adds "/ar" to the address of the sign-in page in the Arabic site
  const router = useLocalizedRouter();
  const t = useT();
  const { user, isReady } = useAuth();
  const { data: ids } = useFavoriteIds();
  const toggle = useToggleFavorite();

  const favorited = ids?.includes(productId) ?? false;

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    // The button may sit on a card that is a link: pressing it must not open the product
    event.preventDefault();
    event.stopPropagation();

    // A visitor is sent to sign in, and brought back to this page afterwards.
    // The address of the bar already has "/ar" when the site is Arabic, and the router does not add it twice
    if (!user) {
      const target = window.location.pathname + window.location.search;
      router.push(`/login?redirect=${encodeURIComponent(target)}`);
      return;
    }
    toggle.mutate({ productId, favorite: !favorited });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!isReady}
      aria-pressed={favorited}
      aria-label={
        favorited
          ? t("favorite.remove", { name: productName })
          : t("favorite.add", { name: productName })
      }
      className={`btn btn-ghost p-2 ${className}`}
    >
      <HeartIcon className={`size-5 ${favorited ? "fill-danger text-danger" : ""}`} />
    </button>
  );
}