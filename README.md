<div align="center">

# ✨ Volerio — Full-Stack Beauty & Cosmetics E-Commerce Platform

**A modern, production-oriented beauty & cosmetics e-commerce platform and RBAC Admin Control Center built for Bangladesh with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, MongoDB, Better Auth, and Sharp.**

[![Next.js](https://img.shields.io/badge/Next.js-16_App_Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Node_Driver-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![BetterAuth](https://img.shields.io/badge/Better_Auth-Session_%2B_RBAC-FF6B35?style=for-the-badge)](https://www.better-auth.com/)
[![Sharp](https://img.shields.io/badge/Sharp-Image_Sanitization-99CC00?style=for-the-badge)](https://sharp.pixelplumbing.com/)

[View Repository](https://github.com/Exploit-Inject/Veloura) • [Report Issue](https://github.com/Exploit-Inject/Veloura/issues) • [Developer Profile](https://github.com/CodeWithTanim)

</div>

---

## 📌 Project Overview

**Volerio** is a full-stack single-vendor beauty and cosmetics e-commerce platform tailored for imported skincare, makeup, lip care, sun care, hair care, and fragrance products in Bangladesh (priced in **BDT / ৳**).

It pairs a responsive, luxury editorial storefront with a **role-protected Admin Control Center** backed by **MongoDB**, **Better Auth**, **Sharp** image sanitization, and **server-authoritative checkout & inventory concurrency**—built without third-party payment gateway lock-in (Cash on Delivery active, extensible provider architecture ready for future SSLCommerz or Stripe integration).

---

## 🛠️ Tech Stack

| Layer | Technologies & Libraries |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, Server Components, Turbopack), React 19, TypeScript (`strict: true`) |
| **Styling & UI** | Tailwind CSS v4, shadcn/ui, Lucide Icons, Sonner Toast Notifications, Google Fonts (`Plus Jakarta Sans`, `Cormorant Garamond`) |
| **Database** | MongoDB (Official `mongodb` Node.js driver across 19+ indexed collections) |
| **Authentication & RBAC** | Better Auth (`@better-auth/mongo-adapter`), Role-Based Access Control (`SUPER_ADMIN`, `ADMIN`, `STAFF`, `CUSTOMER`) + custom per-user module permissions |
| **Security & Validation** | Zod, Sharp (`sharp` pixel decoding & EXIF stripping), MongoDB distributed rate limiting, CSV formula neutralization, Report-Only CSP |
| **Media & SEO** | Cloudinary upload integration, dynamic `sitemap.xml` & `robots.txt`, JSON-LD `Product` structured data, dynamic `generateMetadata` |
| **Testing & QA** | Node.js Test Runner (`node:test`), ESLint, TypeScript `tsc --noEmit` |

---

## ✨ Complete Feature Set

### 🌐 Customer Storefront
* **High-Conversion Homepage (`/`):**
  * Responsive header with brand logo, live search bar, hotline, account, wishlist, and cart badge (`Header.tsx`).
  * Full-viewport auto-sliding **Hero Showcase** (`HeroSlider.tsx`) powered by admin-managed `HERO` banners with swipe and manual slide controls.
  * Curated product sections: **Flash Sale**, **New Arrivals**, **Hot Sale**, and **For You** (personalized recommendations shown exclusively to signed-in customers based on purchase history, wishlist, and search activity).
* **Shop Catalog & Multi-Facet Filtering (`/shop`):**
  * **48 products per page** with pagination, category/brand/skin-type/BDT-price/in-stock filters, sorting (newest, price low-to-high, price high-to-low), and escaped case-insensitive regex search across product names, descriptions, SKUs, brands, and categories.
* **Product Detail Pages (`/products/[slug]`):**
  * Multi-image gallery, regular vs. sale pricing and discount percentage, ingredients, benefits, usage instructions, skin-type compatibility, country of origin, verified-purchase customer reviews, related products, and JSON-LD `Product` schema.
* **Shopping Cart & Wishlist (`/cart`, `/account/wishlist`):**
  * Persistent cart (`localStorage`) with live server-side price & stock validation (`POST /api/cart/validate`) and authenticated wishlists (`GET/POST /api/wishlist`).
* **Smart Checkout & COD Orders (`/checkout`):**
  * Supports both **guest checkout** and **registered customer checkout**.
  * **Logged-in Auto-Prefill:** Automatically loads profile info and saved addresses with one-click address selection or manual new-address entry (with option to save to account).
  * Inside Dhaka / Outside Dhaka shipping zones, server-validated coupons, idempotency protection, and atomic `$gte: qty` stock reservation (`POST /api/checkout`).
* **Customer Account Portal (`/account`, `/account/orders`, `/login`, `/register`):**
  * URL-synced dashboard tabs (`My Account`, `My Order`, `Addresses`, `My Profile`, `Notification`, `Help & Support`) that preserve the active tab across page reloads.
  * Real-time profile updates, saved address book (add, delete, set default), notifications, and private order tracking.
* **Bilingual Policies, Vision-Friendly FAQs & Support:**
  * **Admin-Managed FAQs (`/faq`):** Searchable, category-filterable accordion designed with high-contrast accessible typography.
  * **Bilingual Policies (`/return-policy`, `/privacy-policy`, `/terms`):** Complete **English + Bengali (`বাংলা`)** Return & Refund Policy, Privacy Policy, and Terms & Conditions, plus `/about`, `/shipping-policy`, and rate-limited `/contact` inquiry form.

---

### ⚙️ Admin Control Center (`/admin`)
* **Persistent Fixed Sidebar & Protected Layout (`AdminShell.tsx` & `/admin/layout.tsx`):**
  * Server-enforced role guard (`SUPER_ADMIN`, `ADMIN`, `STAFF`), dedicated split-panel `/admin/login`, and dynamic sidebar filtering based on each user's assigned permissions.
* **Team & Custom Role Management (`/admin/users`):**
  * Create **Managers (`STAFF`)** or **Admins (`ADMIN`)** with custom role titles (e.g., *Store Manager*, *Order Coordinator*, *Inventory Manager*), quick presets, granular module permission checkboxes, and instant account suspension/activation.
* **Live Analytics Dashboard (`/admin/dashboard`):**
  * Real-time MongoDB aggregations for collected COD revenue, order counts, customer/product counts, low-stock alerts, and recent orders.
* **Product, Category & Brand Management (`/admin/products`, `/admin/categories`, `/admin/brands`):**
  * Full CRUD, publish/archive controls, Flash Sale & Featured toggles, duplicate SKU/slug protection, Cloudinary-ready image uploads (`/api/uploads`), and all-or-nothing validated CSV import/export (`/api/products/csv`).
* **Order & COD Management (`/admin/orders`):**
  * Controlled order state machine (`PENDING -> CONFIRMED -> PROCESSING -> SHIPPED -> DELIVERED`, plus `CANCELLED` / `RETURN_REQUESTED` / `RETURNED` with automatic inventory restoration), courier tracking, printable invoices, and COD collection confirmation (`/api/orders/[id]/payment`).
* **Inventory & Suppliers (`/admin/inventory`, `/admin/suppliers`):**
  * Import batch tracking, configurable expiry warnings, low-stock alerts, negative-stock prevention, immutable `inventory_movements` history, and supplier directory.
* **CRM, Marketing, FAQs, Reports & Settings:**
  * Manage customers (`/admin/customers`), coupons (`/admin/coupons`), hero/promo banners (`/admin/banners`), verified-purchase reviews (`/admin/reviews`), contact messages (`/admin/messages`), storefront FAQs (`/admin/faqs`), date-filtered CSV sales reports (`/admin/reports`), and dynamic Company Name / shipping / social links (`/admin/settings`).

---

## 🔒 Security Hardening & Architecture

* **Zero Client Trust:** All prices, discounts, shipping charges, stock deductions, and role/permission checks are enforced server-side. `role` and `isActive` are locked (`input: false`) on public signup.
* **Distributed Rate Limiting & Outage Policy:** MongoDB-backed fixed-window rate limiter (`rate_limits` TTL collection with `E11000` retry) enforcing **fail-closed (`503`)** on `auth`, `checkout`, and `uploads` during DB outages, and bounded in-memory fallback on `/api/contact`.
* **Trusted Proxy IP Extraction:** Ignores spoofable `X-Forwarded-For` and edge headers unless `VERCEL=1`, `TRUST_PROXY_PROVIDER`, or `TRUST_PROXY=true` is explicitly configured.
* **Sharp Image Sanitization:** Decodes uploaded JPEG/PNG/WebP images (`failOn: "error"`, `100 MP` guard), rejects `.svg`/`.html`/executables and `<svg`/`<script` polyglots, strips EXIF/GPS/XMP/ICC metadata, and re-encodes to clean raster files.
* **CSV Formula Injection & HTTP Headers:** Neutralizes spreadsheet formula prefixes across CSV exports (`src/lib/security/csv.ts`) and configures `Content-Security-Policy-Report-Only`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and production-only HSTS (`next.config.ts`).

---

## 📂 Project Structure

```text
Veloura/
├── public/images/
│   ├── hero/                     # Hero slider imagery
│   ├── logo/                     # Brand logo (logo.png)
│   └── products/                 # Product imagery
├── scripts/
│   └── bootstrap-super-admin.mjs # Controlled CLI SUPER_ADMIN provisioner
├── tests/
│   ├── core.test.ts              # RBAC, order/payment state machines, rate-limiter tests
│   └── security-regression.test.ts # Sharp sanitization, proxy IP, CSV & outage policy tests
├── docs/                         # Architecture, schema, auth, security review, testing & deployment docs
└── src/
    ├── app/
    │   ├── (storefront)/         # Storefront pages (/, /shop, /products/[slug], /cart, /checkout, /account, /faq, policies)
    │   ├── (admin)/              # Protected Admin Portal (/admin/*) with persistent fixed sidebar
    │   ├── (admin-auth)/         # Dedicated Admin login (/admin/login)
    │   ├── api/                  # REST Route Handlers (auth, admin/users, products, cart, checkout, orders, faqs, uploads, reports)
    │   ├── icon.svg              # Vector brand favicon
    │   ├── layout.tsx & globals.css
    ├── components/
    │   ├── ui/                   # shadcn/ui primitives
    │   ├── shared/               # PriceDisplay, ProductCard, Breadcrumbs, Pagination, Empty/Error states
    │   ├── storefront/           # Header, Footer, HeroSlider, CartProvider, ShopFilters, FaqAccordion
    │   ├── admin/                # AdminShell, ProductManager, OrderManager, InventoryManager, FaqManager, AdminUsersManager
    │   ├── account/              # AccountDashboard
    │   └── auth/                 # ProfileForm, SignOutButton
    ├── config/                   # Central shipping configuration
    ├── constants/                # MongoDB collection names and domain enums
    ├── lib/
    │   ├── auth.ts & auth-client.ts
    │   ├── auth-server.ts        # Server session, RBAC, and customPermissions guards
    │   ├── mongodb.ts            # Connection-pooled MongoDB client
    │   ├── db/                   # Typed collection accessors & index definitions
    │   ├── permissions/          # RBAC role-permission matrix
    │   ├── security/             # Distributed rate limiter, trusted proxy IP, CSV sanitizer
    │   ├── services/             # Storefront queries, store settings, Sharp image sanitizer, audit logging
    │   └── validations/          # Zod schemas
    ├── modules/
    │   ├── orders/               # Order state machine & stock restoration
    │   └── payments/             # Extensible payment provider abstraction (COD active)
    └── types/                    # Strict TypeScript document interfaces
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** `20+` and **npm**
- **MongoDB Atlas** cluster (or local MongoDB instance)

### 2. Environment Variables
Create a local `.env` file in the project root (excluded from Git; never commit secrets):

```env
MONGODB_URI=your_mongodb_connection_string
MONGODB_DB_NAME=your_database_name
BETTER_AUTH_SECRET=your_random_32_char_secret
BETTER_AUTH_URL=http://localhost:3000

# Optional: Cloudinary for direct admin image uploads
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Optional: Trusted reverse-proxy IP extraction ("vercel", "cloudflare", or TRUST_PROXY=true)
TRUST_PROXY=false
```

### 3. Install, Bootstrap Admin & Run

```bash
# Install dependencies
npm install

# Create the initial SUPER_ADMIN account in MongoDB
SUPER_ADMIN_EMAIL=admin@volerio.local SUPER_ADMIN_PASSWORD=YourStrongPassword SUPER_ADMIN_NAME="Volerio Super Admin" npm run bootstrap:admin

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the storefront and `/admin/login` for the Admin Portal.

---

## 🧪 Scripts & Verification

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Run strict TypeScript typechecking |
| `npm test` | Run unit & security regression tests |
| `npm run bootstrap:admin` | Provision the initial `SUPER_ADMIN` account |

---

## 📚 Documentation

- [Project Overview](docs/project-overview.md) • [System Architecture](docs/architecture.md) • [Database Schema](docs/database-schema.md)
- [Authentication & Authorization](docs/authentication-and-authorization.md) • [API Documentation](docs/api-documentation.md)
- [Security Guidelines](docs/security/security-guidelines.md) • [Final Security Review](docs/security/final-security-review.md)
- [Payment Architecture](docs/payment-architecture.md) • [Inventory Management](docs/inventory-management.md) • [Deployment Guide](docs/deployment-guide.md)

---

## 👨‍💻 Author & Maintainer

**MD SAMIUR RAHMAN TANIM**  
Full-Stack Software Engineer  
- GitHub: [@CodeWithTanim](https://github.com/CodeWithTanim)
- Repository: [Exploit-Inject/Veloura](https://github.com/Exploit-Inject/Veloura)
