"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "@/components/i18n/link";
import NextLink from "next/link";
import {
  ChevronDownIcon,
  HeartIcon,
  LogOutIcon,
  MapPinIcon,
  MenuIcon,
  PackageIcon,
  SearchIcon,
  ShieldIcon,
  ShoppingCartIcon,
  UserIcon,
  WalletIcon,
  XIcon,
} from "lucide-react";
import { useCategoryLabel } from "@/components/i18n/category-labels";
import { useFormat, useT } from "@/components/i18n/i18n-provider";
import LanguageSwitcher from "@/components/i18n/language-switcher";
import { useLocalizedRouter } from "@/components/i18n/use-localized-router";
import Logo from "@/components/layout/logo";
import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import { SHOW_LANGUAGE_SWITCHER } from "@/lib/i18n/config";
import { buildHref } from "@/lib/product-filters";

const navLink =
  "rounded-control px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-canvas hover:text-ink";
const menuItem =
  "flex w-full items-center gap-3 px-4 py-2.5 text-sm text-ink-soft transition-colors hover:bg-canvas hover:text-ink";

function SearchForm({ className = "" }: { className?: string }) {
  const router = useLocalizedRouter();
  const t = useT();
  const inputId = useId();
  const [query, setQuery] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    router.push(`/search?q=${encodeURIComponent(term)}`);
    setQuery("");
  }

  return (
    <form onSubmit={handleSubmit} role="search" className={className}>
      <label htmlFor={inputId} className="sr-only">
        {t("nav.searchLabel")}
      </label>
      <div className="relative w-full">
        <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("nav.searchPlaceholder")}
          className="input ps-10"
        />
      </div>
    </form>
  );
}

function AccountMenu() {
  const { user, isReady, logout } = useAuth();
  const t = useT();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // While the menu is open: a click outside or the Escape key closes it
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Until the saved session is read, do not show "Sign in" to someone who is signed in
  if (!isReady) return <div className="skeleton size-9 rounded-full" />;

  if (!user) {
    return (
      <Link href="/login" className="btn btn-primary btn-sm">
        {t("nav.signIn")}
      </Link>
    );
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1.5 rounded-full p-1 transition-colors hover:bg-canvas"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("nav.accountMenu")}
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-primary-700 text-sm font-semibold text-white">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <ChevronDownIcon className="size-3.5 text-ink-muted" />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-fade-in absolute end-0 top-full z-50 mt-2 w-60 rounded-card border border-line bg-surface py-1 shadow-pop"
        >
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-sm font-semibold text-ink">
              <bdi>{user.name}</bdi>
            </p>
            <p className="truncate text-xs text-ink-muted">
              <bdi>{user.email}</bdi>
            </p>
          </div>
          <Link href="/account" role="menuitem" className={menuItem} onClick={() => setOpen(false)}>
            <UserIcon className="size-4" /> {t("nav.myAccount")}
          </Link>
          <Link href="/orders" role="menuitem" className={menuItem} onClick={() => setOpen(false)}>
            <PackageIcon className="size-4" /> {t("nav.myOrders")}
          </Link>
          <Link href="/wallet" role="menuitem" className={menuItem} onClick={() => setOpen(false)}>
            <WalletIcon className="size-4" /> {t("nav.myWallet")}
          </Link>
          <Link href="/favorites" role="menuitem" className={menuItem} onClick={() => setOpen(false)}>
            <HeartIcon className="size-4" /> {t("nav.favorites")}
          </Link>
          <Link href="/addresses" role="menuitem" className={menuItem} onClick={() => setOpen(false)}>
            <MapPinIcon className="size-4" /> {t("nav.addresses")}
          </Link>
          {/* {user.isAdmin && (
            // The admin area is English only and has no language in its address
            <Link href="/admin" role="menuitem" className={menuItem} onClick={() => setOpen(false)}>
              <ShieldIcon className="size-4" /> {t("nav.adminDashboard")}
            </Link>
          )} */}

          {user.isAdmin && (
            <NextLink
              href="/admin"
              role="menuitem"
              className={menuItem}
              onClick={() => setOpen(false)}
            >
              <ShieldIcon className="size-4" /> {t("nav.adminDashboard")}
            </NextLink>
          )}
          <div className="border-t border-line pt-1">
            <button
              role="menuitem"
              onClick={logout}
              className={`${menuItem} text-danger hover:bg-danger-soft hover:text-danger`}
            >
              <LogOutIcon className="size-4" /> {t("nav.signOut")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Navbar({ categories }: { categories: string[] }) {
  const { cartCount, setIsCartOpen } = useCart();
  const t = useT();
  const format = useFormat();
  const categoryLabel = useCategoryLabel();
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="container-page flex h-16 items-center gap-3 lg:gap-6">
        <button
          className="btn btn-ghost -ms-2 p-2 md:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? t("nav.closeMenu") : t("nav.openMenu")}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
        </button>

        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label={t("nav.mainLabel")}>
          <Link href="/products" className={navLink}>
            {t("nav.products")}
          </Link>
          <Link href="/deals" className={navLink}>
            {t("nav.deals")}
          </Link>
        </nav>

        <SearchForm className="hidden flex-1 md:block md:max-w-xl" />

        <div className="ms-auto flex items-center gap-1">
          {SHOW_LANGUAGE_SWITCHER && <LanguageSwitcher />}
          <button
            onClick={() => setIsCartOpen(true)}
            className="btn btn-ghost relative p-2"
            aria-label={t.plural("nav.openCart", cartCount)}
          >
            <ShoppingCartIcon className="size-5" />
            {cartCount > 0 && (
              <span className="absolute -end-0.5 -top-0.5 flex min-w-4.5 items-center justify-center rounded-full bg-primary-700 px-1 text-[10px] font-semibold leading-4.5 text-white">
                {format.number(cartCount)}
              </span>
            )}
          </button>
          <AccountMenu />
        </div>
      </div>

      {/* Search row on small screens */}
      <div className="container-page pb-3 md:hidden">
        <SearchForm />
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <nav aria-label={t("nav.mobileLabel")} className="border-t border-line bg-surface md:hidden">
          <div className="container-page space-y-1 py-3">
            <Link href="/products" className={`${navLink} block`} onClick={closeMobile}>
              {t("nav.allProducts")}
            </Link>
            <Link href="/deals" className={`${navLink} block`} onClick={closeMobile}>
              {t("nav.flashDeals")}
            </Link>
            {categories.length > 0 && (
              <p className="px-3 pt-3 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                {t("nav.categories")}
              </p>
            )}
            {categories.map((name) => (
              <Link
                key={name}
                href={buildHref("/products", { category: name })}
                className={`${navLink} block`}
                onClick={closeMobile}
              >
                {categoryLabel(name)}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}