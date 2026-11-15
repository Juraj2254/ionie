# 0006. Git-driven Vercel deployment

- Status: Accepted (Vercel project not yet created)
- Repository: private `Juraj2254/ionie-thesis`, branch `main`
- Date: 2026-11-15

## Context

The hackathon deployed the Expo web export and the Hono API as one Vercel project connected to GitHub (its ADRs 0013 and 0016). Vercel cannot resolve workspace packages that export TypeScript source at runtime, so the backend is bundled with esbuild first. CLAUDE.md fixes the architecture: brand domain plus an `app.` subdomain, app on Vercel.

## Decision

- One Vercel project with **Root Directory `apps/mobile`**, "include files outside the root directory" enabled, `ENABLE_EXPERIMENTAL_COREPACK=1` so the pnpm pin applies. Build settings live in `apps/mobile/vercel.json`: frozen-lockfile install, `pnpm --filter @ionie/backend build:vercel`, then `EXPO_NO_DOTENV=1 expo export --platform web`, output `dist`, region **fra1** (Frankfurt), `/api/*` rewritten to the function, everything else to `index.html`.
- `apps/backend/build-vercel.mjs` bundles the backend into `apps/mobile/.server/api.cjs` (ignored by Git). `apps/mobile/api/index.js` loads it. Secrets are read from Vercel environment variables at runtime and never inlined.
- Production follows the `main` branch of `Juraj2254/ionie-thesis`. Domain: `app.ionie.io` (DNS at the registrar points the subdomain to Vercel).

## Consequences

- Next steps: commit and push the workspace, create the Vercel project from `Juraj2254/ionie-thesis` with the settings above, set `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `ALLOWED_ORIGINS`. Keep the GitHub repository private.
- Hackathon lesson: Vercel Hobby rate-limited deployments after many pushes, and commits by authors without Vercel project access were rejected. Batch pushes before deadlines.
- Do not run manual deploys into the project; recover by promoting a previous deployment.
