export interface Address {
  id: string;
  label: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  isDefault: boolean;
  lat: number;
  lng: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  role: "USER" | "ADMIN";
  isAdmin: boolean; // derived from role by the API
  hasPassword: boolean; // false for a Google account that has no password yet
  hasGoogle: boolean; // true when a Google account is linked
  addresses?: Address[]; // only returned by the login response
  createdAt: string;
  updatedAt: string;
}

// One size/colour of a product that has options. It has its OWN stock
export interface ProductVariant {
  id: string;
  size: string; // "" = the product has no sizes
  color: string; // "" = the product has no colours
  stock: number;
  image: string | null; // one of the images of the product
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  originalPrice: number | null;
  image: string;
  images: string[]; // more images, besides the main one
  brand: string | null; // the maker, shown on the product page
  material: string | null; // what the clothes are made of
  category: string;
  // The total of the stock of the variants when the product has any
  stock: number | null;
  rating: number | null;
  reviewCount: number | null;
  discount: number; // percentage, calculated by the API
  variantCount: number; // 0 = a product without options. Every list gives this number
  variants?: ProductVariant[]; // only the page of ONE product gives the variants themselves
  createdAt: string;
  nameAr: string | null; // the Arabic name. null = none: the Arabic site shows the English one
  descriptionAr: string | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
  // The chosen size/colour, for a product that has options. A cart saved before options existed has none
  variant?: ProductVariant | null;
}

export interface OrderItem {
  product: string; // product id
  variant?: string; // variant id: only an order of a product with options has it
  variantLabel?: string; // "M / Black"
  name: string;
  image: string;
  price: number;
  quantity: number;
  unit: string | null;
  nameAr?: string; // the Arabic name kept with the order (an old order has none)
}

export interface DeliveryPartner {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string | null;
  vehicleType: "bike" | "scooter" | "car";
  isActive: boolean | null;
  createdAt: string;
}

// The partner fields that come embedded inside an order
export interface OrderPartner {
  name: string;
  phone: string;
  email?: string;
  avatar?: string | null;
  vehicleType?: string | null;
}

// The customer fields that come embedded inside an order (admin and delivery views)
export interface OrderCustomer {
  name: string;
  email: string;
  phone?: string | null;
}

// The estimate of when the courier arrives. It exists only while the order is out for delivery
export interface DeliveryEta {
  minutes: number; // 0 = the courier is at the door
  minMinutes: number;
  maxMinutes: number;
  distanceKm: number;
  locationUpdatedAt: string;
}

export interface Order {
  id: string;
  userId: string;
  user?: OrderCustomer;
  items: OrderItem[];
  shippingAddress: Omit<Address, "id" | "isDefault">;
  paymentMethod: string;
  subtotal: number;
  deliveryFee: number | null;
  tax: number | null;
  discount?: number; // what a coupon took off the items (the subtotal is the price BEFORE it)
  couponCode?: string | null;
  total: number;
  status: string;
  statusHistory: { status: string; timestamp: string; note: string }[];
  deliveryPartner?: OrderPartner | null;
  deliveryOtp?: string | null; // customers only: the API never sends it to delivery partners
  liveLocation?: { lat: number; lng: number; updatedAt?: string } | null;
  eta?: DeliveryEta | null;
  isPaid: boolean | null;
  walletAmountUsed?: number; // what the store wallet paid (dollars). 0 or missing = nothing
  finalAmountPaid?: number | null; // total - walletAmountUsed. null on orders placed before the wallet
  refundStatus?: "refunded" | "pending" | "failed" | null; // card orders: what happened to the money
  createdAt: string;
  updatedAt: string;
}

// A category as the API returns it (GET /categories).
// Its name is also what every product stores in `category`
export interface StoreCategory {
  id: string;
  name: string;
  sortOrder: number;
  productCount: number;
  createdAt: string;
  updatedAt: string;
  nameAr: string | null; // for display in the Arabic site. `name` stays the key
}

export type ReturnStatus =
  | "REQUESTED"
  | "APPROVED"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";
export type ReturnReason =
  | "DEFECTIVE"
  | "WRONG_ITEM"
  | "NOT_AS_DESCRIBED"
  | "DOES_NOT_FIT"
  | "OTHER";

// One line of a return: the quantity that is sent BACK
export interface ReturnLine {
  product: string;
  variant: string | null;
  variantLabel: string | null;
  name: string;
  nameAr?: string | null; // the Arabic name of the day it was ordered (an old return has none)
  image: string;
  price: number;
  quantity: number;
}

export type ReturnRefundMethod =
  | "ORIGINAL_PAYMENT"
  | "STORE_WALLET"
  | "MOBILE_WALLET"
  | "INSTAPAY";

export interface ReturnRequest {
  id: string;
  orderId: string;
  userId: string;
  items: ReturnLine[];
  reason: ReturnReason;
  comment: string | null;
  status: ReturnStatus;
  statusHistory: { status: string; timestamp: string; note: string }[];
  adminNote: string | null; // the last thing the store told the customer
  refundAmount: number;
  refundStatus: string | null; // "refunded" | "pending" | "failed" | "none" | "manual-pending" (the store pays it by hand). null = not refunded yet
  refundMethod: ReturnRefundMethod; // where the refund goes
  refundDestinationDetails: string | null; // a mobile number or an InstaPay address (MOBILE_WALLET / INSTAPAY only)
  walletRefundAmount: number; // the part of refundAmount that goes to the store wallet
  restocked: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
