import { variantLabel } from "@/lib/cart-line";
import type { Lang } from "@/lib/i18n/config";
import { localized, optionLabel } from "@/lib/i18n/content";
import type { Formatter } from "@/lib/i18n/format";
import type { enClient } from "@/lib/i18n/messages/en.client";
import type { Translate } from "@/lib/i18n/translate";
import type { OrderItem, Product, ProductVariant } from "@/types";

type T = Translate<typeof enClient>;

export interface ReorderPlan {
  /** What goes into the cart, with the quantity already limited by the stock (of the option, if it has one) */
  add: { product: Product; variant: ProductVariant | null; quantity: number }[];
  /** Items added with LESS than before, because less is in stock now */
  reduced: string[];
  /** Items that cannot be added: out of stock, the option is gone, or the product no longer exists */
  unavailable: string[];
  /** The order was placed before the product had options: the customer has to choose one */
  chooseOptions: string[];
}

type ReorderItem = Pick<
  OrderItem,
  "name" | "nameAr" | "quantity" | "variant" | "variantLabel"
>;

// "Shirt (M / Black)": the name the customer knows the line by, in the language of the page
const nameOf = (item: ReorderItem, lang: Lang) => {
  const name = localized(lang, item.name, item.nameAr);
  return item.variantLabel
    ? `${name} (${optionLabel(item.variantLabel, lang)})`
    : name;
};

// `products[i]` is the CURRENT product of `items[i]` (with its variants), or null when it could not
// be found. The order only remembers the price and the stock of the day it was placed
export function planReorder(
  items: ReorderItem[],
  products: (Product | null)[],
  lang: Lang,
): ReorderPlan {
  const plan: ReorderPlan = {
    add: [],
    reduced: [],
    unavailable: [],
    chooseOptions: [],
  };

  items.forEach((item, index) => {
    const product = products[index];
    const name = nameOf(item, lang);

    if (!product) {
      plan.unavailable.push(name);
      return;
    }

    const options = product.variants ?? [];
    let variant: ProductVariant | null = null;
    if (item.variant) {
      variant = options.find((option) => option.id === item.variant) ?? null;
      // The store removed this exact size/colour: it cannot come back
      if (!variant) {
        plan.unavailable.push(name);
        return;
      }
    } else if (options.length > 0) {
      plan.chooseOptions.push(localized(lang, item.name, item.nameAr));
      return;
    }

    // The stock that limits the line is the one of the option, when it has one
    const stock = variant ? variant.stock : product.stock;
    if (stock !== null && stock <= 0) {
      plan.unavailable.push(name);
      return;
    }

    // No stock number = no known limit
    const quantity =
      stock === null ? item.quantity : Math.min(item.quantity, stock);
    if (quantity < item.quantity) plan.reduced.push(name);
    plan.add.push({ product, variant, quantity });
  });

  return plan;
}

// "A, B, C and 2 more" (Arabic: "أ، ب، ج و2 أخرى"): a message must stay short
export function listNames(
  names: string[],
  lang: Lang,
  t: T,
  format: Formatter,
  max = 3,
): string {
  // Arabic has its own comma
  const separator = lang === "ar" ? "، " : ", ";
  if (names.length <= max) return names.join(separator);
  return t("reorder.andMore", {
    names: names.slice(0, max).join(separator),
    count: format.number(names.length - max),
  });
}

export { variantLabel };
