# Veloura

**Premium Beauty & Cosmetics E-commerce Platform** — USA-imported skincare, makeup, and beauty essentials for Bangladesh, priced in Bangladeshi Taka (BDT) with Cash on Delivery (COD) and a role-protected Admin Dashboard.

---

## Key Features

### Customer Storefront
- **Dynamic Homepage & Catalog (`/`, `/shop`, `/products/[slug]`):** Announcement bar, hero & promotional banners, categories, featured products, best sellers, new arrivals, multi-criteria filtering (category, brand, BDT price range, skin type, stock), full-text search, sorting, pagination, and JSON-LD `Product` structured data.
- **Shopping Cart & Wishlist (`/cart`, `/account/wishlist`):** Guest-persisted cart with live server-side price and stock validation (`/api/cart/validate`), plus registered customer wishlists (`/api/wishlist`).
- **Checkout & COD Orders (`/checkout`):** Guest and registered checkout with Inside Dhaka / Outside Dhaka shipping zones, coupon validation, idempotency protection, and atomic stock reservation (`/api/checkout`).
- **Customer Account (`/login`, `/register`, `/account`, `/account/orders`):** Better Auth email/password authentication, profile management, and order tracking.
- **Support & Policies (`/about`, `/contact`, `/faq`, `/shipping-policy`, `/return-policy`, `/privacy-policy`, `/terms`):** Interactive customer inquiry form (`/api/contact`) and SEO `sitemap.xml` / `robots.txt`.

### Admin Dashboard (`/admin`)
- **Role-Based Access Control (RBAC):** Server-enforced permissions for `SUPER_ADMIN`, `ADMIN`, `STAFF`, and `CUSTOMER` (`src/lib/permissions/rbac.ts`, `src/lib/auth-server.ts`).
- **Live Analytics (`/admin/dashboard`):** Real-time MongoDB aggregations for collected COD revenue, order counts, customer/product counts, low-stock alerts, and recent orders.
- **Product Management (`/admin/products`, `/admin/categories`, `/admin/brands`):** Create, edit, publish/unpublish, archive, duplicate SKU/slug protection, Cloudinary-ready image upload boundary (`/api/uploads`), and all-or-nothing validated CSV import/export (`/api/products/csv`).
- **Order & COD Management (`/admin/orders`):** Controlled order state machine, courier & tracking updates, printable invoices, COD collection confirmation (`/api/orders/[id]/payment`), and automatic stock restoration on cancellation/return.
- **Inventory & Suppliers (`/admin/inventory`, `/admin/suppliers`):** USA import batch tracking, configurable expiry warnings, low-stock alerts, and immutable `inventory_movements` audit trail.
- **CRM, Marketing & Reports (`/admin/customers`, `/admin/coupons`, `/admin/banners`, `/admin/reviews`, `/admin/reports`, `/admin/settings`):** Customer spending insights, discount coupons, scheduled banners, verified-purchase review moderation, date-filtered CSV revenue reports, and configurable shipping/support settings.

---

## Technology Stack

- **Framework:** Next.js 16 (App Router, `src/` directory)
- **Language:** TypeScript (`strict: true`)
- **UI & Styling:** React 19, Tailwind CSS v4, shadcn/ui, Lucide Icons, Sonner
- **Database:** MongoDB (official `mongodb` Node.js driver across 19 indexed collections)
- **Authentication:** Better Auth (`@better-auth/mongo-adapter`)
- **Validation:** Zod
- **Testing & Linting:** Node.js Test Runner (`node:test`), ESLint

---

## Project Structure

```text
src/
  app/
    (storefront)/       # Storefront pages (/, /shop, /products/[slug], /cart, /checkout, /account, info pages)
    (admin)/            # Protected Admin Portal (/admin/dashboard, /products, /orders, /inventory, etc.)
    api/                # REST Route Handlers (auth, products, cart, checkout, orders, inventory, reports, etc.)
  components/
    ui/                 # shadcn/ui primitives
    shared/             # Reusable PriceDisplay, ProductCard, Breadcrumbs, Pagination, Empty/Error states
    storefront/         # Header, Footer, CartProvider, ShopFilters, ProductActions
    admin/              # AdminShell, ProductManager, OrderManager, InventoryManager
    auth/               # ProfileForm, SignOutButton
  config/               # Central shipping configuration
  constants/            # 19 MongoDB collection names and domain enums
  lib/
    auth.ts             # Server-side Better Auth configuration
    auth-client.ts      # Client-side Better Auth React client
    auth-server.ts      # Server-side session & RBAC guards
    mongodb.ts          # Cached MongoDB client & database helpers
    db/                 # Typed collection accessors & idempotent index definitions
    permissions/        # RBAC role-permission matrix
    security/           # Rate limiter
    services/           # Storefront queries, image storage boundary, audit logging
    validations/        # Zod schemas
  modules/
    orders/             # Order state machine & stock restoration rules
    payments/           # Extensible payment provider abstraction (COD active)
  types/                # Strict TypeScript document interfaces
scripts/
  bootstrap-super-admin.mjs
tests/
  core.test.ts
docs/                   # Full architecture, schema, auth, security, testing, and deployment docs
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Ensure your local `.env` file (ignored by Git) defines the required variables:

| Variable | Description | Required |
| --- | --- | --- |
| `MONGODB_URI` | MongoDB connection string (Atlas or standalone). | Yes |
| `MONGODB_DB_NAME` | Target database name (defaults to URI database if omitted). | Optional |
| `BETTER_AUTH_SECRET` | Cryptographically random secret for Better Auth session signing. | Yes |
| `BETTER_AUTH_URL` | Application base URL (e.g., `http://localhost:3000`). | Yes |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Optional public base URL for client auth calls. | Optional |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for product image uploads. | Optional |
| `CLOUDINARY_API_KEY` | Cloudinary API key. | Optional |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret. | Optional |

### 3. Bootstrap the First `SUPER_ADMIN`

```bash
SUPER_ADMIN_EMAIL=admin@veloura.com SUPER_ADMIN_PASSWORD=YourStrongPassword SUPER_ADMIN_NAME="Veloura Super Admin" npm run bootstrap:admin
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run automated unit tests (`tests/core.test.ts`) |
| `npm run bootstrap:admin` | Create initial `SUPER_ADMIN` account via environment variables |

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
- [Security Guidelines](docs/security-guidelines.md)
- [Testing Strategy](docs/testing-strategy.md)
- [Deployment Guide](docs/deployment-guide.md)
- [Development Roadmap](docs/development-roadmap.md)
- [Development Progress](DEVELOPMENT_PROGRESS.md)
- [Contributing Guidelines](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)
