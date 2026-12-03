import { cacheLife, cacheTag } from "next/cache";
import api from "@/lib/api";
import type { StoreSettings } from "@/lib/pricing";

// The delivery fee, the free-delivery amount and the tax: the admin's settings, kept by the API.
// Stored for a minute: a change shows on the shop within a minute
export async function getStoreSettings(): Promise<StoreSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag("settings");

  const { data } = await api.get<{ settings: StoreSettings }>(
    "/settings/store",
  );
  return data.settings;
}
