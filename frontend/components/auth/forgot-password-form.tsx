"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Loader2Icon, MailIcon } from "lucide-react";
import AuthShell from "@/components/auth/auth-shell";
import { useT } from "@/components/i18n/i18n-provider";
import api, { getErrorMessage } from "@/lib/api";

export default function ForgotPasswordForm() {
  const t = useT();
  const [email, setEmail] = useState("");

  const request = useMutation({
    mutationFn: (value: string) => api.post("/auth/forgot-password", { email: value }),
  });

  // The API answers the same way for every email, so this text never says "we found you"
  if (request.isSuccess) {
    return (
      <AuthShell title={t("auth.checkEmailTitle")}>
        <div className="flex items-start gap-3 rounded-control bg-canvas p-3 text-sm text-ink-soft">
          <MailIcon className="mt-0.5 size-4 shrink-0 text-primary-700" />
          <div>
            {/* The address is Latin: on its own line it never mixes with the Arabic sentence */}
            <p dir="ltr" className="text-start font-medium text-ink">{email.trim()}</p>
            <p className="mt-1">{t("auth.checkEmailText")}</p>
          </div>
        </div>
        <button onClick={() => request.reset()} className="btn btn-secondary mt-4 w-full">
          {t("auth.useAnotherEmail")}
        </button>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={t("auth.forgotTitle")} description={t("auth.forgotText")}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          request.mutate(email.trim());
        }}
        className="space-y-4"
      >
        <div>
          <label htmlFor="email" className="field-label">
            {t("auth.email")}
          </label>
          <input
            id="email"
            type="email"
            dir="ltr"
            className="input"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </div>

        {request.isError && (
          <p role="alert" className="rounded-control bg-danger-soft px-3 py-2 text-sm text-danger">
            {getErrorMessage(request.error)}
          </p>
        )}

        <button type="submit" disabled={request.isPending} className="btn btn-primary btn-lg w-full">
          {request.isPending && <Loader2Icon className="size-4 animate-spin" />}
          {t("auth.sendLink")}
        </button>
      </form>
    </AuthShell>
  );
}