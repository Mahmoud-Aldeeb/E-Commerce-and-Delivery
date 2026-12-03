"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2Icon, TriangleAlertIcon } from "lucide-react";
import Field from "@/components/admin/field";
import PageHeader from "@/components/admin/page-header";
import EmptyState from "@/components/ui/empty-state";
import type { StoreSettings } from "@/lib/pricing";
import { storeSettingsOptions, useSaveStoreSettings } from "@/lib/queries/settings";

// The same limits as the API: the server has the last word
const MAX = { deliveryFee: 10_000, freeDeliveryThreshold: 1_000_000, taxRatePercent: 100 };

function parseNumber(text: string, max: number): { value: number | null; error: string | null } {
  const trimmed = text.trim();
  const number = Number(trimmed);
  if (trimmed === "" || !Number.isFinite(number) || number < 0) {
    return { value: null, error: "Enter a number, 0 or more" };
  }
  if (Math.round(number * 100) / 100 !== number) {
    return { value: null, error: "At most 2 decimals" };
  }
  if (number > max) {
    return { value: null, error: `At most ${max.toLocaleString("en-US")}` };
  }
  return { value: number, error: null };
}

function SettingsForm({ settings }: { settings: StoreSettings }) {
  const save = useSaveStoreSettings();
  const [fee, setFee] = useState(String(settings.deliveryFee));
  const [threshold, setThreshold] = useState(String(settings.freeDeliveryThreshold));
  const [tax, setTax] = useState(String(settings.taxRatePercent));
  // Errors show only after the first try to save
  const [tried, setTried] = useState(false);

  const parsedFee = parseNumber(fee, MAX.deliveryFee);
  const parsedThreshold = parseNumber(threshold, MAX.freeDeliveryThreshold);
  const parsedTax = parseNumber(tax, MAX.taxRatePercent);
  const valid =
    parsedFee.value !== null && parsedThreshold.value !== null && parsedTax.value !== null;
  const unchanged =
    parsedFee.value === settings.deliveryFee &&
    parsedThreshold.value === settings.freeDeliveryThreshold &&
    parsedTax.value === settings.taxRatePercent;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTried(true);
    if (parsedFee.value === null || parsedThreshold.value === null || parsedTax.value === null) {
      return;
    }
    save.mutate({
      deliveryFee: parsedFee.value,
      freeDeliveryThreshold: parsedThreshold.value,
      taxRatePercent: parsedTax.value,
    });
  }

  const fields = [
    {
      id: "deliveryFee",
      label: "Delivery fee (EGP)",
      hint: "Charged on an order that is not above the free-delivery amount. 0 = delivery is always free.",
      value: fee,
      set: setFee,
      error: parsedFee.error,
    },
    {
      id: "freeDeliveryThreshold",
      label: "Free delivery above (EGP)",
      hint: "An order ABOVE this amount, after the discount, gets free delivery. 0 = every order.",
      value: threshold,
      set: setThreshold,
      error: parsedThreshold.error,
    },
    {
      id: "taxRatePercent",
      label: "Tax (%)",
      hint: "Egypt VAT is 14. It is worked out on what the customer pays for the items, after the discount.",
      value: tax,
      set: setTax,
      error: parsedTax.error,
    },
  ];

  return (
    <form onSubmit={handleSubmit} noValidate className="card max-w-xl space-y-5 p-6">
      {fields.map((field) => {
        const error = tried ? (field.error ?? undefined) : undefined;
        return (
          <Field key={field.id} id={field.id} label={field.label} error={error} hint={field.hint}>
            <input
              id={field.id}
              type="text"
              inputMode="decimal"
              value={field.value}
              onChange={(event) => field.set(event.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${field.id}-error` : undefined}
              className={`input ${error ? "input-error" : ""}`}
            />
          </Field>
        );
      })}

      <button
        type="submit"
        disabled={save.isPending || (tried && !valid) || unchanged}
        className="btn btn-primary"
      >
        {save.isPending && <Loader2Icon className="size-4 animate-spin" />}
        Save changes
      </button>
    </form>
  );
}

export default function SettingsView() {
  const { data, isPending, isError, refetch } = useQuery(storeSettingsOptions());

  return (
    <>
      <PageHeader
        title="Settings"
        description="The delivery fee, the free-delivery amount and the tax. A change applies to the next order: the orders already placed keep their numbers."
      />

      {isError ? (
        <EmptyState
          icon={TriangleAlertIcon}
          title="We couldn't load the settings"
          action={
            <button onClick={() => refetch()} className="btn btn-secondary">
              Try again
            </button>
          }
        />
      ) : isPending ? (
        <div className="skeleton h-80 max-w-xl" aria-busy="true" />
      ) : (
        <SettingsForm settings={data} />
      )}
    </>
  );
}