"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { RETURN_STATUS_BADGE, RETURN_STATUS_KEYS } from "@/lib/returns";
import type { ReturnStatus } from "@/types";

export default function ReturnStatusBadge({
  status,
  className = "",
}: {
  status: ReturnStatus;
  className?: string;
}) {
  const t = useT();

  return <span className={`badge ${RETURN_STATUS_BADGE[status]} ${className}`}>{t(RETURN_STATUS_KEYS[status])}</span>;
}