import Link from "@/components/i18n/link";
import { ArrowRightIcon } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  href?: string;
  /** Defaults to "View all" in the language of the page */
  linkLabel?: string;
}

export default async function SectionHeader({
  title,
  subtitle,
  href,
  linkLabel,
}: SectionHeaderProps) {
  const { t } = await getI18n();

  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-700 transition-colors hover:text-primary-800"
        >
          {linkLabel ?? t("common.viewAll")} <ArrowRightIcon className="size-4 rtl:rotate-180" />
        </Link>
      )}
    </div>
  );
}