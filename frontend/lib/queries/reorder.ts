"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useFormat, useLang, useT } from "@/components/i18n/i18n-provider";
import { useCart } from "@/context/cart-context";
import { getErrorMessage, getErrorStatus } from "@/lib/api";
import { productDetailOptions } from "@/lib/queries/products";
import { listNames, planReorder } from "@/lib/reorder";
import type { Order } from "@/types";

export function useReorder() {
  const queryClient = useQueryClient();
  const { addToCart } = useCart();
  const t = useT();
  const lang = useLang();
  const format = useFormat();

  return useMutation({
    mutationFn: async (order: Order) => {
      // The CURRENT price, stock and options of every product (staleTime 0: never an old copy)
      const results = await Promise.allSettled(
        order.items.map((item) =>
          queryClient.fetchQuery({
            ...productDetailOptions(item.product),
            staleTime: 0,
          }),
        ),
      );

      // A product that does not exist (404) is simply unavailable. Any other failure
      // (the network, the server) says nothing about the products: report it, do not guess
      const failure = results.find(
        (result) =>
          result.status === "rejected" && getErrorStatus(result.reason) !== 404,
      );
      if (failure && failure.status === "rejected") throw failure.reason;

      const products = results.map((result) =>
        result.status === "fulfilled" ? result.value : null,
      );
      return planReorder(order.items, products, lang);
    },

    onSuccess: (plan) => {
      const chooseNote =
        plan.chooseOptions.length > 0
          ? t("reorder.choose", {
              names: listNames(plan.chooseOptions, lang, t, format),
            })
          : null;

      if (plan.add.length === 0) {
        toast.error(chooseNote ?? t("reorder.none"));
        return;
      }

      // addToCart adds to what the cart already holds (never above the stock of the option) and opens the cart
      for (const line of plan.add)
        addToCart(line.product, line.quantity, line.variant);

      toast.success(t.plural("reorder.added", plan.add.length));

      const notes: string[] = [];
      if (plan.reduced.length > 0) {
        notes.push(
          t("reorder.reduced", {
            names: listNames(plan.reduced, lang, t, format),
          }),
        );
      }
      if (plan.unavailable.length > 0) {
        notes.push(
          t("reorder.unavailable", {
            names: listNames(plan.unavailable, lang, t, format),
          }),
        );
      }
      if (chooseNote) notes.push(chooseNote);
      if (notes.length > 0) toast(notes.join(". "), { duration: 7000 });
    },

    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
