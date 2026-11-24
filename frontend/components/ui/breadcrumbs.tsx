import Link from "@/components/i18n/link";
import { ChevronRightIcon, HomeIcon } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";

interface Crumb {
  label: string;
  href?: string;
}

export default async function Breadcrumbs({ items }: { items: Crumb[] }) {
  const { t } = await getI18n();

  return (
    <nav aria-label={t("breadcrumb.label")} className="mb-5">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-muted">
        <li>
          <Link href="/" aria-label={t("breadcrumb.home")} className="transition-colors hover:text-ink">
            <HomeIcon className="size-4" />
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              <ChevronRightIcon className="size-3.5 rtl:rotate-180" />
              {item.href && !isLast ? (
                <Link href={item.href} className="transition-colors hover:text-ink">
                  {item.label}
                </Link>
              ) : (
                <span aria-current="page" className="max-w-56 truncate font-medium text-ink">
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}