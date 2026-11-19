"use client";

import { createContext, useContext } from "react";
import { useLang } from "@/components/i18n/i18n-provider";

// The Arabic name of each category, by its English name (the key of filters and links)
const LabelsContext = createContext<Record<string, string>>({});

export function CategoryLabelsProvider({
  labels,
  children,
}: {
  labels: Record<string, string>;
  children: React.ReactNode;
}) {
  return <LabelsContext.Provider value={labels}>{children}</LabelsContext.Provider>;
}

// The name of a category in the language of the page. Without an Arabic name it is the English one
export function useCategoryLabel(): (name: string) => string {
  const labels = useContext(LabelsContext);
  const lang = useLang();
  return (name) => (lang === "ar" ? (labels[name] ?? name) : name);
}