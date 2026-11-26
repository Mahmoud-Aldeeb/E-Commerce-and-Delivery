"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { statusColors } from "@/config/site";

// The status of the API (always English) -> its text in the dictionary
const STATUS_KEYS = {
  Placed: "orders.status.placed",
  Confirmed: "orders.status.confirmed",
  Assigned: "orders.status.assigned",
  Packed: "orders.status.packed",
  "Out for Delivery": "orders.status.outForDelivery",
  Delivered: "orders.status.delivered",
  Cancelled: "orders.status.cancelled",
} as const;

export default function OrderStatusBadge({
  status,
  className = "",
}: {
  status: string;
  className?: string;
}) {
  const t = useT();
  // Unknown statuses (the admin can set any text) fall back to a neutral color and are shown as they are
  const colors = statusColors[status] ?? "bg-gray-100 text-gray-700";
  const key = STATUS_KEYS[status as keyof typeof STATUS_KEYS];

  return <span className={`badge ${colors} ${className}`}>{key ? t(key) : status}</span>;
}