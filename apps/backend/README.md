# ionie API

Hono 4 on Node.js 22, in front of Supabase ([ADR 0003](../../docs/architecture/decisions/0003-backend-and-data.md)). The app calls only this API; each participant's Supabase token is forwarded so RLS applies.

| File | Role |
|---|---|
| `src/app.ts` | `createApp({ store, origins })`: routes, CORS, body limit, auth middleware for `/api/me/*` |
| `src/store.ts` | `Store` interface used by the routes |
| `src/supabase.ts` | Supabase implementation with the publishable key; refuses secret keys |
| `src/config.ts` | `configuredApp()` from environment variables |
| `src/server.ts` | Local server on port 8787 |
| `src/vercel.ts` | Node request listener for the Vercel function |
| `build-vercel.mjs` | esbuild bundle into `apps/mobile/.server/api.cjs` |

## Run

Copy `.env.example` to `.env` at the repository root and fill in `SUPABASE_URL` and `SUPABASE_ANON_KEY` (publishable key). Then:

```sh
corepack pnpm backend          # http://localhost:8787/api/health
```

Without Supabase variables the API still starts; `/api/health` returns `{ "ready": false }` and `/api/me/*` returns 503.

## Test

```sh
corepack pnpm --filter @ionie/backend test        # route tests with an in-memory store; RLS test skips
node --env-file=../../.env node_modules/vitest/vitest.mjs run src/rls.integration.test.ts   # live RLS, from this folder
```

The RLS test creates two throwaway accounts; delete them in the Supabase dashboard afterwards. It needs "Confirm email" turned off.
