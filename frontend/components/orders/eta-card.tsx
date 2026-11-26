"use client";

import { ClockIcon } from "lucide-react";
import { useFormat, useT } from "@/components/i18n/i18n-provider";
import { formatEtaRange } from "@/lib/eta";
import type { DeliveryEta } from "@/types";

function EtaShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card flex items-start gap-3 p-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700">
        <ClockIcon className="size-5" />
      </span>
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        <div className="mt-1 text-sm text-ink-soft">{children}</div>
      </div>
    </section>
  );
}

export default function EtaCard({ eta }: { eta: DeliveryEta | null }) {
  const t = useT();
  const format = useFormat();

  if (!eta) {
    return (
      <EtaShell title={t("eta.onTheWay")}>
        <p>{t("eta.noLocation")}</p>
      </EtaShell>
    );
  }

  if (eta.minutes === 0) {
    return (
      <EtaShell title={t("eta.aboutToArrive")}>
        <p>{t("eta.haveCode")}</p>
      </EtaShell>
    );
  }

  return (
    <EtaShell title={t("eta.arriving", { time: formatEtaRange(eta, t, format) })}>
      <p>{t("eta.estimate", { km: format.number(eta.distanceKm) })}</p>
      <p className="mt-1 text-xs text-ink-muted">
        {t("eta.updatedAt", { time: format.time(eta.locationUpdatedAt) })}
      </p>
    </EtaShell>
  );
}