"use client";

import { useEffect, useState } from "react";
import Link from "@/components/i18n/link";
import { useMutation } from "@tanstack/react-query";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { ArrowLeftIcon, Loader2Icon } from "lucide-react";
import toast from "react-hot-toast";
import PasswordInput from "@/components/auth/password-input";
import { useLang, useT } from "@/components/i18n/i18n-provider";
import { useLocalizedRouter } from "@/components/i18n/use-localized-router";
import Logo from "@/components/layout/logo";
import PageLoader from "@/components/ui/page-loader";
import { useAuth } from "@/context/auth-context";
import { getErrorMessage } from "@/lib/api";
import { stripLang } from "@/lib/i18n/config";

type Mode = "login" | "register";

// Inlined at build time. Without it the Google button is simply not shown
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

// Only follow redirects to pages of this site (this blocks https://evil.com and //evil.com),
// and never send the user back to the login page itself (in any language)
function safeRedirect(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || stripLang(value).startsWith("/login")) {
    return "/";
  }
  return value;
}

const readRedirect = () =>
  safeRedirect(new URLSearchParams(window.location.search).get("redirect"));

export default function LoginPage() {
  const router = useLocalizedRouter();
  const t = useT();
  const lang = useLang();
  const { user, login, register, loginWithGoogle } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  // As soon as there is a signed-in user (after the form, or if they were already
  // signed in) leave this page
  useEffect(() => {
    if (user) router.replace(readRedirect());
  }, [user, router]);

  const auth = useMutation({
    mutationFn: () =>
      mode === "login"
        ? login(form.email.trim(), form.password)
        : register(form.name.trim(), form.email.trim(), form.password),
    onSuccess: () =>
      toast.success(mode === "login" ? t("auth.welcomeToast") : t("auth.accountReady")),
  });

  const googleAuth = useMutation({
    mutationFn: (idToken: string) => loginWithGoogle(idToken),
    onSuccess: ({ passwordRemoved }) => {
      toast.success(t("auth.welcome"));
      // The user must know why the old password stopped working
      if (passwordRemoved) {
        toast(t("auth.googleLinked"), { id: "password-removed", duration: 8000 });
      }
    },
  });

  if (user) return <PageLoader />;

  const isRegister = mode === "register";
  const busy = auth.isPending || googleAuth.isPending;
  // Only one of the two can have failed at a time: each new attempt resets the other
  const failure = auth.isError ? auth.error : googleAuth.isError ? googleAuth.error : null;

  function switchMode(next: Mode) {
    setMode(next);
    auth.reset(); // the error of one form does not belong to the other
    googleAuth.reset();
  }

  const setField = (name: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [name]: value }));

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <Logo />
          <p className="text-sm text-ink-soft">{t("auth.tagline")}</p>
        </div>

        <div className="card p-6">
          {/* Sign in / Create account */}
          <div
            className="mb-6 grid grid-cols-2 rounded-control bg-canvas p-1"
            role="group"
            aria-label={t("auth.modeLabel")}
          >
            {(["login", "register"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => switchMode(option)}
                aria-pressed={mode === option}
                className={`rounded-md py-2 text-sm font-medium transition-colors ${mode === option
                  ? "bg-surface text-ink shadow-card"
                  : "text-ink-muted hover:text-ink"
                  }`}
              >
                {option === "login" ? t("nav.signIn") : t("auth.createAccount")}
              </button>
            ))}
          </div>

          <h1 className="mb-1 text-xl font-semibold">
            {isRegister ? t("auth.createTitle") : t("auth.welcomeBack")}
          </h1>
          <p className="mb-5 text-sm text-ink-soft">
            {isRegister ? t("auth.createText") : t("auth.signInText")}
          </p>

          {GOOGLE_CLIENT_ID && (
            <>
              {/* The provider lives here, not in providers.tsx: Google's script loads only on this page */}
              <div className={`flex justify-center ${busy ? "pointer-events-none opacity-60" : ""}`}>
                <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                  <GoogleLogin
                    text={isRegister ? "signup_with" : "signin_with"}
                    shape="rectangular"
                    onSuccess={(response) => {
                      auth.reset();
                      if (response.credential) googleAuth.mutate(response.credential);
                    }}
                    onError={() => toast.error(t("auth.googleFailed"))}
                  />
                </GoogleOAuthProvider>
              </div>

              <div className="my-5 flex items-center gap-3 text-xs text-ink-muted">
                <span className="h-px flex-1 bg-line" />
                {t("auth.or")}
                <span className="h-px flex-1 bg-line" />
              </div>
            </>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              googleAuth.reset();
              auth.mutate();
            }}
            className="space-y-4"
          >
            {isRegister && (
              <div>
                <label htmlFor="name" className="field-label">
                  {t("auth.fullName")}
                </label>
                <input
                  id="name"
                  className="input"
                  value={form.name}
                  onChange={(event) => setField("name", event.target.value)}
                  autoComplete="name"
                  required
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="field-label">
                {t("auth.email")}
              </label>
              <input
                id="email"
                type="email"
                dir="ltr"
                className="input"
                value={form.email}
                onChange={(event) => setField("email", event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="field-label">
                  {t("auth.password")}
                </label>
                {!isRegister && (
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-primary-700 transition-colors hover:text-primary-800"
                  >
                    {t("auth.forgot")}
                  </Link>
                )}
              </div>
              <PasswordInput
                id="password"
                value={form.password}
                onChange={(value) => setField("password", value)}
                autoComplete={isRegister ? "new-password" : "current-password"}
                minLength={isRegister ? 6 : undefined}
              />
              {isRegister && <p className="mt-1 text-xs text-ink-muted">{t("auth.minChars")}</p>}
            </div>

            {failure && (
              <p role="alert" className="rounded-control bg-danger-soft px-3 py-2 text-sm text-danger">
                {getErrorMessage(failure)}
              </p>
            )}

            <button type="submit" disabled={busy} className="btn btn-primary btn-lg w-full">
              {busy && <Loader2Icon className="size-4 animate-spin" />}
              {isRegister ? t("auth.createAccount") : t("nav.signIn")}
            </button>
          </form>
        </div>

        <Link
          href="/"
          className="mt-6 flex items-center justify-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeftIcon className="size-4 rtl:rotate-180" /> {t("auth.backToStore")}
        </Link>
      </div>
    </main>
  );
}