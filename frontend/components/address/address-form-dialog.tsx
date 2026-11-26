"use client";

import { useState } from "react";
import { CheckIcon, Loader2Icon, MapPinIcon } from "lucide-react";
import toast from "react-hot-toast";
import { useT } from "@/components/i18n/i18n-provider";
import Modal from "@/components/ui/modal";
import { getCurrentLocation, type Coordinates } from "@/lib/geolocation";
import { useSaveAddress } from "@/lib/queries/addresses";
import type { Address } from "@/types";

interface AddressFormDialogProps {
  /** The address being edited. Leave it out to add a new one */
  address?: Address;
  /** The first address of a user becomes the default automatically */
  hasAddresses: boolean;
  onClose: () => void;
  onSaved?: (addresses: Address[]) => void;
}

interface FormState {
  label: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  isDefault: boolean;
}

type FieldName = "label" | "address" | "city" | "state" | "zip";
type FieldErrors = Partial<Record<FieldName | "location", string>>;
type T = ReturnType<typeof useT>;

// The texts are keys of the dictionary: the form shows them in the language of the page
const FIELDS = [
  { name: "address", labelKey: "addresses.street", placeholderKey: "addresses.streetPlaceholder", autoComplete: "street-address", wide: true },
  { name: "city", labelKey: "addresses.city", placeholderKey: null, autoComplete: "address-level2", wide: false },
  { name: "state", labelKey: "addresses.state", placeholderKey: null, autoComplete: "address-level1", wide: false },
  { name: "zip", labelKey: "addresses.zip", placeholderKey: null, autoComplete: "postal-code", wide: false },
] as const;

function validate(values: Omit<FormState, "isDefault">, coords: Coordinates | null, t: T): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.label) errors.label = t("addresses.errLabel");
  if (!values.address) errors.address = t("addresses.errStreet");
  if (!values.city) errors.city = t("addresses.errCity");
  if (!values.state) errors.state = t("addresses.errState");
  if (!values.zip) errors.zip = t("addresses.errZip");
  if (!coords) errors.location = t("addresses.errLocation");
  return errors;
}

export default function AddressFormDialog({
  address,
  hasAddresses,
  onClose,
  onSaved,
}: AddressFormDialogProps) {
  const t = useT();
  const save = useSaveAddress();

  const [form, setForm] = useState<FormState>({
    label: address?.label ?? "",
    address: address?.address ?? "",
    city: address?.city ?? "",
    state: address?.state ?? "",
    zip: address?.zip ?? "",
    isDefault: address?.isDefault ?? false,
  });
  // Editing keeps the saved coordinates: they only change if the user asks for it
  const [coords, setCoords] = useState<Coordinates | null>(
    address ? { lat: address.lat, lng: address.lng } : null,
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [locating, setLocating] = useState(false);

  // The quick names are written in the language of the page: the label is the customer's own text
  const labelSuggestions = [t("addresses.home"), t("addresses.work"), t("addresses.other")];

  const setField = (name: FieldName, value: string) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  async function detectLocation() {
    setLocating(true);
    setErrors((current) => ({ ...current, location: undefined }));
    try {
      setCoords(await getCurrentLocation());
    } catch (error) {
      const message = error instanceof Error ? error.message : t("addresses.locationFailed");
      setErrors((current) => ({ ...current, location: message }));
    } finally {
      setLocating(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const values = {
      label: form.label.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      zip: form.zip.trim(),
    };
    const found = validate(values, coords, t);
    setErrors(found);
    if (Object.keys(found).length > 0 || !coords) return;

    save.mutate(
      {
        id: address?.id,
        ...values,
        // An address that is already the default stays the default
        isDefault: Boolean(address?.isDefault) || form.isDefault,
        lat: coords.lat,
        lng: coords.lng,
      },
      {
        onSuccess: (addresses) => {
          toast.success(address ? t("addresses.updated") : t("addresses.saved"));
          onSaved?.(addresses);
          onClose();
        },
      },
    );
  }

  const showDefaultOption = !address?.isDefault && (address || hasAddresses);

  return (
    <Modal title={address ? t("addresses.editTitle") : t("addresses.newTitle")} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Label with quick suggestions */}
        <div>
          <label htmlFor="address-label" className="field-label">
            {t("addresses.nameLabel")}
          </label>
          <input
            id="address-label"
            className={`input ${errors.label ? "input-error" : ""}`}
            value={form.label}
            onChange={(event) => setField("label", event.target.value)}
            placeholder={t("addresses.namePlaceholder")}
            aria-invalid={Boolean(errors.label)}
            aria-describedby={errors.label ? "address-label-error" : undefined}
            autoFocus
          />
          {errors.label && (
            <p id="address-label-error" className="field-error">
              {errors.label}
            </p>
          )}
          <div className="mt-2 flex gap-2">
            {labelSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setField("label", suggestion)}
                aria-pressed={form.label === suggestion}
                className={`badge cursor-pointer ${form.label === suggestion ? "badge-primary" : "badge-neutral hover:bg-gray-200"
                  }`}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        {/* Street, city, state, zip */}
        <div className="grid grid-cols-2 gap-3">
          {FIELDS.map((field) => (
            <div key={field.name} className={field.wide ? "col-span-2" : ""}>
              <label htmlFor={`address-${field.name}`} className="field-label">
                {t(field.labelKey)}
              </label>
              <input
                id={`address-${field.name}`}
                className={`input ${errors[field.name] ? "input-error" : ""}`}
                value={form[field.name]}
                onChange={(event) => setField(field.name, event.target.value)}
                autoComplete={field.autoComplete}
                placeholder={field.placeholderKey ? t(field.placeholderKey) : undefined}
                aria-invalid={Boolean(errors[field.name])}
                aria-describedby={errors[field.name] ? `address-${field.name}-error` : undefined}
              />
              {errors[field.name] && (
                <p id={`address-${field.name}-error`} className="field-error">
                  {errors[field.name]}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Location */}
        <div className="rounded-card border border-line bg-canvas p-4">
          <div className="flex items-start gap-3">
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-full ${coords ? "bg-success-soft text-success" : "bg-surface text-ink-muted"
                }`}
            >
              {coords ? <CheckIcon className="size-4" /> : <MapPinIcon className="size-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {coords ? t("addresses.locationSaved") : t("addresses.locationNeeded")}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {coords ? (
                  // The numbers keep their own direction inside an Arabic page
                  <bdi>{`${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`}</bdi>
                ) : (
                  t("addresses.locationHint")
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={detectLocation}
              disabled={locating}
              className={`btn btn-sm shrink-0 ${coords ? "btn-secondary" : "btn-primary"}`}
            >
              {locating && <Loader2Icon className="size-3.5 animate-spin" />}
              {coords ? t("addresses.update") : t("addresses.useMyLocation")}
            </button>
          </div>
          {errors.location && (
            <p role="alert" className="field-error mt-3">
              {errors.location}
            </p>
          )}
        </div>

        {/* Default */}
        {showDefaultOption && (
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(event) =>
                setForm((current) => ({ ...current, isDefault: event.target.checked }))
              }
              className="size-4 accent-primary-700"
            />
            {t("addresses.useAsDefault")}
          </label>
        )}
        {!address && !hasAddresses && (
          <p className="text-xs text-ink-muted">{t("addresses.firstIsDefault")}</p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn btn-secondary">
            {t("common.cancel")}
          </button>
          <button type="submit" disabled={save.isPending} className="btn btn-primary">
            {save.isPending
              ? t("addresses.saving")
              : address
                ? t("addresses.saveChanges")
                : t("addresses.saveAddress")}
          </button>
        </div>
      </form>
    </Modal>
  );
}