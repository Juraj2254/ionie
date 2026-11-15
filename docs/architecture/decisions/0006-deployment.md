# 0006. Git-driven Vercel deployment

- Status: Accepted; implemented 2026-11-15
- Repository: private `Juraj2254/ionie-thesis`, branch `main`
- Date: 2026-11-15

## Context

The hackathon deployed the Expo web export and the Hono API as one Vercel project connected to GitHub (its ADRs 0013 and 0016). Vercel cannot resolve workspace packages that export TypeScript source at runtime, so the backend is bundled with esbuild first. CLAUDE.md fixes the architecture: brand domain plus an `app.` subdomain, app on Vercel.

## Decision

- One Vercel project with **Root Directory `apps/mobile`**, "include files outside the root directory" enabled, `ENABLE_EXPERIMENTAL_COREPACK=1` so the pnpm pin applies. Build settings live in `apps/mobile/vercel.json`: frozen-lockfile install, `pnpm --filter @ionie/backend build:vercel`, then `EXPO_NO_DOTENV=1 expo export --platform web`, output `dist`, region **fra1** (Frankfurt), `/api/*` rewritten to the function, everything else to `index.html`.
- `apps/backend/build-vercel.mjs` bundles the backend into `apps/mobile/.server/api.cjs` (ignored by Git). `apps/mobile/api/index.js` loads it. Secrets are read from Vercel environment variables at runtime and never inlined.
- Production follows the `main` branch of `Juraj2254/ionie-thesis`.
- **Domains (implemented 15 Nov 2026).** `ionie.io` was bought through Vercel and uses Vercel DNS (team `jurajvesligaj-7481's projects`, `team_fe0qn2XLKilWGIajFnANS9wJ`; auto-renew on, $46/year after the first year). Two Git-connected projects:

| Project | Root directory | Domains | Notes |
|---|---|---|---|
| `ionie-app` (`prj_omD15FffiQJznJzs5qn3bnpJv6wu`) | `apps/mobile` | `app.ionie.io` | Node 22.x, files outside the root included. Env: `ENABLE_EXPERIMENTAL_COREPACK=1`, `SUPABASE_URL`, `SUPABASE_ANON_KEY` (sensitive, production and preview), `ALLOWED_ORIGINS=https://app.ionie.io` (production) |
| `ionie-landing` (`prj_eh1EjxamEjFQxuzysAUCT7orxVmu`) | `apps/landing` | `ionie.io`, `www.ionie.io` → 308 to `ionie.io` | Static, no install or build (`apps/landing/vercel.json`) |

- The Vercel MCP connector returned 403 on project creation; projects were created with the Vercel CLI (`vercel api`), which is logged in to the same account in WSL. Use the CLI for project settings.

## Consequences

- Every push to `main` deploys both projects. Keep the GitHub repository private.
- E-mail records (SPF, DKIM, DMARC, MX) for `ionie.io` go into Vercel DNS when e-mail is set up (`research/newsletter-tooling.md`).
- Hackathon lesson: Vercel Hobby rate-limited deployments after many pushes, and commits by authors without Vercel project access were rejected. Batch pushes before deadlines.
- Do not run manual deploys into the project; recover by promoting a previous deployment.
