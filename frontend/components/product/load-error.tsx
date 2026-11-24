"use client";

import { useRouter } from "next/navigation";
import { TriangleAlertIcon } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";

// `message` comes from the page, already in its language
export default function LoadError({ message }: { message: string }) {
  const router = useRouter();
  const t = useT();

  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-10 text-center">
      <TriangleAlertIcon className="size-8 text-warning" />
      <p className="font-medium">{message}</p>
      <button onClick={() => router.refresh()} className="btn btn-secondary btn-sm">
        {t("error.retry")}
      </button>
    </div>
  );
}