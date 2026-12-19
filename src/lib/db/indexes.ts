import type { Db } from "mongodb";
import { COLLECTIONS } from "@/constants/collections";
import { getDatabase } from "@/lib/mongodb";

/**
 * Creates all MongoDB indexes and unique constraints idempotently.
 * Safe to run repeatedly on startup or via a setup script.
 */
export async function ensureDatabaseIndexes(existingDb?: Db): Promise<void> {
  const db = existingDb ?? (await getDatabase());

  await Promise.all([
    // Auth collections (compatible with Better Auth usePlural: true)
    db
      .collection(COLLECTIONS.USERS)
      .createIndexes([
        { key: { email: 1 }, unique: true, name: "users_email_unique" },
        { key: { role: 1, isActive: 1 }, name: "users_role_active" },
      ]),
    db
      .collection(COLLECTIONS.SESSIONS)
      .createIndexes([
        { key: { token: 1 }, unique: true, name: "sessions_token_unique" },
        { key: { userId: 1 }, name: "sessions_userId" },
        { key: { expiresAt: 1 }, name: "sessions_expiresAt" },
      ]),
    db
      .collection(COLLECTIONS.ACCOUNTS)
      .createIndexes([
        { key: { userId: 1 }, name: "accounts_userId" },
        {
          key: { providerId: 1, accountId: 1 },
          unique: true,
          name: "accounts_provider_account_unique",
        },
      ]),
    db
      .collection(COLLECTIONS.VERIFICATIONS)
      .createIndexes([
        { key: { identifier: 1 }, name: "verifications_identifier" },
        { key: { expiresAt: 1 }, name: "verifications_expiresAt" },
      ]),

    // Catalog collections
    db
      .collection(COLLECTIONS.PRODUCTS)
      .createIndexes([
        { key: { slug: 1 }, unique: true, name: "products_slug_unique" },
        { key: { sku: 1 }, unique: true, name: "products_sku_unique" },
        { key: { categoryId: 1, isPublished: 1 }, name: "products_category_pub" },
        { key: { brandId: 1, isPublished: 1 }, name: "products_brand_pub" },
        { key: { isPublished: 1, isFeatured: 1 }, name: "products_featured" },
        { key: { isPublished: 1, isBestSeller: 1 }, name: "products_bestseller" },
        { key: { stockQuantity: 1 }, name: "products_stock" },
        { key: { createdAt: -1 }, name: "products_createdAt_desc" },
        {
          key: {
            name: "text",
            shortDescription: "text",
            description: "text",
            ingredients: "text",
          },
          name: "products_search_text",
        },
      ]),
    db
      .collection(COLLECTIONS.CATEGORIES)
      .createIndexes([
        { key: { slug: 1 }, unique: true, name: "categories_slug_unique" },
        { key: { parentId: 1, sortOrder: 1 }, name: "categories_parent_sort" },
      ]),
    db
      .collection(COLLECTIONS.BRANDS)
      .createIndexes([
        { key: { slug: 1 }, unique: true, name: "brands_slug_unique" },
        { key: { isActive: 1, isFeatured: 1 }, name: "brands_active_featured" },
      ]),

    // Orders & Payments
    db
      .collection(COLLECTIONS.ORDERS)
      .createIndexes([
        {
          key: { orderNumber: 1 },
          unique: true,
          name: "orders_orderNumber_unique",
        },
        { key: { userId: 1, createdAt: -1 }, name: "orders_user_createdAt" },
        { key: { customerEmail: 1, createdAt: -1 }, name: "orders_email_createdAt" },
        { key: { orderStatus: 1, createdAt: -1 }, name: "orders_status_createdAt" },
        { key: { paymentStatus: 1, createdAt: -1 }, name: "orders_payment_createdAt" },
        {
          key: { idempotencyKey: 1 },
          unique: true,
          sparse: true,
          name: "orders_idempotency_unique",
        },
      ]),
    db
      .collection(COLLECTIONS.PAYMENTS)
      .createIndexes([
        { key: { orderId: 1 }, name: "payments_orderId" },
        {
          key: { orderNumber: 1 },
          unique: true,
          name: "payments_orderNumber_unique",
        },
        { key: { status: 1, createdAt: -1 }, name: "payments_status_createdAt" },
      ]),

    // Inventory & Suppliers
    db
      .collection(COLLECTIONS.INVENTORY)
      .createIndexes([
        { key: { productId: 1, batchNumber: 1 }, name: "inventory_product_batch" },
        { key: { sku: 1 }, name: "inventory_sku" },
        { key: { expiryDate: 1 }, name: "inventory_expiryDate" },
        { key: { supplierId: 1 }, name: "inventory_supplierId" },
      ]),
    db
      .collection(COLLECTIONS.INVENTORY_MOVEMENTS)
      .createIndexes([
        {
          key: { productId: 1, createdAt: -1 },
          name: "movements_product_createdAt",
        },
        { key: { inventoryId: 1 }, name: "movements_inventoryId" },
        { key: { orderId: 1 }, name: "movements_orderId" },
        { key: { movementType: 1, createdAt: -1 }, name: "movements_type_createdAt" },
      ]),
    db
      .collection(COLLECTIONS.SUPPLIERS)
      .createIndexes([
        { key: { name: 1 }, name: "suppliers_name" },
        { key: { isActive: 1 }, name: "suppliers_isActive" },
      ]),

    // Engagement & Storefront
    db
      .collection(COLLECTIONS.COUPONS)
      .createIndexes([
        { key: { code: 1 }, unique: true, name: "coupons_code_unique" },
        { key: { isActive: 1, expirationDate: 1 }, name: "coupons_active_exp" },
      ]),
    db
      .collection(COLLECTIONS.REVIEWS)
      .createIndexes([
        { key: { productId: 1, status: 1, createdAt: -1 }, name: "reviews_product_status" },
        {
          key: { productId: 1, userId: 1 },
          unique: true,
          name: "reviews_product_user_unique",
        },
      ]),
    db
      .collection(COLLECTIONS.WISHLISTS)
      .createIndexes([
        { key: { userId: 1 }, unique: true, name: "wishlists_user_unique" },
      ]),
    db
      .collection(COLLECTIONS.ADDRESSES)
      .createIndexes([
        { key: { userId: 1, isDefault: -1 }, name: "addresses_user_default" },
      ]),
    db
      .collection(COLLECTIONS.BANNERS)
      .createIndexes([
        { key: { placement: 1, isActive: 1, sortOrder: 1 }, name: "banners_placement_active" },
      ]),

    // Notifications & Audit Logs
    db
      .collection(COLLECTIONS.NOTIFICATIONS)
      .createIndexes([
        { key: { userId: 1, isRead: 1, createdAt: -1 }, name: "notifications_user_read" },
        { key: { targetRole: 1, isRead: 1, createdAt: -1 }, name: "notifications_role_read" },
      ]),
    db
      .collection(COLLECTIONS.AUDIT_LOGS)
      .createIndexes([
        { key: { actorId: 1, createdAt: -1 }, name: "audit_actor_createdAt" },
        {
          key: { entityType: 1, entityId: 1, createdAt: -1 },
          name: "audit_entity_createdAt",
        },
      ]),
  ]);
}
