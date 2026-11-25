import type { Metadata } from "next";
import ResetPasswordForm from "@/components/auth/reset-password-form";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t("authPages.reset"),
    robots: { index: false },
    // The link carries a secret token: never hand the address to other sites
    referrer: "no-referrer",
  };
}

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}