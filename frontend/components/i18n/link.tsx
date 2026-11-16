"use client";

import type { ComponentProps } from "react";
import NextLink from "next/link";
import { useLang } from "@/components/i18n/i18n-provider";
import { localizeHref } from "@/lib/i18n/config";

// A drop-in for next/link: an address of this site gets the prefix of the language that is shown.
// In English nothing changes. Use it everywhere instead of the Link of Next
export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const lang = useLang();

  const localized =
    typeof href === "string"
      ? localizeHref(href, lang)
      : href.pathname
        ? { ...href, pathname: localizeHref(href.pathname, lang) }
        : href;

  return <NextLink href={localized} {...props} />;
}