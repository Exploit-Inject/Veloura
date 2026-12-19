# Veloura System Architecture

## Architectural Principles
- **Next.js App Router (`src/app`):** Server Components by default; Client Components only where interactivity is required.
- **Strict Server/Client Boundary:** Database (`src/lib/mongodb.ts`, `src/lib/db/*`) and Better Auth server instance (`src/lib/auth.ts`) are strictly server-side. Client components interact via API routes, Server Actions, and `src/lib/auth-client.ts`.
- **Validation & Type Safety:** TypeScript `strict: true` combined with Zod schemas in `src/lib/validations/`.
- **Modular Domain Structure:** Constants (`src/constants/`), types (`src/types/`), database layer (`src/lib/db/`), and upcoming domain modules (`src/modules/`).

## High-Level Request Flow
1. **Client / Browser** sends requests to Next.js App Router pages or `/api/*` Route Handlers.
2. **Auth & RBAC Layer** validates the Better Auth session and server-side role permissions.
3. **Validation Layer** parses and validates inputs with Zod.
4. **Database Layer** executes typed MongoDB operations using cached connections and indexed collections.
