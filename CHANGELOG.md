# Changelog

## Phases 19–21 — Security, Testing & QA, Deployment Preparation
- Added HTTP security headers in `next.config.ts` and sliding-window rate limiter (`src/lib/security/rate-limit.ts`).
- Added automated test suite (`tests/core.test.ts`, `npm test`).
- Completed full `docs/` suite (`security-guidelines.md`, `testing-strategy.md`, `api-documentation.md`, `business-rules.md`, `deployment-guide.md`, `development-roadmap.md`).

## Phases 15–18 — Admin Dashboard, Settings, Notifications & Reports
- Upgraded `/admin/dashboard` to real MongoDB metrics and recent orders.
- Added `/api/settings` and `/admin/settings` for shipping and support config.
- Added `/api/notifications`, `/api/contact`, and interactive `/contact` form.
- Added `/api/reports` (CSV & JSON) and `/admin/reports` distinguishing collected COD revenue vs total order value.

## Phases 12–14 — Customers, Coupons & Promotions, Reviews & Ratings
- Added `/api/customers` and `/admin/customers` with order count and total spending aggregation.
- Added `/api/coupons`, `/api/banners`, `/admin/coupons`, and `/admin/banners`.
- Added `/api/reviews`, `/api/reviews/[id]` with verified-purchase verification and moderation, and `/admin/reviews`.

## Phase 11 — Inventory and Import Management
- Added `/api/suppliers` and `/api/inventory` for batch tracking, expiry warnings, low-stock alerts, and stock movement history.
- Built `/admin/inventory`, `/admin/suppliers`, and `docs/inventory-management.md`.

## Phase 10 — Order Management
- Added controlled order state transitions (`src/modules/orders/order-state.ts`) and automatic stock restoration on cancellation/return.
- Added `/api/orders` and `/api/orders/[id]` with strict customer privacy and admin management.
- Built `/admin/orders` with printable invoice view and `/account/orders` for customer tracking.

## Phase 09 — Payment Architecture and COD
- Added extensible payment provider abstraction (`src/modules/payments/payment-provider.ts`).
- Added `PATCH /api/orders/[id]/payment` for authorized COD payment collection and refund status tracking.
- Added `docs/payment-architecture.md`.

## Phase 08 — Checkout and Order Creation
- Added central shipping configuration (`src/config/shipping.ts`) and checkout Zod validation (`src/lib/validations/checkout.ts`).
- Implemented `/api/checkout` with atomic stock reservation, idempotency protection, and COD order creation.
- Built `/checkout` page for guest and registered customer checkout.

## Phase 07 — Shopping Cart and Wishlist
- Added `/api/cart/validate` for server-side stock and price recalculation.
- Added `/api/wishlist` for registered customer wishlist management.
- Built `CartProvider`, `/cart`, `/account/wishlist`, and wired `StorefrontHeader` & `ProductActions`.

## Phase 06 — Product Management System
- Added Cloudinary-ready image storage abstraction (`src/lib/services/image-storage.ts`) and `/api/uploads` with MIME/size validation.
- Added `/api/categories`, `/api/brands`, `/api/products`, and `/api/products/[id]` with RBAC and duplicate SKU/slug protection.
- Added `/api/products/csv` for template download, export, and validated bulk import.
- Built `AdminShell` and `/admin/products`, `/admin/categories`, and `/admin/brands` management pages.

## Phase 05 — Customer Storefront
- Added MongoDB-backed storefront data service (`src/lib/services/storefront.ts`).
- Built storefront layout, responsive header with search & mobile drawer, and footer.
- Built dynamic homepage, `/shop` with multi-criteria filtering/sorting/pagination, and `/products/[slug]` with JSON-LD structured data.
- Added `/about`, `/contact`, `/faq`, `/shipping-policy`, `/return-policy`, `/privacy-policy`, `/terms`, `sitemap.ts`, and `robots.ts`.

## Phase 04 — UI/UX Design System
- Applied Veloura luxury cosmetics theme tokens in `src/app/globals.css` and `Cormorant Garamond` + `Plus Jakarta Sans` fonts in `src/app/layout.tsx`.
- Added `shadcn/ui` primitives (`select`, `dialog`, `alert-dialog`, `dropdown-menu`, `skeleton`, `sonner`, `sheet`).
- Created reusable shared components in `src/components/shared/` (`price-display`, `product-card`, `breadcrumbs`, `pagination`, `empty-state`, `error-state`, `confirm-dialog`).
- Documented design system in `docs/ui-design-system.md`.

## Phase 03 — Authentication and Authorization
- Configured Better Auth `additionalFields` (`role`, `isActive`, `phone`) with `input: false` on `role` and `isActive` to prevent privilege escalation.
- Added RBAC permissions matrix (`src/lib/permissions/rbac.ts`) and server-side guards (`src/lib/auth-server.ts`).
- Added customer auth pages (`/login`, `/register`, `/account`) and `/api/account/profile`.
- Added admin portal login (`/admin/login`), protected `/admin/dashboard`, and controlled `SUPER_ADMIN` bootstrap script (`scripts/bootstrap-super-admin.mjs`).
- Added `docs/authentication-and-authorization.md`.

## Phase 02 — Database Architecture
- Defined all 19 MongoDB collection names and domain enums in `src/constants/collections.ts`.
- Added strict TypeScript document interfaces in `src/types/database.ts`.
- Added typed collection helpers in `src/lib/db/collections.ts` and idempotent index setup in `src/lib/db/indexes.ts`.
- Added Zod validation schemas in `src/lib/validations/database.ts`.
- Configured Better Auth `mongodbAdapter` with `usePlural: true` to match `users`, `sessions`, `accounts`, `verifications`.
- Added `docs/database-schema.md`, `docs/project-overview.md`, `docs/architecture.md`, `DEVELOPMENT_PROGRESS.md`, `CONTRIBUTING.md`, and `CHANGELOG.md`.

## Phase 01 — Project Initialization & Backend Foundation
- Initialized Next.js 16 (App Router, `src/`), React 19, TypeScript (`strict: true`), Tailwind CSS v4, ESLint, and shadcn/ui.
- Configured cached MongoDB connectivity (`src/lib/mongodb.ts`) and Better Auth (`src/lib/auth.ts`, `src/lib/auth-client.ts`, `/api/auth/[...all]`).
- Added minimal Phase 01 homepage, `README.md`, and `AGENTS.md`.
