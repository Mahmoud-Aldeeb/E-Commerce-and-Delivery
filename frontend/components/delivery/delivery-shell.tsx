"use client";

import { useEffect } from "react";
import { LogOutIcon } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import { useLocalizedRouter } from "@/components/i18n/use-localized-router";
import Logo from "@/components/layout/logo";
import LanguageSwitcher from "@/components/i18n/language-switcher";
import PageLoader from "@/components/ui/page-loader";
import { useDeliveryAuth } from "@/context/delivery-auth-context";
import { VEHICLE_KEYS } from "@/lib/orders";

// UX guard. The real protection is the API: it rejects any request without a valid partner token
export default function DeliveryShell({ children }: { children: React.ReactNode }) {
  const t = useT();
  const router = useLocalizedRouter();
  const { partner, isReady, logout } = useDeliveryAuth();

  useEffect(() => {
    if (isReady && !partner) router.replace("/delivery/login");
  }, [isReady, partner, router]);

  // Until the session is read (and while redirecting) show a loader, never the portal
  if (!isReady || !partner) return <PageLoader />;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-line bg-surface">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="badge badge-primary">{t("delivery.badge")}</span>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <div className="text-end leading-tight">
              <p className="text-sm font-medium">{partner.name}</p>
              <p className="text-xs text-ink-muted">{t(VEHICLE_KEYS[partner.vehicleType])}</p>
            </div>
            <button onClick={logout} className="btn btn-ghost p-2" aria-label={t("nav.signOut")}>
              <LogOutIcon className="size-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
    </div>
  );
}