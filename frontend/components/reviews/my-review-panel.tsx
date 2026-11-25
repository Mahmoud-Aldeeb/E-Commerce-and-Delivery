"use client";

import { useState } from "react";
import Link from "@/components/i18n/link";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { useFormat, useT } from "@/components/i18n/i18n-provider";
import ReviewForm from "@/components/reviews/review-form";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import RatingStars from "@/components/ui/rating-stars";
import { useAuth } from "@/context/auth-context";
import { useDeleteMyReview, useMyReviewState } from "@/lib/queries/reviews";

interface MyReviewPanelProps {
  productId: string;
  /** The name as it is shown on the page */
  productName: string;
}

export default function MyReviewPanel({ productId, productName }: MyReviewPanelProps) {
  const t = useT();
  const format = useFormat();
  const { user, isReady } = useAuth();
  const state = useMyReviewState(productId);
  const remove = useDeleteMyReview(productId);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // Until the saved session is read, nobody is told to sign in
  if (!isReady) return <div className="skeleton h-28 w-full" aria-busy="true" />;

  if (!user) {
    // The login page brings the customer back to the reviews of this product
    const redirect = encodeURIComponent(`/products/${productId}#reviews`);
    return (
      <div className="card p-5">
        <h3 className="text-sm font-semibold">{t("reviews.write")}</h3>
        <p className="mt-1 text-sm text-ink-soft">{t("reviews.signInToReview")}</p>
        <Link href={`/login?redirect=${redirect}`} className="btn btn-secondary btn-sm mt-3">
          {t("nav.signIn")}
        </Link>
      </div>
    );
  }

  if (state.isPending) return <div className="skeleton h-28 w-full" aria-busy="true" />;

  if (state.isError) {
    return (
      <div className="card p-5">
        <p className="text-sm text-ink-soft">{t("reviews.checkFailed")}</p>
        <button onClick={() => state.refetch()} className="btn btn-secondary btn-sm mt-3">
          {t("error.retry")}
        </button>
      </div>
    );
  }

  const { review, canReview } = state.data;

  if (review) {
    if (editing) {
      return (
        <div className="card p-5">
          <h3 className="mb-4 text-sm font-semibold">{t("reviews.editYours")}</h3>
          <ReviewForm
            productId={productId}
            existing={review}
            onDone={() => setEditing(false)}
            onCancel={() => setEditing(false)}
          />
        </div>
      );
    }

    return (
      <div className="card p-5">
        <h3 className="text-sm font-semibold">{t("reviews.yours")}</h3>
        <div className="mt-2">
          <RatingStars rating={review.rating} />
        </div>
        <p className="mt-1 text-xs text-ink-muted">{format.date(review.createdAt)}</p>
        {review.comment && (
          <p className="mt-3 whitespace-pre-line break-words text-sm text-ink-soft">
            {review.comment}
          </p>
        )}
        {review.isHidden && (
          <p role="status" className="mt-3 rounded-control bg-canvas px-3 py-2 text-xs text-ink-soft">
            {t("reviews.hidden")}
          </p>
        )}
        <div className="mt-4 flex gap-2">
          <button onClick={() => setEditing(true)} className="btn btn-secondary btn-sm">
            <PencilIcon className="size-4" /> {t("reviews.edit")}
          </button>
          <button
            onClick={() => setConfirmingDelete(true)}
            className="btn btn-ghost btn-sm hover:text-danger"
          >
            <Trash2Icon className="size-4" /> {t("reviews.delete")}
          </button>
        </div>

        {confirmingDelete && (
          <ConfirmDialog
            title={t("reviews.deleteTitle")}
            description={t("reviews.deleteText")}
            confirmLabel={t("reviews.deleteConfirm")}
            isPending={remove.isPending}
            onConfirm={() => remove.mutate(undefined, { onSettled: () => setConfirmingDelete(false) })}
            onCancel={() => setConfirmingDelete(false)}
          />
        )}
      </div>
    );
  }

  if (canReview) {
    return (
      <div className="card p-5">
        <h3 className="mb-4 text-sm font-semibold">{t("reviews.howWas", { name: productName })}</h3>
        <ReviewForm productId={productId} />
      </div>
    );
  }

  return (
    <div className="card p-5">
      <h3 className="text-sm font-semibold">{t("reviews.write")}</h3>
      <p className="mt-1 text-sm text-ink-soft">{t("reviews.onlyBuyers")}</p>
    </div>
  );
}