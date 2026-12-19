# Veloura Database Schema & Architecture

## Overview

Veloura uses **MongoDB** (via the official `mongodb` Node.js driver) with a normalized-where-needed, document-oriented schema across **19 collections**.

- **Database Connection:** `src/lib/mongodb.ts` (development-cached `MongoClient` with `maxPoolSize: 10`).
- **Collection Registry & Enums:** `src/constants/collections.ts`.
- **TypeScript Document Types:** `src/types/database.ts`.
- **Typed Collection Accessors:** `src/lib/db/collections.ts`.
- **Index Initialization:** `src/lib/db/indexes.ts` (`ensureDatabaseIndexes()`).
- **Server-side Validation:** `src/lib/validations/database.ts` (Zod schemas).

---

## Collections

### 1. Authentication Collections (Better Auth Compatible)
Better Auth is configured with `@better-auth/mongo-adapter` and `usePlural: true`, mapping directly to:

| Collection | Purpose | Key Indexes |
| --- | --- | --- |
| `users` | Customer, staff, and admin accounts (`role`, `isActive`, `phone`, `notes`) | `email` (unique), `{ role, isActive }` |
| `sessions` | Active user sessions | `token` (unique), `userId`, `expiresAt` |
| `accounts` | Credential & OAuth provider accounts | `userId`, `{ providerId, accountId }` (unique) |
| `verifications` | Email/password verification tokens | `identifier`, `expiresAt` |

### 2. Catalog Collections

| Collection | Purpose | Key Indexes |
| --- | --- | --- |
| `products` | USA-imported beauty & cosmetics products (prices in BDT, images, ingredients, benefits, usage, skin types, batch/expiry, flags) | `slug` (unique), `sku` (unique), `{ categoryId, isPublished }`, `{ brandId, isPublished }`, `{ isPublished, isFeatured }`, `{ isPublished, isBestSeller }`, `stockQuantity`, `createdAt`, full-text index on `name`, `shortDescription`, `description`, `ingredients` |
| `categories` | Hierarchical product categories (`parentId`, `sortOrder`) | `slug` (unique), `{ parentId, sortOrder }` |
| `brands` | Cosmetic brands (`countryOfOrigin`, `isFeatured`, `isActive`) | `slug` (unique), `{ isActive, isFeatured }` |

### 3. Orders & Payments

| Collection | Purpose | Key Indexes |
| --- | --- | --- |
| `orders` | Customer & guest orders, embedded line items snapshot (`unitPrice`, `lineTotal`), shipping zone (`INSIDE_DHAKA` / `OUTSIDE_DHAKA`), status history, courier/tracking | `orderNumber` (unique), `{ userId, createdAt }`, `{ customerEmail, createdAt }`, `{ orderStatus, createdAt }`, `{ paymentStatus, createdAt }`, `idempotencyKey` (sparse unique) |
| `payments` | Payment records decoupled from gateway providers (`COD` active; `SSLCOMMERZ` / `STRIPE` extensible) | `orderId`, `orderNumber` (unique), `{ status, createdAt }` |

### 4. Inventory & Suppliers

| Collection | Purpose | Key Indexes |
| --- | --- | --- |
| `inventory` | Batch-level stock records (`batchNumber`, `supplierId`, `quantityOnHand`, `reservedQuantity`, `purchaseCost`, `expiryDate`, `importReference`) | `{ productId, batchNumber }`, `sku`, `expiryDate`, `supplierId` |
| `inventory_movements` | Immutable audit trail of stock changes (`PURCHASE`, `SALE`, `RETURN`, `ADJUSTMENT`, `DAMAGE`, `EXPIRED`) | `{ productId, createdAt }`, `inventoryId`, `orderId`, `{ movementType, createdAt }` |
| `suppliers` | USA import suppliers & contact details | `name`, `isActive` |

### 5. Engagement, Storefront & Governance

| Collection | Purpose | Key Indexes |
| --- | --- | --- |
| `coupons` | Percentage & fixed BDT discount codes with usage limits and validity dates | `code` (unique), `{ isActive, expirationDate }` |
| `reviews` | Product ratings & moderated reviews with `isVerifiedPurchase` | `{ productId, status, createdAt }`, `{ productId, userId }` (unique) |
| `wishlists` | Per-customer saved product references | `userId` (unique) |
| `addresses` | Customer saved delivery addresses | `{ userId, isDefault }` |
| `banners` | Admin-managed hero, promotional, and announcement banners | `{ placement, isActive, sortOrder }` |
| `notifications` | In-app notifications for customers and admin roles | `{ userId, isRead, createdAt }`, `{ targetRole, isRead, createdAt }` |
| `audit_logs` | Immutable log of sensitive admin actions | `{ actorId, createdAt }`, `{ entityType, entityId, createdAt }` |
