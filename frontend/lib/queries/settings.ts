"use client";

import {
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "@/lib/api";
import type { StoreSettings } from "@/lib/pricing";

export const settingsKeys = { store: ["settings", "store"] as const };

export const storeSettingsOptions = () =>
  queryOptions({
    queryKey: settingsKeys.store,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<{ settings: StoreSettings }>(
        "/settings/store",
        { signal },
      );
      return data.settings;
    },
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

// Admin: the numbers are saved by the API, which checks them again
export function useSaveStoreSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settings: StoreSettings) => {
      const { data } = await api.put<{ settings: StoreSettings }>(
        "/settings/store",
        settings,
      );
      return data.settings;
    },
    onSuccess: (settings) => {
      // The shop in this browser shows the new numbers at once
      queryClient.setQueryData(settingsKeys.store, settings);
      toast.success("Store settings saved");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
