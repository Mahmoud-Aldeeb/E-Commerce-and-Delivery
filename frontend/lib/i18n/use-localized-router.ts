"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/i18n/i18n-provider";
import { localizeHref } from "@/lib/i18n/config";

// A drop-in for useRouter: push, replace and prefetch take an address of this site and add the prefix
// of the language that is shown. In English nothing changes
export function useLocalizedRouter() {
  const router = useRouter();
  const lang = useLang();

  return useMemo(
    () => ({
      ...router,
      push: (href: string, options?: Parameters<typeof router.push>[1]) =>
        router.push(localizeHref(href, lang), options),
      replace: (href: string, options?: Parameters<typeof router.replace>[1]) =>
        router.replace(localizeHref(href, lang), options),
      prefetch: (
        href: string,
        options?: Parameters<typeof router.prefetch>[1],
      ) => router.prefetch(localizeHref(href, lang), options),
    }),
    [router, lang],
  );
}
