import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { MailIcon, MapPinIcon, PhoneIcon, type LucideIcon } from "lucide-react";
import { InfoPage, InfoSection } from "@/components/info/info-page";
import { storeInfo } from "@/config/site";
import { getAlternates } from "@/lib/i18n/alternates";
import { cityList } from "@/lib/i18n/content";
import { renderRich } from "@/lib/i18n/rich";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t("contact.metaTitle"),
    description: t("contact.metaDescription"),
    alternates: await getAlternates("/contact"),
  };
}

function ContactCard({
  icon: Icon,
  title,
  value,
  href,
}: {
  icon: LucideIcon;
  title: string;
  value: string;
  href?: string;
}) {
  return (
    <div className="card p-5">
      <span className="flex size-10 items-center justify-center rounded-full bg-primary-50 text-primary-700">
        <Icon className="size-5" />
      </span>
      <h2 className="mt-3 text-sm font-semibold">{title}</h2>
      {href ? (
        // An email and a phone number are read from left to right in every language
        <a href={href} dir="ltr" className="mt-1 block break-all text-start text-sm text-primary-700 hover:underline">
          {value}
        </a>
      ) : (
        <p className="mt-1 text-sm text-ink-soft">{value}</p>
      )}
    </div>
  );
}

export default async function ContactPage() {
  const { lang, t } = await getI18n();

  return (
    <InfoPage title={t("contact.title")} intro={t("contact.intro")}>
      <div className="grid gap-4 sm:grid-cols-3">
        <ContactCard icon={MailIcon} title={t("contact.email")} value={storeInfo.email} href={`mailto:${storeInfo.email}`} />
        <ContactCard icon={PhoneIcon} title={t("contact.phone")} value={storeInfo.phone} href={storeInfo.phoneHref} />
        <ContactCard icon={MapPinIcon} title={t("contact.basedIn")} value={t("store.address")} />
      </div>

      <InfoSection title={t("contact.replyHours")}>
        <p>{t("store.replyHours")}</p>
      </InfoSection>

      <InfoSection title={t("contact.deliverIn")}>
        <p>{cityList(storeInfo.deliveryCities, lang)}</p>
      </InfoSection>

      <InfoSection title={t("contact.beforeTitle")}>
        <p>
          {renderRich(t("contact.before"), {
            faq: (text) => (
              <Link href="/faq" className="font-medium text-primary-700 hover:underline">
                {text}
              </Link>
            ),
          })}
        </p>
      </InfoSection>
    </InfoPage>
  );
}