"use client";

import { useId, useState } from "react";
import { Loader2Icon } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import StarInput from "@/components/reviews/star-input";
import { useSaveReview, type MyReview } from "@/lib/queries/reviews";

const MAX_COMMENT = 1000; // the same limit as the API

interface ReviewFormProps {
  productId: string;
  /** Present = the customer edits his review */
  existing?: MyReview | null;
  onDone?: () => void;
  onCancel?: () => void;
}

export default function ReviewForm({ productId, existing, onDone, onCancel }: ReviewFormProps) {
  const t = useT();
  const save = useSaveReview(productId);
  const commentId = useId();
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (rating < 1) {
      setError(t("reviews.chooseRating"));
      return;
    }
    setError(null);
    save.mutate({ rating, comment }, { onSuccess: () => onDone?.() });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <StarInput
          value={rating}
          onChange={(value) => {
            setRating(value);
            setError(null);
          }}
          disabled={save.isPending}
        />
        {error && (
          <p role="alert" className="field-error">
            {error}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={commentId} className="field-label">
          {t("reviews.commentLabel")}
        </label>
        <textarea
          id={commentId}
          rows={4}
          maxLength={MAX_COMMENT}
          className="input"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder={t("reviews.commentPlaceholder")}
          disabled={save.isPending}
        />
        <p className="mt-1 text-end text-xs text-ink-muted">
          {comment.length}/{MAX_COMMENT}
        </p>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={save.isPending}
            className="btn btn-secondary btn-sm"
          >
            {t("reviews.cancel")}
          </button>
        )}
        <button type="submit" disabled={save.isPending} className="btn btn-primary btn-sm">
          {save.isPending && <Loader2Icon className="size-4 animate-spin" />}
          {existing ? t("reviews.saveChanges") : t("reviews.submit")}
        </button>
      </div>
    </form>
  );
}