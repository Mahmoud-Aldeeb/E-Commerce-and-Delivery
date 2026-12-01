import type { Metadata } from "next";
import { DemoNotice, InfoList, InfoPage, InfoSection } from "@/components/info/info-page";
import { siteConfig, storeInfo } from "@/config/site";
import { getAlternates } from "@/lib/i18n/alternates";
import { renderRich } from "@/lib/i18n/rich";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t("privacy.metaTitle"),
    description: t("privacy.metaDescription", { name: siteConfig.name }),
    alternates: await getAlternates("/privacy"),
  };
}

const link = "font-medium text-primary-700 hover:underline";

// The bold lead of an item is marked in the dictionary: <b>Your account:</b> ...
const bold = { b: (text: string) => <strong>{text}</strong> };

export default async function PrivacyPage() {
  const { t, format } = await getI18n();
  const name = siteConfig.name;
  const mail = {
    mail: (text: string) => <a href={`mailto:${text}`} dir="ltr" className={link}>{text}</a>,
  };

  return (
    <InfoPage
      title={t("privacy.title")}
      updated={format.date(storeInfo.legalUpdatedAt)}
      intro={t("privacy.intro", { name })}
    >
      <DemoNotice />

      <InfoSection title={t("privacy.sCollect")}>
        <InfoList
          items={[
            renderRich(t("privacy.c1"), bold),
            renderRich(t("privacy.c2"), bold),
            renderRich(t("privacy.c3"), bold),
            renderRich(t("privacy.c4"), bold),
            renderRich(t("privacy.c5"), bold),
            renderRich(t("privacy.c6"), bold),
            renderRich(t("privacy.c7"), bold),
          ]}
        />
      </InfoSection>

      <InfoSection title={t("privacy.sUse")}>
        <InfoList items={[t("privacy.u1"), t("privacy.u2"), t("privacy.u3"), t("privacy.u4")]} />
        <p>{t("privacy.useNote")}</p>
      </InfoSection>

      <InfoSection title={t("privacy.sOthers")}>
        <p>{t("privacy.othersIntro")}</p>
        <InfoList
          items={[
            renderRich(t("privacy.o1"), bold),
            renderRich(t("privacy.o2"), bold),
            renderRich(t("privacy.o3"), bold),
            renderRich(t("privacy.o4"), bold),
            renderRich(t("privacy.o5"), bold),
            renderRich(t("privacy.o6"), bold),
            renderRich(t("privacy.o7"), bold),
            renderRich(t("privacy.o8"), bold),
            renderRich(t("privacy.o9"), bold),
          ]}
        />
      </InfoSection>

      <InfoSection title={t("privacy.sChoices")}>
        <InfoList
          items={[
            t("privacy.ch1"),
            t("privacy.ch2"),
            renderRich(t("privacy.ch3", { email: storeInfo.email }), mail),
          ]}
        />
      </InfoSection>

      <InfoSection title={t("privacy.sSecurity")}>
        <p>{t("privacy.security")}</p>
      </InfoSection>

      <InfoSection title={t("privacy.sChangesContact")}>
        <p>{renderRich(t("privacy.changesContact", { email: storeInfo.email }), mail)}</p>
      </InfoSection>
    </InfoPage>
  );
}