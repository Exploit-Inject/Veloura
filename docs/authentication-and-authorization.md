# Authentication & Authorization

## Overview
Veloura uses **Better Auth** (`src/lib/auth.ts`) backed by MongoDB (`@better-auth/mongo-adapter` with `usePlural: true`) for email/password authentication, secure HTTP-only cookie sessions, and server-side Role-Based Access Control (RBAC).

---

## Roles & Permissions

| Role | Access Scope |
| --- | --- |
| `SUPER_ADMIN` | Full access to all modules, admin user management, settings, and audit logs. |
| `ADMIN` | Products, categories, brands, orders, refunds, inventory, customers, coupons, reviews, content, and reports. |
| `STAFF` | Operational access (`products:read`, `orders:read`, `orders:update`, `inventory:read`, `inventory:write`, `reviews:moderate`). |
| `CUSTOMER` | Personal account profile (`/account`), personal orders, addresses, and wishlist. |

Permission definitions and helpers live in `src/lib/permissions/rbac.ts`.

---

## Server-Side Enforcement
All authorization checks are enforced on the server via `src/lib/auth-server.ts`:
- `getServerSession()` — Reads the session from request headers and rejects inactive users (`isActive === false`).
- `requireAuth()` — Redirects unauthenticated users to `/login`.
- `requireRole(allowedRoles)` — Restricts Server Components to authorized roles.
- `requirePermission(permission)` — Enforces fine-grained RBAC permissions.
- `requireApiAuth()` / `requireApiPermission(permission)` — Returns `401` / `403` JSON responses for Route Handlers.

### Privilege Escalation Prevention
- In `src/lib/auth.ts`, `user.additionalFields.role` and `user.additionalFields.isActive` are configured with `input: false` and default `role: "CUSTOMER"`.
- Public `/register` requests cannot supply or override `role` or `isActive`.
- `/api/account/profile` (`PATCH`) validates input with Zod (`updateProfileSchema`) and only updates `name` and `phone`.
- There is no public admin registration endpoint.

---

## Bootstrapping the First `SUPER_ADMIN`
Run the controlled CLI script (`scripts/bootstrap-super-admin.mjs`) with environment variables (never hardcoded):

```bash
SUPER_ADMIN_EMAIL=admin@veloura.com SUPER_ADMIN_PASSWORD=YourStrongPassword SUPER_ADMIN_NAME="Veloura Super Admin" npm run bootstrap:admin
```

The script aborts automatically if a `SUPER_ADMIN` already exists in the `users` collection.

---

## Routes
- **Customer:** `/login`, `/register`, `/account`
- **Admin:** `/admin/login`, `/admin`, `/admin/dashboard`
- **API:** `/api/auth/[...all]`, `/api/account/profile`
