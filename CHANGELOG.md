# Changelog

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
