"use client";

import { createContext, useContext, useEffect, useState } from "react";
import api from "@/lib/api";
import type { StoreSettings } from "@/lib/pricing";

const StoreSettingsContext = createContext<StoreSettings | null>(null);

// The server draws the first page with the numbers it read (stored for a minute). Then the browser
// asks the API for the current ones: when the page opens and every time the tab gets the focus back.
// It is an effect on purpose: the prerender must not read the clock, and a failed answer changes nothing
export default function StoreSettingsProvider({
  initial,
  children,
}: {
  initial: StoreSettings;
  children: React.ReactNode;
}) {
  const [fresh, setFresh] = useState<StoreSettings | null>(null);

  useEffect(() => {
    let cancelled = false;

    const refresh = () => {
      api
        .get<{ settings: StoreSettings }>("/settings/store")
        .then(({ data }) => {
          if (!cancelled) setFresh(data.settings);
        })
        .catch(() => undefined);
    };

    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return (
    <StoreSettingsContext.Provider value={fresh ?? initial}>
      {children}
    </StoreSettingsContext.Provider>
  );
}

export function useStoreSettings(): StoreSettings {
  const value = useContext(StoreSettingsContext);
  if (!value) throw new Error("useStoreSettings must be used within StoreSettingsProvider");
  return value;
}