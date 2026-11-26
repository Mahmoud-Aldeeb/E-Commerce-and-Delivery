import type { Formatter } from "@/lib/i18n/format";
import type { enClient } from "@/lib/i18n/messages/en.client";
import type { Translate } from "@/lib/i18n/translate";
import type { DeliveryEta } from "@/types";

type T = Translate<typeof enClient>;

// 45 -> "45 min", 75 -> "1 h 15 min", 120 -> "2 h". Each part has its own plural forms
export function formatDuration(minutes: number, t: T): string {
  if (minutes < 60) return t.plural("eta.minutes", minutes);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const hoursText = t.plural("eta.hours", hours);
  return rest === 0
    ? hoursText
    : t("eta.hoursAndMinutes", {
        hours: hoursText,
        minutes: t.plural("eta.minutes", rest),
      });
}

// "18-30 min", or "1 h to 1 h 30 min" when the wait is long
export function formatEtaRange(
  eta: Pick<DeliveryEta, "minMinutes" | "maxMinutes">,
  t: T,
  format: Formatter,
): string {
  if (eta.maxMinutes < 60) {
    return t("eta.rangeShort", {
      from: format.number(eta.minMinutes),
      to: format.number(eta.maxMinutes),
    });
  }
  return t("eta.rangeLong", {
    from: formatDuration(eta.minMinutes, t),
    to: formatDuration(eta.maxMinutes, t),
  });
}
