"use client";

import Link from "@/components/i18n/link";
import { ShoppingBagIcon } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import { siteConfig } from "@/config/site";

export default function Logo({ className = "" }: { className?: string }) {
  const t = useT();

  return (
    <Link
      href="/"
      className={`flex shrink-0 items-center gap-2 ${className}`}
      aria-label={t("common.homeOf", { name: siteConfig.name })}
    >
      <span className="flex size-8 items-center justify-center rounded-control bg-primary-700 text-white">
        <ShoppingBagIcon className="size-4" />
      </span>
      <span className="text-lg font-bold tracking-tight text-ink">{siteConfig.name}</span>
    </Link>
  );
}