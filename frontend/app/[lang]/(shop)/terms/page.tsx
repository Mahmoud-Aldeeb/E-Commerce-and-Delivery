import type { Metadata } from "next";
import { DemoNotice, InfoList, InfoPage, InfoSection } from "@/components/info/info-page";
import { siteConfig, storeInfo } from "@/config/site";
import { getAlternates } from "@/lib/i18n/alternates";
import { cityList, isolate } from "@/lib/i18n/content";
import { renderRich } from "@/lib/i18n/rich";
import { getI18n } from "@/lib/i18n/server";
import { getStoreSettings } from "@/lib/server/settings";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t("terms.metaTitle"),
    description: t("terms.metaDescription", { name: siteConfig.name }),
    alternates: await getAlternates("/terms"),
  };
}

const link = "font-medium text-primary-700 hover:underline";

export default async function TermsPage() {
  const { lang, t, format } = await getI18n();
  const name = siteConfig.name;
  const rates = await getStoreSettings();

  return (
    <InfoPage
      title={t("terms.title")}
      updated={format.date(storeInfo.legalUpdatedAt)}
      intro={t("terms.intro", { name })}
    >
      <DemoNotice />

      <InfoSection title={t("terms.sAbout")}>
        <p>{t("terms.about", { name, address: t("store.address") })}</p>
      </InfoSection>

      <InfoSection title={t("terms.sAccount")}>
        <InfoList items={[t("terms.account1"), t("terms.account2"), t("terms.account3")]} />
      </InfoSection>

      <InfoSection title={t("terms.sPrices")}>
        <InfoList
          items={[
            t("terms.prices1"),
            t("terms.prices2", {
              tax: format.percent(rates.taxRatePercent),
              fee: format.price(rates.deliveryFee),
              threshold: format.price(rates.freeDeliveryThreshold),
            }),
            t("terms.prices3"),
            t("terms.prices4"),
          ]}
        />
      </InfoSection>

      <InfoSection title={t("terms.sOrders")}>
        <InfoList
          items={[t("terms.orders1"), t("terms.orders2"), t("terms.orders3"), t("terms.orders4")]}
        />
      </InfoSection>

      <InfoSection title={t("terms.sWallet")}>
        <InfoList items={[t("terms.wallet1"), t("terms.wallet2"), t("terms.wallet3")]} />
      </InfoSection>

      <InfoSection title={t("terms.sDelivery")}>
        <InfoList
          items={[
            t("terms.delivery1", { cities: cityList(storeInfo.deliveryCities, lang) }),
            t("terms.delivery2", { hours: format.number(storeInfo.deliveryHours) }),
            t("terms.delivery3"),
            t("terms.delivery4"),
          ]}
        />
      </InfoSection>

      <InfoSection title={t("terms.sCancel")}>
        <InfoList
          items={[
            t("terms.cancel1"),
            t("terms.cancel2"),
            t("terms.cancel3"),
            // An email and a phone number keep their own direction inside an Arabic sentence
            t("terms.cancel4", { email: isolate(storeInfo.email), phone: isolate(storeInfo.phone) }),
          ]}
        />
      </InfoSection>

      <InfoSection title={t("terms.sReturns")}>
        <InfoList
          items={[
            t("terms.returns1", { days: format.number(storeInfo.returnDays) }),
            t("terms.returns2"),
            t("terms.returns3"),
            t("terms.returns4"),
            t("terms.returns5"),
            t("terms.returns6"),
            t("terms.returns7"),
          ]}
        />
      </InfoSection>

      <InfoSection title={t("terms.sReviews")}>
        <InfoList
          items={[t("terms.reviews1"), t("terms.reviews2"), t("terms.reviews3"), t("terms.reviews4")]}
        />
      </InfoSection>

      <InfoSection title={t("terms.sUsing")}>
        <p>{t("terms.using")}</p>
      </InfoSection>

      <InfoSection title={t("terms.sChanges")}>
        <p>{t("terms.changes")}</p>
      </InfoSection>

      <InfoSection title={t("terms.sContact")}>
        <p>
          {renderRich(
            t("terms.contact", {
              email: storeInfo.email,
              phone: storeInfo.phone,
              replyHours: t("store.replyHours"),
            }),
            {
              mail: (text) => <a href={`mailto:${text}`} dir="ltr" className={link}>{text}</a>,
              tel: (text) => <a href={storeInfo.phoneHref} dir="ltr" className={link}>{text}</a>,
            },
          )}
        </p>
      </InfoSection>
    </InfoPage>
  );
}