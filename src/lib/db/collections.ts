import type { Collection, Db, Document } from "mongodb";
import { COLLECTIONS } from "@/constants/collections";
import { getDatabase } from "@/lib/mongodb";
import type {
  AccountDocument,
  AddressDocument,
  AuditLogDocument,
  BannerDocument,
  BrandDocument,
  CategoryDocument,
  CouponDocument,
  InventoryDocument,
  InventoryMovementDocument,
  NotificationDocument,
  OrderDocument,
  PaymentDocument,
  ProductDocument,
  ReviewDocument,
  SessionDocument,
  SupplierDocument,
  UserDocument,
  VerificationDocument,
  WishlistDocument,
} from "@/types/database";

async function col<T extends Document>(
  name: string,
  db?: Db
): Promise<Collection<T>> {
  const database = db ?? (await getDatabase());
  return database.collection<T>(name);
}

export const dbCollections = {
  users: (db?: Db) => col<UserDocument>(COLLECTIONS.USERS, db),
  sessions: (db?: Db) => col<SessionDocument>(COLLECTIONS.SESSIONS, db),
  accounts: (db?: Db) => col<AccountDocument>(COLLECTIONS.ACCOUNTS, db),
  verifications: (db?: Db) =>
    col<VerificationDocument>(COLLECTIONS.VERIFICATIONS, db),
  products: (db?: Db) => col<ProductDocument>(COLLECTIONS.PRODUCTS, db),
  categories: (db?: Db) => col<CategoryDocument>(COLLECTIONS.CATEGORIES, db),
  brands: (db?: Db) => col<BrandDocument>(COLLECTIONS.BRANDS, db),
  orders: (db?: Db) => col<OrderDocument>(COLLECTIONS.ORDERS, db),
  inventory: (db?: Db) => col<InventoryDocument>(COLLECTIONS.INVENTORY, db),
  inventoryMovements: (db?: Db) =>
    col<InventoryMovementDocument>(COLLECTIONS.INVENTORY_MOVEMENTS, db),
  suppliers: (db?: Db) => col<SupplierDocument>(COLLECTIONS.SUPPLIERS, db),
  coupons: (db?: Db) => col<CouponDocument>(COLLECTIONS.COUPONS, db),
  reviews: (db?: Db) => col<ReviewDocument>(COLLECTIONS.REVIEWS, db),
  wishlists: (db?: Db) => col<WishlistDocument>(COLLECTIONS.WISHLISTS, db),
  addresses: (db?: Db) => col<AddressDocument>(COLLECTIONS.ADDRESSES, db),
  banners: (db?: Db) => col<BannerDocument>(COLLECTIONS.BANNERS, db),
  notifications: (db?: Db) =>
    col<NotificationDocument>(COLLECTIONS.NOTIFICATIONS, db),
  payments: (db?: Db) => col<PaymentDocument>(COLLECTIONS.PAYMENTS, db),
  auditLogs: (db?: Db) => col<AuditLogDocument>(COLLECTIONS.AUDIT_LOGS, db),
};
