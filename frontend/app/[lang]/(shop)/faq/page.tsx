import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Faq, InfoPage } from "@/components/info/info-page";
import { storeInfo } from "@/config/site";
import { getAlternates } from "@/lib/i18n/alternates";
import { cityList } from "@/lib/i18n/content";
import { renderRich } from "@/lib/i18n/rich";
import { getI18n } from "@/lib/i18n/server";
import { getStoreSettings } from "@/lib/server/settings";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t("faq.metaTitle"),
    description: t("faq.metaDescription"),
    alternates: await getAlternates("/faq"),
  };
}

const link = "font-medium text-primary-700 hover:underline";

export default async function FaqPage() {
  const { lang, t, format } = await getI18n();
  const rates = await getStoreSettings();
  // The links inside the answers: the dictionary marks them, for example <wallet>My wallet</wallet>
  const links = {
    wallet: (text: string) => <Link href="/wallet" className={link}>{text}</Link>,
    orders: (text: string) => <Link href="/orders" className={link}>{text}</Link>,
    account: (text: string) => <Link href="/account" className={link}>{text}</Link>,
    contact: (text: string) => <Link href="/contact" className={link}>{text}</Link>,
    mail: (text: string) => <a href={`mailto:${text}`} dir="ltr" className={link}>{text}</a>,
  };

  return (
    <InfoPage title={t("faq.title")} intro={t("faq.intro")}>
      <div className="space-y-3">
        <Faq question={t("faq.q1")}>
          {t("faq.a1", {
            cities: cityList(storeInfo.deliveryCities, lang),
            hours: format.number(storeInfo.deliveryHours),
          })}
        </Faq>
        <Faq question={t("faq.q2")}>
          {t("faq.a2", {
            fee: format.price(rates.deliveryFee),
            threshold: format.price(rates.freeDeliveryThreshold),
            tax: format.percent(rates.taxRatePercent),
          })}
        </Faq>
        <Faq question={t("faq.q3")}>{t("faq.a3")}</Faq>
        <Faq question={t("faq.q4")}>{renderRich(t("faq.a4"), links)}</Faq>
        <Faq question={t("faq.q5")}>{t("faq.a5")}</Faq>
        <Faq question={t("faq.q6")}>{t("faq.a6")}</Faq>
        <Faq question={t("faq.q7")}>{t("faq.a7")}</Faq>
        <Faq question={t("faq.q8")}>{renderRich(t("faq.a8"), links)}</Faq>
        <Faq question={t("faq.q9")}>{t("faq.a9")}</Faq>
        <Faq question={t("faq.q10")}>{t("faq.a10")}</Faq>
        <Faq question={t("faq.q11")}>{t("faq.a11")}</Faq>
        <Faq question={t("faq.q12")}>{t("faq.a12")}</Faq>
        <Faq question={t("faq.q13")}>{t("faq.a13")}</Faq>
        <Faq question={t("faq.q14")}>{t("faq.a14")}</Faq>
        <Faq question={t("faq.q15")}>{t("faq.a15", { days: format.number(storeInfo.returnDays) })}</Faq>
        <Faq question={t("faq.q16")}>{t("faq.a16")}</Faq>
        <Faq question={t("faq.q17")}>{t("faq.a17")}</Faq>
        <Faq question={t("faq.q18")}>{renderRich(t("faq.a18"), links)}</Faq>
        <Faq question={t("faq.q19")}>
          {renderRich(
            t("faq.a19", { email: storeInfo.email, replyHours: t("store.replyHours") }),
            links,
          )}
        </Faq>
      </div>
    </InfoPage>
  );
}