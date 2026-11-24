"use client";

import { Loader2Icon } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";

export default function PageLoader() {
  const t = useT();

  return (
    <div
      className="flex min-h-[50vh] w-full items-center justify-center"
      role="status"
      aria-label={t("common.loading")}
    >
      <Loader2Icon className="size-8 animate-spin text-primary-700" />
    </div>
  );
}