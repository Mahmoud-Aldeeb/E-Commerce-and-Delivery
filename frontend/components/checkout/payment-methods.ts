import { BanknoteIcon, CreditCardIcon, type LucideIcon } from "lucide-react";

// "card" starts an online payment (Paymob: a card or a mobile wallet); any other value places the order directly (see the API)
export type PaymentMethod = "card" | "cash";

// `label` and `description` are keys of the dictionary: the page shows them in its language
export const PAYMENT_METHODS = [
  {
    value: "card",
    label: "checkout.methodCard",
    description: "checkout.methodCardText",
    icon: CreditCardIcon,
  },
  {
    value: "cash",
    label: "checkout.methodCash",
    description: "checkout.methodCashText",
    icon: BanknoteIcon,
  },
] as const satisfies readonly {
  value: PaymentMethod;
  label: string;
  description: string;
  icon: LucideIcon;
}[];

// What an ORDER is paid with. The wallet pays an order alone only when it covers the whole total:
// the customer never picks "wallet" as a method, the toggle of the payment step does it
export type OrderPaymentMethod = PaymentMethod | "wallet";
