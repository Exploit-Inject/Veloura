# Veloura

Premium Beauty & Cosmetics E-commerce Platform for imported USA beauty and cosmetics products in Bangladesh.

## Technology Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript (strict mode)
- **UI & Styling:** React, Tailwind CSS, shadcn/ui
- **Database:** MongoDB (official Node.js driver)
- **Authentication:** Better Auth (`@better-auth/mongo-adapter`)
- **Linting:** ESLint

## Project Structure

```text
src/
  app/
    api/
      auth/
        [...all]/
          route.ts      # Better Auth Next.js API route handler
    globals.css         # Global styles and Tailwind/shadcn theme tokens
    layout.tsx          # Root layout, fonts, and metadata
    page.tsx            # Minimal Phase 01 landing page
  components/
    ui/                 # shadcn/ui components
  lib/
    auth.ts             # Server-side Better Auth instance
    auth-client.ts      # Client-side Better Auth React client
    mongodb.ts          # Cached MongoDB client and database helpers
    utils.ts            # Utility helpers (cn)
  types/
    index.ts            # Shared TypeScript type exports
```

## Installation

1. Install dependencies:

   ```bash
   npm install
   ```

2. Ensure your local `.env` file is configured with the required environment variables listed below.

## Environment Variables

| Variable | Description | Required |
| --- | --- | --- |
| `MONGODB_URI` | MongoDB connection string (Atlas or standalone). | Yes |
| `MONGODB_DB_NAME` | Target MongoDB database name (defaults to the database in `MONGODB_URI` if omitted). | Optional |
| `BETTER_AUTH_SECRET` | Cryptographically random secret used by Better Auth to sign sessions and tokens. | Yes |
| `BETTER_AUTH_URL` | Base URL of the application (e.g. `http://localhost:3000`). | Yes |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Optional public base URL for the client-side auth client if different from `window.location.origin`. | Optional |

## MongoDB Configuration

Database connectivity is managed in `src/lib/mongodb.ts`:

- Uses the official `mongodb` driver with connection pooling (`maxPoolSize: 10`).
- Caches the `MongoClient` and connection promise on `globalThis` during development to prevent exhausting connections across Next.js hot reloads.
- Exposes `getMongoClient()`, `getDatabase()`, `getMongoClientInstance()`, and `getDatabaseInstance()` for server-side modules.

## Better Auth Configuration

Authentication is configured in:

- `src/lib/auth.ts`: Server-side `betterAuth` instance backed by `@better-auth/mongo-adapter`, email/password authentication enabled, 7-day sessions with cookie caching, and `nextCookies()` plugin.
- `src/lib/auth-client.ts`: Client-side React auth client (`signIn`, `signUp`, `signOut`, `useSession`).
- `src/app/api/auth/[...all]/route.ts`: Catch-all Next.js App Router handler (`GET`, `POST`) via `toNextJsHandler(auth)`.

## Local Development

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build & Lint

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```
