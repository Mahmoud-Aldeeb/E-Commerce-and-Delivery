"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Loader2Icon } from "lucide-react";
import toast from "react-hot-toast";
import PasswordInput from "@/components/auth/password-input";
import { useT } from "@/components/i18n/i18n-provider";
import { useLocalizedRouter } from "@/components/i18n/use-localized-router";
import Logo from "@/components/layout/logo";
import LanguageSwitcher from "@/components/i18n/language-switcher";
import PageLoader from "@/components/ui/page-loader";
import { useDeliveryAuth } from "@/context/delivery-auth-context";
import { getErrorMessage } from "@/lib/api";

// Why the courier came back to this page (the address says it: ?reason=expired)
const REASONS = {
  expired: "delivery.reasonExpired",
  blocked: "delivery.reasonBlocked",
} as const;

export default function DeliveryLoginView() {
  const t = useT();
  // The localized router adds "/ar" to the address of the portal in the Arabic site
  const router = useLocalizedRouter();
  const reason = useSearchParams().get("reason");
  const { partner, login } = useDeliveryAuth();

  const [form, setForm] = useState({ email: "", password: "" });

  // Already signed in (or just signed in): go to the portal
  useEffect(() => {
    if (partner) router.replace("/delivery");
  }, [partner, router]);

  const signIn = useMutation({
    mutationFn: () => login(form.email.trim(), form.password),
    onSuccess: () => toast.success(t("delivery.signedIn")),
  });

  if (partner) return <PageLoader />;

  const reasonKey = reason === "expired" || reason === "blocked" ? REASONS[reason] : null;

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="absolute end-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <Logo />
          <p className="text-sm text-ink-soft">{t("delivery.portal")}</p>
        </div>

        <div className="card p-6">
          <h1 className="text-xl font-semibold">{t("nav.signIn")}</h1>
          <p className="mb-5 mt-1 text-sm text-ink-soft">{t("delivery.loginText")}</p>

          {reasonKey && !signIn.isError && (
            <p role="status" className="mb-4 rounded-control bg-warning-soft px-3 py-2 text-sm text-warning">
              {t(reasonKey)}
            </p>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              signIn.mutate();
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="partner-email" className="field-label">
                {t("auth.email")}
              </label>
              <input
                id="partner-email"
                type="email"
                dir="ltr"
                className="input"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                placeholder="partner@example.com"
                autoComplete="username"
                required
              />
            </div>

            <div>
              <label htmlFor="partner-password" className="field-label">
                {t("auth.password")}
              </label>
              <PasswordInput
                id="partner-password"
                value={form.password}
                onChange={(value) => setForm({ ...form, password: value })}
                autoComplete="current-password"
              />
            </div>

            {signIn.isError && (
              <p role="alert" className="rounded-control bg-danger-soft px-3 py-2 text-sm text-danger">
                {getErrorMessage(signIn.error)}
              </p>
            )}

            <button type="submit" disabled={signIn.isPending} className="btn btn-primary btn-lg w-full">
              {signIn.isPending && <Loader2Icon className="size-4 animate-spin" />}
              {t("nav.signIn")}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}