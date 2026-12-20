/**
 * Central registry of all MongoDB collection names used across Volerio.
 * Authentication collections (`user`, `session`, `account`, `verification` or
 * pluralized equivalents) are kept compatible with Better Auth's MongoDB adapter.
 */
export const COLLECTIONS = {
  USERS: "users",
  SESSIONS: "sessions",
  ACCOUNTS: "accounts",
  VERIFICATIONS: "verifications",
  PRODUCTS: "products",
  CATEGORIES: "categories",
  BRANDS: "brands",
  ORDERS: "orders",
  INVENTORY: "inventory",
  INVENTORY_MOVEMENTS: "inventory_movements",
  SUPPLIERS: "suppliers",
  COUPONS: "coupons",
  REVIEWS: "reviews",
  WISHLISTS: "wishlists",
  ADDRESSES: "addresses",
  BANNERS: "banners",
  NOTIFICATIONS: "notifications",
  PAYMENTS: "payments",
  AUDIT_LOGS: "audit_logs",
} as const;

export type CollectionName = (typeof COLLECTIONS)[keyof typeof COLLECTIONS];

export const USER_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "STAFF",
  "CUSTOMER",
] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURN_REQUESTED",
  "RETURNED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_METHODS = ["COD", "SSLCOMMERZ", "STRIPE"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const INVENTORY_MOVEMENT_TYPES = [
  "PURCHASE",
  "SALE",
  "RETURN",
  "ADJUSTMENT",
  "DAMAGE",
  "EXPIRED",
] as const;
export type InventoryMovementType = (typeof INVENTORY_MOVEMENT_TYPES)[number];

export const DISCOUNT_TYPES = ["PERCENTAGE", "FIXED"] as const;
export type DiscountType = (typeof DISCOUNT_TYPES)[number];

export const REVIEW_STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  "ORDER_CONFIRMED",
  "ORDER_STATUS_CHANGED",
  "ORDER_CANCELLED",
  "LOW_STOCK_ALERT",
  "EXPIRY_ALERT",
  "SYSTEM",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
