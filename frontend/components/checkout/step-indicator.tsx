"use client";

import { CheckIcon } from "lucide-react";
import { useFormat, useT } from "@/components/i18n/i18n-provider";

export type Step = "address" | "payment" | "review";

const STEPS = [
  { key: "address", label: "checkout.stepAddress" },
  { key: "payment", label: "checkout.stepPayment" },
  { key: "review", label: "checkout.stepReview" },
] as const satisfies readonly { key: Step; label: string }[];

interface StepIndicatorProps {
  current: Step;
  /** A step can be opened only when everything before it is complete */
  reachable: Record<Step, boolean>;
  onSelect: (step: Step) => void;
}

export default function StepIndicator({ current, reachable, onSelect }: StepIndicatorProps) {
  const t = useT();
  const format = useFormat();
  const currentIndex = STEPS.findIndex((step) => step.key === current);

  return (
    <ol className="mb-6 flex items-center gap-2" aria-label={t("checkout.stepsLabel")}>
      {STEPS.map((step, index) => {
        const isCurrent = index === currentIndex;
        const isDone = index < currentIndex;

        return (
          <li key={step.key} className="flex flex-1 items-center gap-2 last:flex-none">
            <button
              onClick={() => onSelect(step.key)}
              disabled={!reachable[step.key]}
              aria-current={isCurrent ? "step" : undefined}
              className="flex items-center gap-2 rounded-control py-1 pe-1 text-sm font-medium transition-colors disabled:cursor-not-allowed"
            >
              <span
                className={`flex size-7 items-center justify-center rounded-full text-xs font-semibold ${isCurrent || isDone
                  ? "bg-primary-700 text-white"
                  : "bg-line text-ink-muted"
                  }`}
              >
                {isDone ? <CheckIcon className="size-4" /> : format.number(index + 1)}
              </span>
              <span className={isCurrent ? "text-ink" : "text-ink-muted"}>{t(step.label)}</span>
            </button>
            {index < STEPS.length - 1 && (
              <span className={`h-px flex-1 ${isDone ? "bg-primary-700" : "bg-line"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}