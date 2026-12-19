# Veloura Security Guidelines

1. **Server-Side Auth & RBAC:** Every protected API route and Server Component validates Better Auth sessions and RBAC permissions (`src/lib/auth-server.ts`, `src/lib/permissions/rbac.ts`). Client-side checks are never trusted.
2. **Privilege Escalation Prevention:** `role` and `isActive` have `input: false` in Better Auth `additionalFields`, and there is no public admin registration endpoint.
3. **Server-Authoritative Pricing & Stock:** Checkout (`POST /api/checkout`) and cart validation (`POST /api/cart/validate`) always compute prices, coupons, shipping, and atomic stock deductions (`$gte: qty`) on the server.
4. **HTTP Security Headers:** Configured in `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
5. **Rate Limiting:** `src/lib/security/rate-limit.ts` provides sliding-window rate limiting for sensitive endpoints.
6. **Secrets & Environment:** `.env*` is excluded by `.gitignore`. Never commit or log credentials.
7. **Audit Logging:** Sensitive admin mutations write immutable entries to `audit_logs`.
