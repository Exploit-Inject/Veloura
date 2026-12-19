# Contributing to Veloura

## Branch & Pull Request Workflow
1. Never push directly to `main`.
2. Create a descriptive feature branch from `main` (for example, `phase-03/auth-rbac`).
3. Write clear, descriptive commit titles and bodies explaining what changed and why. Do not use conventional commit prefixes (`feat:`, `fix:`, `docs:`, `style:`, `chore:`).
4. Never commit `.env` or any environment files.
5. Run all verification checks before committing:
   - `npm run lint`
   - `npx tsc --noEmit`
   - `npm run build`
6. Open a Pull Request against `main` for admin review.
