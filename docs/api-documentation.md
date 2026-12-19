# Veloura API Documentation

## Authentication
- `GET/POST /api/auth/[...all]` — Better Auth endpoints (`/api/auth/ok`, `/api/auth/get-session`, `/api/auth/sign-in/email`, `/api/auth/sign-up/email`, `/api/auth/sign-out`)
- `GET/PATCH /api/account/profile` — Authenticated user profile

## Catalog & Uploads
- `GET/POST /api/products` — List/filter (admin `products:read`) or create product (`products:write`)
- `PATCH/DELETE /api/products/[id]` — Update, toggle flags, archive, or delete product
- `GET/POST /api/products/csv` — CSV template (`?template=1`), export, and all-or-nothing bulk import
- `GET/POST /api/categories` — List or create category (`categories:manage`)
- `GET/POST /api/brands` — List or create brand (`brands:manage`)
- `GET/POST /api/uploads` — Image upload boundary (Cloudinary when configured, 5 MB JPEG/PNG/WebP)

## Cart, Checkout, Orders & Payments
- `POST /api/cart/validate` — Server-side stock & price validation
- `GET/POST/DELETE /api/wishlist` — Customer wishlist
- `GET/POST /api/checkout` — Shipping config & atomic COD order creation
- `GET /api/orders` — Admin order list or customer `?scope=mine`
- `GET/PATCH /api/orders/[id]` — Order detail & status/courier updates
- `PATCH /api/orders/[id]/payment` — COD collection & refund status updates

## Operations, CRM & Analytics
- `GET/POST /api/inventory`, `GET/POST /api/suppliers`
- `GET/PATCH /api/customers`
- `GET/POST /api/coupons`, `GET/POST /api/banners`
- `GET/POST /api/reviews`, `PATCH /api/reviews/[id]`
- `GET/PATCH /api/notifications`, `POST /api/contact`
- `GET/PUT /api/settings`, `GET /api/reports`
