<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Veloura Project Guidelines

### Overview
- **Project:** Veloura — Premium Beauty & Cosmetics E-commerce Platform (USA-imported products for Bangladesh).
- **Stack:** Next.js (App Router, `src/` directory), React, TypeScript (`strict: true`), Tailwind CSS v4, shadcn/ui, MongoDB (`mongodb` driver), and Better Auth (`@better-auth/mongo-adapter`).

### Architecture & Code Standards
- Keep all database (`src/lib/mongodb.ts`) and authentication (`src/lib/auth.ts`) logic strictly server-side; use `src/lib/auth-client.ts` for client components.
- Never hardcode credentials, print `.env` values, or commit `.env` or any environment files (including example env files).
- Avoid `any` types and do not disable TypeScript or ESLint checks.
- Verify changes with `npm run lint`, `npx tsc --noEmit`, and `npm run build` before committing.

### Git & Pull Request Workflow
- **Never push directly to `main`.** Always create or use a feature branch and submit a Pull Request to `https://github.com/Exploit-Inject/Veloura` for admin review.
- **Do not use conventional commit prefixes** such as `feat:`, `fix:`, `docs:`, `style:`, or `chore:`. Write clear, descriptive commit titles and bodies explaining what changed and why.
- Never force-push or overwrite existing remote history.
