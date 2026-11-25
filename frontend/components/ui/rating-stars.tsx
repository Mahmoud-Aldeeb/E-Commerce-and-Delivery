"use client";

import { StarIcon } from "lucide-react";
import { useFormat, useT } from "@/components/i18n/i18n-provider";

export default function RatingStars({ rating }: { rating: number }) {
  const t = useT();
  const format = useFormat();
  const filled = Math.round(rating);

  return (
    <span
      className="flex items-center gap-0.5"
      role="img"
      aria-label={t("reviews.rated", { rating: format.rating(rating) })}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          className={`size-4 ${star <= filled ? "fill-amber-400 text-amber-400" : "text-line-strong"}`}
        />
      ))}
    </span>
  );
}