import { BadgeCheckIcon, MapPinIcon, ShieldCheckIcon, TruckIcon } from "lucide-react";
import { getStoreSettings } from "@/lib/server/settings";
import { getI18n } from "@/lib/i18n/server";

const ITEMS = [
  { id: "freeDelivery", icon: TruckIcon },
  { id: "liveTracking", icon: MapPinIcon },
  { id: "secureCheckout", icon: ShieldCheckIcon },
  { id: "verifiedDelivery", icon: BadgeCheckIcon },
] as const;

export default async function Features() {
  const { t, format } = await getI18n();
  const rates = await getStoreSettings();
  const amount = format.priceCompact(rates.freeDeliveryThreshold);

  return (
    <section aria-label={t("home.features.label")} className="py-6">
      <ul className="card grid grid-cols-2 gap-1 p-2 lg:grid-cols-4">
        {ITEMS.map((item) => (
          <li key={item.id} className="flex items-center gap-3 rounded-control p-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700">
              <item.icon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">{t(`home.features.${item.id}.title`)}</p>
              {/* Only the first text has an amount; the others ignore it */}
              <p className="text-xs text-ink-muted">{t(`home.features.${item.id}.desc`, { amount })}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}