"use client";

import { TruckIcon, XIcon } from "lucide-react";
import { useFormat, useT } from "@/components/i18n/i18n-provider";
import { useStoreSettings } from "@/components/settings/store-settings-provider";
import { createLocalStore, useLocalStore } from "@/lib/local-store";

// Dismissed for the current browser session only
const dismissedStore = createLocalStore<boolean>({
  key: "banner_dismissed",
  fallback: false,
  parse: (raw) => raw === "true",
  serialize: String,
  storage: "session",
});

export default function AnnouncementBar() {
  const dismissed = useLocalStore(dismissedStore);
  const t = useT();
  const format = useFormat();
  const rates = useStoreSettings();

  if (dismissed) return null;

  return (
    <div className="relative border-b border-primary-100 bg-primary-50 text-primary-800">
      <div className="container-page flex items-center justify-center gap-2 py-2 pe-10 text-xs font-medium sm:text-sm">
        <TruckIcon className="size-4 shrink-0" />
        <span>
          {t("announcement.freeDelivery", {
            amount: format.priceCompact(rates.freeDeliveryThreshold),
          })}
        </span>
      </div>
      <button
        onClick={() => dismissedStore.set(true)}
        className="absolute end-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 transition-colors hover:bg-primary-100"
        aria-label={t("announcement.dismiss")}
      >
        <XIcon className="size-3.5" />
      </button>
    </div>
  );
}