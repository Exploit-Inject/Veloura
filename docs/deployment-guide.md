# Veloura Deployment Guide (Vercel + MongoDB Atlas)

## Prerequisites
- **MongoDB Atlas** cluster (or replica set) with `MONGODB_URI` configured.
- **Vercel** project connected to `https://github.com/Exploit-Inject/Veloura`.

## Required Environment Variables (Set in Vercel Project Settings)
- `MONGODB_URI` — Production MongoDB Atlas connection string.
- `MONGODB_DB_NAME` — Target database name (optional if specified in `MONGODB_URI`).
- `BETTER_AUTH_SECRET` — Strong 32+ byte random secret.
- `BETTER_AUTH_URL` — Production URL (e.g., `https://veloura.com`).
- `NEXT_PUBLIC_BETTER_AUTH_URL` — Optional public base URL if different from origin.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Optional, required only when using cloud image uploads.

## Production Checklist
1. Ensure database indexes are initialized (`ensureDatabaseIndexes()`).
2. Bootstrap the first `SUPER_ADMIN` using `npm run bootstrap:admin` with `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` set.
3. Verify `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build` pass before deploying.
4. Confirm HTTPS is enforced so Better Auth cookies operate securely in production.
