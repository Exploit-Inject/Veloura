# Volerio

**Full-Stack Beauty & Cosmetics E-Commerce Platform** — Internationally imported skincare, makeup, lip care, sun care, hair care, and fragrance essentials for Bangladesh, priced in Bangladeshi Taka (BDT / `৳`) with Cash on Delivery (COD), personalized recommendations, and an enterprise-grade RBAC Admin Portal.

---

## Table of Contents

- [Key Features](#key-features)
  - [Customer Storefront](#customer-storefront)
  - [Customer Account Portal](#customer-account-portal)
  - [Admin Portal & Operations](#admin-portal--operations)
- [Security & Engineering Highlights](#security--engineering-highlights)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Deployment (Vercel)](#deployment-vercel)
- [Documentation](#documentation)

---

## Key Features

### Customer Storefront
- **Full-Viewport Auto-Sliding Hero Showcase (`/`):** Admin-managed hero banners (`HERO` placement) with automatic right-to-left transitions, touch swipe, and manual navigation controls.
- **Curated Storefront Sections (`/`):**
  - **Flash Sale** (admin-toggled sale highlights)
  - **New Arrivals**
  - **Hot Sale**
  - **For You** (personalized recommendations shown exclusively to signed-in customers based on purchase history, wishlist, and search activity)
- **Catalog & Filtering (`/shop`):** 48 products per page with pagination, category/brand/skin-type/BDT-price/in-stock filters, sorting (newest, price low-to-high, price high-to-low), and escaped case-insensitive regex search across product names, descriptions, SKUs, brands, and categories.
- **Product Detail Pages (`/products/[slug]`):** Multi-image gallery, regular vs. sale pricing and discount percentage, ingredients, benefits, usage instructions, skin-type compatibility, country of origin, verified-purchase customer reviews, related products, and JSON-LD `Product` structured data.
- **Shopping Cart & Wishlist (`/cart`, `/account/wishlist`):** Guest-persisted cart (`localStorage`) with live server-side price and stock validation (`POST /api/cart/validate`), plus authenticated wishlists (`GET/POST /api/wishlist`).
- **Smart Checkout & COD Orders (`/checkout`):**
  - Supports both **guest checkout** and **registered customer checkout**.
  - **Logged-in Auto-Prefill:** Automatically loads profile details and saved addresses, with one-click address selection or manual new-address entry (optionally saving the new address to the customer's account).
  - Inside Dhaka / Outside Dhaka shipping zones, server-validated coupons, idempotency protection against duplicate submissions, and atomic stock reservation (`POST /api/checkout`).
- **Bilingual Policy & Support Pages:**
  - **Vision-Friendly FAQ Center (`/faq`):** Admin-managed FAQs (`faqs` collection) with category filtering, search, expand/collapse controls, and high-contrast accessible typography.
  - **Policies & Info (`/about`, `/contact`, `/return-policy`, `/privacy-policy`, `/terms`, `/shipping-policy`):** Comprehensive English + Bengali (`বাংলা`) Return & Refund Policy, Privacy Policy, and Terms & Conditions, plus a rate-limited Contact Us inquiry form (`/api/contact`) and dynamic `sitemap.xml` / `robots.txt`.

### Customer Account Portal
- **Unified Account Dashboard (`/account`):** URL-synced tabs (`My Account`, `My Order`, `Addresses`, `My Profile`, `Notification`, `Help & Support`) that preserve the active tab across page reloads.
- **Profile & Address Book (`/api/account/profile`, `/api/account/addresses`):** Update name and phone (refreshing both MongoDB and the Better Auth session), add/delete delivery addresses, and set a default address.
- **Order Tracking (`/account/orders`):** View order history, courier name, tracking number, and live order status updates strictly isolated to the signed-in owner.

### Admin Portal & Operations
- **Persistent Fixed Sidebar & Protected Layout (`/admin/*`):** Shared server-protected layout (`src/app/(admin)/admin/layout.tsx`) enforcing `SUPER_ADMIN`, `ADMIN`, and `STAFF` access, with a dedicated split-panel login at `/admin/login`.
- **Team & Custom Role Management (`/admin/users`):** Create **Managers (`STAFF`)** or **Admins (`ADMIN`)** with custom role titles (e.g., *Store Manager*, *Order Coordinator*, *Inventory Manager*) and granular module permissions; the admin sidebar dynamically hides unauthorized modules.
- **Live Analytics Dashboard (`/admin/dashboard`):** Real-time MongoDB aggregations for collected COD revenue, order counts, customer/product counts, low-stock alerts, and recent orders.
- **Product, Category & Brand Management (`/admin/products`, `/admin/categories`, `/admin/brands`):** Full CRUD, publish/archive controls, Flash Sale & Featured toggles, duplicate SKU/slug protection, Cloudinary-ready image uploads (`/api/uploads`), and validated CSV import/export (`/api/products/csv`).
- **Order & COD Settlement (`/admin/orders`):** Controlled order state machine (`PENDING -> CONFIRMED -> PROCESSING -> SHIPPED -> DELIVERED`, plus `CANCELLED` / `RETURN_REQUESTED` / `RETURNED` with automatic inventory restoration), courier tracking, printable invoices, and COD payment collection tracking (`/api/orders/[id]/payment`).
- **Inventory & Supplier Tracking (`/admin/inventory`, `/admin/suppliers`):** Import batch tracking, configurable expiry warnings, low-stock alerts, negative-stock prevention, immutable `inventory_movements` history, and supplier directory.
- **Marketing, Support & Settings (`/admin/coupons`, `/admin/banners`, `/admin/reviews`, `/admin/messages`, `/admin/faqs`, `/admin/reports`, `/admin/settings`):**
  - Configurable **Company Name** (defaults to `Volerio`), shipping charges, WhatsApp link, support email, and social media URLs.
  - Coupon management (`PERCENTAGE` / `FIXED`, usage limits, per-customer limits), hero/promo banner management, customer review moderation, FAQ CRUD, customer inquiry inbox, and date-filtered sales CSV reports.

---

## Security & Engineering Highlights

- **Strict Server-Side Auth & RBAC:** Better Auth (`@better-auth/mongo-adapter`) with `input: false` on `role` and `isActive` to prevent signup privilege escalation. Custom team permissions (`customPermissions`) are fetched from MongoDB on every request (`src/lib/auth-server.ts`, `src/lib/permissions/rbac.ts`).
- **Distributed Rate Limiting & Outage Policy:** MongoDB-backed fixed-window rate limiter (`rate_limits` TTL collection with `E11000` concurrent upsert retry) in `src/lib/security/distributed-rate-limit.ts`.
  - **Fail-closed (`503`)** on MongoDB outage for `POST /api/auth/[...all]`, `POST /api/checkout`, and `POST /api/uploads`.
  - **Bounded in-memory fallback** for `POST /api/contact`.
  - **Trusted Proxy IP Extraction (`getClientIp`):** Ignores spoofable `X-Forwarded-For` / provider headers unless `VERCEL=1`, `TRUST_PROXY_PROVIDER`, or `TRUST_PROXY=true` is explicitly configured.
- **Secure Image Decoding & Re-Encoding (`sharp`):** `sanitizeAndReencodeImage` (`src/lib/services/image-storage.ts`) validates MIME + file extension, rejects `.svg`/`.html`/executables and `<svg`/`<script` polyglots, decodes pixels with `sharp` (`failOn: "error"`, `100 MP` decompression-bomb guard), strips EXIF/GPS/XMP/ICC metadata, and re-encodes into clean JPEG/PNG/WebP.
- **Server-Authoritative Checkout & Atomic Concurrency:** Prices, shipping charges, coupon eligibility (`perCustomerLimit` + atomic `usageLimit` `$expr` claim), and product stock (`$gte: qty`) are verified atomically on the server.
- **CSV Formula Injection Protection:** `escapeCsvCell` (`src/lib/security/csv.ts`) neutralizes `=`, `+`, `-`, `@`, `|`, leading whitespace, control characters, and NUL bytes across product and sales report CSV exports.
- **Security Headers & Report-Only CSP:** Configured in `next.config.ts` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `X-DNS-Prefetch-Control: off`, `X-Permitted-Cross-Domain-Policies: none`, `Permissions-Policy`, `Content-Security-Policy-Report-Only`, and production-only `Strict-Transport-Security`).

---

## Technology Stack

- **Framework:** Next.js 16 (App Router, `src/` directory, Turbopack)
- **Language:** TypeScript (`strict: true`)
- **UI & Styling:** React 19, Tailwind CSS v4, shadcn/ui, Lucide Icons, Sonner
- **Database:** MongoDB (official `mongodb` driver)
- **Authentication:** Better Auth (`@better-auth/mongo-adapter`)
- **Image Processing:** Sharp (`sharp`) + Cloudinary upload integration
- **Validation:** Zod
- **Testing & Linting:** Node.js Test Runner (`node:test`), ESLint

---

## Project Structure

```text
src/
  app/
    (storefront)/       # Public storefront (/, /shop, /products/[slug], /cart, /checkout, /account, /faq, policies)
    (admin)/            # Protected Admin Portal with shared layout & fixed sidebar (/admin/*)
    (admin-auth)/       # Dedicated Admin login (/admin/login)
    api/                # REST Route Handlers (auth, admin/users, products, cart, checkout, orders, faqs, uploads, reports, etc.)
  components/
    ui/                 # shadcn/ui primitives
    shared/             # PriceDisplay (BDT), ProductCard, Breadcrumbs, Pagination, Empty/Error states
    storefront/         # Header, Footer, HeroSlider, CartProvider, ShopFilters, FaqAccordion
    admin/              # AdminShell, ProductManager, OrderManager, InventoryManager, FaqManager, AdminUsersManager
    account/            # AccountDashboard (tabbed customer portal)
    auth/               # ProfileForm, SignOutButton
  config/               # Central shipping configuration
  constants/            # MongoDB collection names and domain enums
  lib/
    auth.ts             # Server-side Better Auth configuration
    auth-client.ts      # Client-side Better Auth React client
    auth-server.ts      # Server-side session, RBAC, and customPermissions guards
    mongodb.ts          # Cached MongoDB client & database helpers
    db/                 # Typed collection accessors & idempotent index definitions
    permissions/        # RBAC role-permission matrix
    security/           # Distributed rate limiter, trusted proxy IP extraction, CSV sanitizer
    services/           # Storefront queries, store settings, Sharp image sanitizer, audit logging
    validations/        # Zod schemas
  modules/
    orders/             # Order state machine & stock restoration rules
    payments/           # Extensible payment provider abstraction (COD active)
  types/                # Strict TypeScript document interfaces
scripts/
  bootstrap-super-admin.mjs
tests/
  core.test.ts
  security-regression.test.ts
docs/                   # Architecture, schema, auth, security review, testing, and deployment docs
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a local `.env` file (excluded from Git). Never commit `.env` or secret credentials.

### 3. Bootstrap the First `SUPER_ADMIN`

```bash
SUPER_ADMIN_EMAIL=admin@volerio.local SUPER_ADMIN_PASSWORD=YourStrongPassword SUPER_ADMIN_NAME="Volerio Super Admin" npm run bootstrap:admin
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

| Variable | Description | Required |
| --- | --- | --- |
| `MONGODB_URI` | MongoDB connection string (Atlas or standalone). | Yes |
| `MONGODB_DB_NAME` | Target database name (defaults to URI database if omitted). | Optional |
| `BETTER_AUTH_SECRET` | Cryptographically random secret (32+ chars) for Better Auth session signing. | Yes |
| `BETTER_AUTH_URL` | Application base URL (e.g., `http://localhost:3000` or `https://your-app.vercel.app`). | Yes |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Optional public base URL for client auth calls. | Optional |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for product image uploads. | Optional |
| `CLOUDINARY_API_KEY` | Cloudinary API key. | Optional |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret. | Optional |
| `TRUST_PROXY` | Set `"true"` only behind a reverse proxy that sets `X-Forwarded-For` / `X-Real-IP`. | Optional |
| `TRUST_PROXY_PROVIDER` | Set `"vercel"` or `"cloudflare"` to trust provider-specific client IP headers. | Optional |

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Run strict TypeScript typechecking |
| `npm test` | Run unit & security regression tests (`tests/core.test.ts`, `tests/security-regression.test.ts`) |
| `npm run bootstrap:admin` | Create initial `SUPER_ADMIN` account via environment variables |

---

## Deployment (Vercel)

1. Push/merge your branch to `main` on GitHub and import the repository in **Vercel**.
2. Set `MONGODB_URI`, `MONGODB_DB_NAME`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL` (using `https://`) in Vercel Project Settings -> Environment Variables (plus Cloudinary keys if direct uploads are enabled).
3. Ensure MongoDB Atlas Network Access permits connections from Vercel.
4. If starting with a fresh production database, run `npm run bootstrap:admin` against the production database.

See [docs/deployment-guide.md](docs/deployment-guide.md) for full details.

---

## Documentation

- [Project Overview](docs/project-overview.md)
- [System Architecture](docs/architecture.md)
- [Database Schema](docs/database-schema.md)
- [Authentication & Authorization](docs/authentication-and-authorization.md)
- [UI/UX Design System](docs/ui-design-system.md)
- [API Documentation](docs/api-documentation.md)
- [Business Rules](docs/business-rules.md)
- [Payment Architecture](docs/payment-architecture.md)
- [Inventory Management](docs/inventory-management.md)
- [Security Guidelines](docs/security/security-guidelines.md)
- [Final Security Review](docs/security/final-security-review.md)
- [Testing Strategy](docs/testing-strategy.md)
- [Deployment Guide](docs/deployment-guide.md)
- [Development Roadmap](docs/development-roadmap.md)
- [Development Progress](DEVELOPMENT_PROGRESS.md)
- [Contributing Guidelines](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)
