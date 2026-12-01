"use client";

import { useState } from "react";
import Link from "@/components/i18n/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowRightIcon, Loader2Icon, LogOutIcon, WalletIcon } from "lucide-react";
import toast from "react-hot-toast";
import PasswordInput from "@/components/auth/password-input";
import { useFormat, useT } from "@/components/i18n/i18n-provider";
import { useAuth } from "@/context/auth-context";
import { getErrorMessage } from "@/lib/api";
import { useSavePhone } from "@/lib/queries/profile";
import { walletBalanceOptions } from "@/lib/queries/wallet";
import type { User } from "@/types";

function ProfileCard({ user }: { user: User }) {
  const t = useT();
  // hasPassword is compared with `false` on purpose: a session saved before this field
  // existed has it undefined, and that user must not be told "you have no password"
  const methods: string[] = [];
  if (user.hasPassword !== false) methods.push(t("account.byEmail"));
  if (user.hasGoogle) methods.push(t("account.byGoogle"));

  return (
    <section className="card flex items-center gap-4 p-5">
      <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-700 text-xl font-semibold text-white">
        {user.name.charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0">
        <p className="truncate font-semibold">{user.name}</p>
        <p dir="ltr" className="truncate text-start text-sm text-ink-muted">{user.email}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {methods.map((method) => (
            <span key={method} className="badge bg-gray-100 text-gray-700">
              {method}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

// The balance of the store wallet and a link to its history. It is the same query as the checkout,
// so the number here is the one the customer is going to see there
function WalletCard() {
  const t = useT();
  const format = useFormat();
  const { data: balance, isPending } = useQuery(walletBalanceOptions());

  return (
    <section
      className="card flex flex-wrap items-center justify-between gap-4 p-5"
      aria-label={t("wallet.balanceLabel")}
    >
      <div className="flex items-center gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700">
          <WalletIcon className="size-6" />
        </span>
        <div>
          <p className="text-sm text-ink-muted">{t("wallet.balance")}</p>
          {isPending ? (
            <div className="skeleton mt-1 h-7 w-24" />
          ) : balance === undefined ? (
            // The query failed: say so, and the wallet page has the "try again" button
            <p className="text-sm text-danger">{t("wallet.loadError")}</p>
          ) : (
            <p className="text-2xl font-bold tracking-tight">
              <bdi>{format.price(balance)}</bdi>
            </p>
          )}
        </div>
      </div>
      <Link href="/wallet" className="btn btn-secondary btn-sm">
        {t("nav.myWallet")}
        <ArrowRightIcon className="size-4 rtl:-scale-x-100" />
      </Link>
    </section>
  );
}

function PhoneForm({ user }: { user: User }) {
  const t = useT();
  const [phone, setPhone] = useState(user.phone ?? "");
  // The same hook as the checkout: it also gives the saved session the new number
  const save = useSavePhone();

  const unchanged = phone.trim() === (user.phone ?? "");

  return (
    <section className="card p-5">
      <h2 className="text-sm font-semibold">{t("account.phoneTitle")}</h2>
      <p className="mt-1 text-xs text-ink-muted">{t("account.phoneHint")}</p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate(phone.trim());
        }}
        className="mt-4 flex gap-2"
      >
        <input
          type="tel"
          dir="ltr"
          className="input flex-1"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="+20 101 234 5678"
          autoComplete="tel"
          aria-label={t("account.phoneTitle")}
          required
        />
        <button type="submit" disabled={save.isPending || unchanged} className="btn btn-primary">
          {save.isPending && <Loader2Icon className="size-4 animate-spin" />}
          {t("account.save")}
        </button>
      </form>

      {save.isError && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {getErrorMessage(save.error)}
        </p>
      )}
    </section>
  );
}

function PasswordCard({ user }: { user: User }) {
  const t = useT();
  const { setPassword } = useAuth();
  const [password, setPasswordValue] = useState("");
  const [confirm, setConfirm] = useState("");

  const add = useMutation({
    mutationFn: () => setPassword(password),
    onSuccess: () => {
      setPasswordValue("");
      setConfirm("");
      toast.success(t("account.passwordAdded"));
    },
  });

  // A password already exists: changing it goes through the emailed link, which also
  // proves the person owns the email
  if (user.hasPassword !== false) {
    return (
      <section className="card p-5">
        <h2 className="text-sm font-semibold">{t("account.passwordTitle")}</h2>
        <p className="mt-1 text-sm text-ink-soft">{t("account.passwordText")}</p>
        <Link href="/forgot-password" className="btn btn-secondary btn-sm mt-3">
          {t("account.changePassword")}
        </Link>
      </section>
    );
  }

  const mismatch = confirm.length > 0 && confirm !== password;

  return (
    <section className="card p-5">
      <h2 className="text-sm font-semibold">{t("account.addPasswordTitle")}</h2>
      <p className="mt-1 text-sm text-ink-soft">{t("account.addPasswordText")}</p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (password !== confirm) return;
          add.mutate();
        }}
        className="mt-4 space-y-4"
      >
        <div>
          <label htmlFor="account-password" className="field-label">
            {t("auth.newPassword")}
          </label>
          <PasswordInput
            id="account-password"
            value={password}
            onChange={setPasswordValue}
            autoComplete="new-password"
            minLength={6}
          />
        </div>

        <div>
          <label htmlFor="account-confirm" className="field-label">
            {t("auth.confirmPassword")}
          </label>
          <PasswordInput
            id="account-confirm"
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
            minLength={6}
          />
          {mismatch && <p className="mt-1 text-xs text-danger">{t("auth.mismatch")}</p>}
        </div>

        {add.isError && (
          <p role="alert" className="rounded-control bg-danger-soft px-3 py-2 text-sm text-danger">
            {getErrorMessage(add.error)}
          </p>
        )}

        <button type="submit" disabled={add.isPending || mismatch} className="btn btn-primary">
          {add.isPending && <Loader2Icon className="size-4 animate-spin" />}
          {t("account.addPasswordButton")}
        </button>
      </form>
    </section>
  );
}

export default function AccountView() {
  const t = useT();
  const { user, logout } = useAuth();

  // RequireAuth does not render this page without a user: this only satisfies the types
  if (!user) return null;

  return (
    <div className="container-page max-w-3xl py-8">
      <h1 className="text-2xl font-bold tracking-tight">{t("nav.myAccount")}</h1>

      <div className="mt-6 space-y-6">
        <ProfileCard user={user} />
        <WalletCard />
        <PhoneForm user={user} />
        <PasswordCard user={user} />

        <section className="card flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="flex gap-4 text-sm font-medium text-primary-700">
            <Link href="/orders" className="hover:text-primary-800">
              {t("nav.myOrders")}
            </Link>
            <Link href="/addresses" className="hover:text-primary-800">
              {t("nav.addresses")}
            </Link>
          </div>
          <button onClick={logout} className="btn btn-secondary btn-sm hover:text-danger">
            <LogOutIcon className="size-4 rtl:rotate-180" /> {t("nav.signOut")}
          </button>
        </section>
      </div>
    </div>
  );
}