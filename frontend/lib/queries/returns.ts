"use client";

import {
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "@/lib/api";
import { useT } from "@/components/i18n/i18n-provider";
import { adminKeys } from "@/lib/queries/admin";
import { productKeys } from "@/lib/queries/products";
import { walletKeys } from "@/lib/queries/wallet";
import type {
  ReturnLine,
  ReturnReason,
  ReturnRefundMethod,
  ReturnRequest,
} from "@/types";

// "returns" starts every key: invalidating it refreshes the order pages AND the admin lists
export const returnKeys = {
  all: ["returns"] as const,
  order: (orderId: string) => ["returns", "order", orderId] as const,
  admin: ["returns", "admin"] as const,
};

// ---------- The customer ----------

// What is left of an order line to return
export type ReturnableLine = Omit<ReturnLine, "quantity"> & {
  ordered: number;
  returned: number; // held by returns that are still active
  available: number;
};

export type Eligibility =
  | { eligible: true; windowEndsAt: string }
  | {
      eligible: false;
      code: "NOT_DELIVERED" | "NO_DELIVERY_DATE" | "WINDOW_CLOSED";
      message: string;
      windowEndsAt: string | null;
    };

export interface OrderReturns {
  eligibility: Eligibility;
  windowDays: number;
  /** Where the refund of this order can go. The first one is the default */
  refundMethods: ReturnRefundMethod[];
  lines: ReturnableLine[];
  returnRequests: ReturnRequest[];
}

export const orderReturnsOptions = (orderId: string) =>
  queryOptions({
    queryKey: returnKeys.order(orderId),
    queryFn: async ({ signal }) => {
      const { data } = await api.get<OrderReturns>(
        `/orders/${orderId}/returns`,
        { signal },
      );
      return data;
    },
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });

export interface NewReturn {
  orderId: string;
  items: { product: string; variant?: string | null; quantity: number }[];
  reason: ReturnReason;
  comment?: string;
  /** Only a cash order chooses. A card order goes back to the card whatever is sent */
  refundMethod?: ReturnRefundMethod;
  /** The mobile number or the InstaPay address, for the methods that need one */
  refundDestinationDetails?: string;
}

export function useCreateReturn() {
  const queryClient = useQueryClient();
  const t = useT();

  return useMutation({
    mutationFn: async ({ orderId, ...body }: NewReturn) => {
      const { data } = await api.post<{ returnRequest: ReturnRequest }>(
        `/orders/${orderId}/returns`,
        body,
      );
      return data.returnRequest;
    },
    onSuccess: () => {
      toast.success(t("returns.toastRequested"));
      queryClient.invalidateQueries({ queryKey: returnKeys.all });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      // Another return may have taken the units: show what is left now
      queryClient.invalidateQueries({ queryKey: returnKeys.all });
    },
  });
}

export function useCancelReturn() {
  const queryClient = useQueryClient();
  const t = useT();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post<{ returnRequest: ReturnRequest }>(
        `/returns/${id}/cancel`,
      );
      return data.returnRequest;
    },
    onSuccess: () => {
      toast.success(t("returns.toastCancelled"));
      queryClient.invalidateQueries({ queryKey: returnKeys.all });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      queryClient.invalidateQueries({ queryKey: returnKeys.all });
    },
  });
}

// ---------- The admin ----------

export type AdminReturnTab =
  | "all"
  | "requested"
  | "approved"
  | "completed"
  | "declined"
  | "refund-failed"
  | "manual-refund";

export const ADMIN_RETURNS_PAGE_SIZE = 10;

export interface AdminReturn extends ReturnRequest {
  order: {
    id: string;
    paymentMethod: string;
    total: number;
    deliveredAt: string | null;
    createdAt: string;
  };
  user: { name: string; email: string; phone: string | null };
}

export interface AdminReturnsPage {
  returnRequests: AdminReturn[];
  total: number;
  page: number;
  pages: number;
  /** One number per tab. They ignore the search text */
  counts: Record<AdminReturnTab, number>;
}

export interface AdminReturnsFilters {
  tab: AdminReturnTab;
  search: string;
  page: number;
}

export const adminReturnsOptions = ({
  tab,
  search,
  page,
}: AdminReturnsFilters) =>
  queryOptions({
    queryKey: [...returnKeys.admin, { tab, search, page }] as const,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<AdminReturnsPage>("/admin/returns", {
        params: {
          tab,
          search: search || undefined,
          page,
          limit: ADMIN_RETURNS_PAGE_SIZE,
        },
        signal,
      });
      return data;
    },
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });

// Only the numbers of the tabs: the sidebar shows how many returns need the store (limit 1 keeps it small)
export const adminReturnCountsOptions = () =>
  queryOptions({
    queryKey: [...returnKeys.admin, "counts"] as const,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<AdminReturnsPage>("/admin/returns", {
        params: { limit: 1 },
        signal,
      });
      return data.counts;
    },
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

export function useApproveReturn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, note }: { id: string; note?: string }) => {
      const { data } = await api.post<{ returnRequest: AdminReturn }>(
        `/admin/returns/${id}/approve`,
        { note },
      );
      return data.returnRequest;
    },
    onSuccess: () => {
      toast.success("Return approved");
      queryClient.invalidateQueries({ queryKey: returnKeys.all });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      queryClient.invalidateQueries({ queryKey: returnKeys.all });
    },
  });
}

export function useRejectReturn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, note }: { id: string; note: string }) => {
      const { data } = await api.post<{ returnRequest: AdminReturn }>(
        `/admin/returns/${id}/reject`,
        { note },
      );
      return data.returnRequest;
    },
    onSuccess: () => {
      toast.success("Return refused");
      queryClient.invalidateQueries({ queryKey: returnKeys.all });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      queryClient.invalidateQueries({ queryKey: returnKeys.all });
    },
  });
}

export function useCompleteReturn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...body
    }: {
      id: string;
      restock: boolean;
      note?: string;
    }) => {
      const { data } = await api.post<{ returnRequest: AdminReturn }>(
        `/admin/returns/${id}/complete`,
        body,
      );
      return data.returnRequest;
    },
    onSuccess: (returnRequest, variables) => {
      const refundProblem =
        returnRequest.refundMethod === "ORIGINAL_PAYMENT" &&
        (returnRequest.refundStatus === null ||
          returnRequest.refundStatus === "failed");

      if (refundProblem) {
        toast.error(
          "The return is completed, but the card refund failed. Retry it from the Refund needed tab.",
        );
      } else if (returnRequest.refundStatus === "manual-pending") {
        toast.success(
          "Return completed. The refund is waiting for you to pay it by hand.",
        );
      } else {
        toast.success("Return completed");
      }

      queryClient.invalidateQueries({ queryKey: returnKeys.all });
      // The wallet of the customer may have grown
      queryClient.invalidateQueries({ queryKey: walletKeys.all });
      if (variables.restock) {
        // The items went back on the shelves
        queryClient.invalidateQueries({ queryKey: productKeys.all });
        queryClient.invalidateQueries({ queryKey: adminKeys.stats });
      }
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      queryClient.invalidateQueries({ queryKey: returnKeys.all });
    },
  });
}

export function useRetryReturnRefund() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post<{ returnRequest: AdminReturn }>(
        `/admin/returns/${id}/refund`,
      );
      return data.returnRequest;
    },
    onSuccess: (returnRequest) => {
      if (returnRequest.refundStatus === "refunded")
        toast.success("Refund issued");
      else if (returnRequest.refundStatus === "pending")
        toast.success("Refund is pending");
      else
        toast.error(
          "The refund failed again. Check Stripe and the server log.",
        );
      queryClient.invalidateQueries({ queryKey: returnKeys.all });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      queryClient.invalidateQueries({ queryKey: returnKeys.all });
    },
  });
}

// The store paid a mobile wallet or InstaPay refund by hand
export function useMarkReturnRefundPaid() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post<{ returnRequest: AdminReturn }>(
        `/admin/returns/${id}/refund-paid`,
      );
      return data.returnRequest;
    },
    onSuccess: () => {
      toast.success("Marked as paid. The customer sees the refund as paid.");
      queryClient.invalidateQueries({ queryKey: returnKeys.all });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      queryClient.invalidateQueries({ queryKey: returnKeys.all });
    },
  });
}

// ---------- The indicators of the analytics page ----------

export interface ReturnInsights {
  range: { from: string; to: string; days: number; timeZone: string };
  /** There were more rows than the report reads: the numbers are partial */
  truncated: boolean;
  summary: {
    requests: number;
    refused: number;
    cancelled: number;
    returnedUnits: number;
    deliveredUnits: number;
    /** Percent of the delivered items that came back */
    returnRate: number;
    refundedCount: number;
    refundedAmount: number;
  };
  products: {
    productId: string;
    name: string;
    returned: number;
    sold: number;
    /** Returned out of sold, in percent. null when the product had no sale in the period */
    rate: number | null;
  }[];
}

// Under the admin key: any change of a return refreshes the numbers too
export const adminReturnInsightsOptions = (days: number) =>
  queryOptions({
    queryKey: [...returnKeys.admin, "insights", { days }] as const,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<ReturnInsights>(
        "/admin/returns/insights",
        {
          params: { days },
          signal,
        },
      );
      return data;
    },
    staleTime: 60_000,
  });
