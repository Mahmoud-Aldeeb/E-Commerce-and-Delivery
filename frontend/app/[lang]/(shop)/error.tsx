"use client";

import { TriangleAlertIcon } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";

export default function ShopError({ reset }: { reset: () => void }) {
  const t = useT();

  return (
    <section className="container-page flex min-h-[50vh] flex-col items-center justify-center text-center">
      <TriangleAlertIcon className="mb-4 size-12 text-warning" />
      <h1 className="text-2xl font-bold tracking-tight">{t("error.title")}</h1>
      <p className="mt-2 max-w-md text-ink-soft">{t("error.text")}</p>
      <button onClick={reset} className="btn btn-primary mt-6">
        {t("error.retry")}
      </button>
    </section>
  );
}