# Volerio (Veloura) — Final Pre-Production Security Review

**Review Type:** Final Independent Security Validation (Pre-Production)  
**Scope:** Application architecture, authentication, RBAC, MongoDB queries, rate limiting, image uploads, CSV exports, e-commerce business logic, security headers, and automated regression tests.  
**Restrictions Observed:** No restricted files (`USER.md`, `USERS.md`, `.env*`) were accessed or modified; no destructive tests were executed; no real customer data was exposed.

---

## 1. Verified & Fixed Vulnerabilities

### Stage 1 & 2 Fixes (Verified in Codebase & Regression Tests)
1. **Unauthenticated Admin UI Routes (Fixed):**
   - Moved `/admin/login` to `src/app/(admin-auth)/admin/login/page.tsx` and added `src/app/(admin)/admin/layout.tsx` enforcing `requireRole(["SUPER_ADMIN", "ADMIN", "STAFF"], "/admin/login")`.
   - Verified unauthenticated requests to `/admin/settings`, `/admin/customers`, `/admin/reports`, `/admin/coupons`, `/admin/banners` return `307` redirecting to `/admin/login`.
2. **Notification IDOR (`PATCH /api/notifications`) (Fixed):**
   - Scoped `updateOne` in `src/app/api/notifications/route.ts` to `{ _id, userId }` (plus `targetRole` for admin roles), returning `404` for unauthorized IDs.
3. **Coupon `perCustomerLimit` & Concurrent `usageLimit` Race (Fixed):**
   - Updated `POST /api/checkout` (`src/app/api/checkout/route.ts`) to enforce `perCustomerLimit` against non-cancelled orders and claim coupon slots atomically via `findOneAndUpdate` with `$expr: { $lt: ["$usedCount", "$usageLimit"] }`.
4. **Unescaped MongoDB `$regex` Inputs (Fixed):**
   - Escaped regex metacharacters in `src/lib/services/storefront.ts`, `src/app/api/orders/route.ts`, `src/app/api/customers/route.ts`, and `src/app/api/products/route.ts`.
5. **Distributed Rate Limiting & Concurrent `upsert` Race (Fixed):**
   - Added `checkDistributedRateLimit` (`src/lib/security/distributed-rate-limit.ts`) backed by MongoDB `rate_limits` (with TTL index on `expiresAt`) and wired it into `POST /api/auth/[...all]`, `POST /api/checkout`, `POST /api/contact`, and `POST /api/uploads`.
   - Added `E11000` duplicate-key retry on concurrent initial upserts; verified 8 concurrent `POST /api/contact` requests produced exactly 5 `201`s and 3 `429`s.
6. **Trusted Proxy IP Spoofing (`getClientIp`) (Fixed):**
   - Hardened `src/lib/security/rate-limit.ts` so `x-vercel-forwarded-for` is only trusted when `VERCEL=1` or `TRUST_PROXY_PROVIDER=vercel`, `cf-connecting-ip` only when `TRUST_PROXY_PROVIDER=cloudflare`, and `x-forwarded-for` (rightmost hop) / `x-real-ip` only when `TRUST_PROXY=true`.
7. **Secure Image Decoding & Re-Encoding with Sharp (Fixed):**
   - `sanitizeAndReencodeImage` in `src/lib/services/image-storage.ts` decodes uploaded JPEG/PNG/WebP buffers with `sharp` (`failOn: "error"`, `limitInputPixels: 100_000_000`), verifies decoded format & dimensions (`<= 10000`), strips EXIF/GPS/XMP/ICC metadata, and re-encodes into clean raster images before Cloudinary upload.
   - `POST /api/uploads` runs `sanitizeAndReencodeImage` before checking Cloudinary configuration so malformed or corrupt pixel streams are rejected (`400`) even when Cloudinary is not configured.
8. **Distributed Rate-Limit Outage Policy (Fixed):**
   - `evaluateDistributedRateLimit` in `src/lib/security/rate-limit.ts` supports explicit `fail-closed` (returns `503` on MongoDB outage for `/api/auth/[...all]`, `/api/checkout`, `/api/uploads`) vs `fallback-memory` (bounded per-instance fallback for `/api/contact`, explicitly tagged `mode: "in-memory-fallback"`).
8. **CSV Formula Injection (Fixed):**
   - Created `src/lib/security/csv.ts` (`escapeCsvCell`) neutralizing `=`, `+`, `-`, `@`, `|`, leading whitespace, control characters (`\t`, `\r`, `\n`), and NUL bytes across `GET /api/products/csv` and `GET /api/reports?export=csv`.
9. **Production-Only HSTS & Report-Only CSP (Fixed):**
   - Configured `next.config.ts` to emit `Strict-Transport-Security` only when `NODE_ENV === "production"`, `Content-Security-Policy-Report-Only` tailored to Next.js/Better Auth/Cloudinary, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `X-DNS-Prefetch-Control: off`, `X-Permitted-Cross-Domain-Policies: none`, and `Permissions-Policy`.

---

## 2. Verification & Test Coverage

- **Automated Unit & Regression Tests (`npm test`):** `9/9` passed (`tests/core.test.ts` and `tests/security-regression.test.ts`), covering RBAC + `customPermissions`, order & payment state machines, `getClientIp` proxy spoofing resistance, `checkRateLimit`, `escapeCsvCell` formula injection vectors, and `validateImageMagicBytes` (SVG, polyglot PNG, oversized PNG, valid PNG/JPEG).
- **Static Analysis & Build:** `npm run lint` (`0` errors, `0` warnings), `npx tsc --noEmit` (`0` errors), and `npm run build` (`36` routes built) verified.
- **Live Non-Destructive Checks (`http://localhost:3000`):** Verified checkout price-tampering rejection, IDOR protection on orders, RBAC isolation for custom `STAFF` accounts, spoofed image upload rejection (`400`), and concurrent rate limiting (`429`).

---

## 3. Remaining Risks

1. **In-Memory Fallback During MongoDB Outage (Contact Endpoint):**
   - `/api/contact` uses `fallback-memory` during a MongoDB outage to preserve customer support availability; across `N` serverless/app instances, up to `N * limit` requests per minute are allowed until MongoDB recovers. Critical endpoints (`auth`, `checkout`, `uploads`) fail closed (`503`).
2. **CSP Currently in Report-Only Mode & `'unsafe-inline'`:**
   - `Content-Security-Policy-Report-Only` is deployed in `next.config.ts` (including `'unsafe-inline'` for Next.js static hydration scripts) to observe violations without breaking static routes. Moving to enforced `Content-Security-Policy` with per-request nonces requires dynamic middleware (`proxy.ts`) and verification across all pages.
3. **Direct-Client Rate Limit Keying Without Trusted Proxy:**
   - If deployed behind a reverse proxy without setting `TRUST_PROXY=true` (or `TRUST_PROXY_PROVIDER`), `getClientIp()` returns `"direct-client"` so all users share one bucket; conversely, enabling `TRUST_PROXY=true` without a proxy that strips/overwrites `X-Forwarded-For` allows header spoofing.

---

## 4. Untested Areas

- **Real Cloudinary Upload & CDN Delivery:** Cloudinary credentials are not configured in this environment, so `uploadProductImage` transmission to `api.cloudinary.com` and Cloudinary's server-side re-encoding were not executed end-to-end.
- **Desktop Spreadsheet App Opening:** CSV exports were validated via unit assertions (`escapeCsvCell`), not opened in native Microsoft Excel or LibreOffice Calc binaries.
- **Multi-Node Production Load Test:** Distributed rate limiting concurrency was tested against a single local Next.js process connected to MongoDB, not across multiple separate production containers.

---

## 5. External Configuration Requirements Before Production

1. **Trusted Proxy Configuration:** Set `VERCEL=1` (automatic on Vercel), `TRUST_PROXY_PROVIDER=cloudflare` (if behind Cloudflare), or `TRUST_PROXY=true` (only if your reverse proxy overwrites/appends `X-Forwarded-For`).
2. **Cloudinary Credentials:** Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in production environment variables to enable cloud image uploads and CDN transformation/re-encoding.
3. **HTTPS & HSTS:** Serve production exclusively over HTTPS so `Strict-Transport-Security` (`max-age=31536000; includeSubDomains`) is enforced safely.
4. **Better Auth & MongoDB:** Ensure `BETTER_AUTH_SECRET` (high-entropy 32+ byte secret), `BETTER_AUTH_URL` (production HTTPS origin), and least-privilege MongoDB Atlas credentials are configured in production.

*This review does not claim the application is completely secure; continuous dependency auditing (`npm audit`), CSP rollout, and production environment verification remain ongoing operational responsibilities.*
