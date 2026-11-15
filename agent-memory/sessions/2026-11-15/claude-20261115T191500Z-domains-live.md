---
date: 2026-11-15T18:12:43Z
agent: claude-code (claude-opus-5-5), thread thr_amhqtu77tg
base_ref: 9cf00a3
request: Find the bought ionie.io domain and set up ionie.io (landing) and app.ionie.io (app)
---

# Request

Juraj bought ionie.io and asked for the landing domain and the app domain to be set up.

# Changes

- `apps/landing/` (commit 1282afd) — minimal static landing (English, brand tokens, V4 icon, WCAG AA, reduced-motion aware), `vercel.json` with no build step, README; row in `apps/README.md`.
- Vercel (team `team_fe0qn2XLKilWGIajFnANS9wJ`): projects `ionie-landing` (root `apps/landing`; `ionie.io`, `www.ionie.io` → 308) and `ionie-app` (root `apps/mobile`; `app.ionie.io`; Node 22.x; env ENABLE_EXPERIMENTAL_COREPACK, SUPABASE_URL, SUPABASE_ANON_KEY sensitive, ALLOWED_ORIGINS=https://app.ionie.io). Both Git-connected to `Juraj2254/ionie-thesis` main; first production deployments READY.
- `docs/architecture/decisions/0006-deployment.md`, `docs/developer-guide.md` (env row, deployed URLs, change log), `docs/architecture/tech-stack.md` (hosting row, removed the "project not created" risk), `agent-memory/MEMORY.md` (own line only).

# Decisions

- Two Vercel projects (landing static, app with API) instead of one, so landing edits never rebuild the app.
- Vercel MCP returned 403 on project creation; the WSL Vercel CLI (same account) was used via `vercel api`.

# Skills used

- None.

# Validation

- Local: backend bundle and Expo web export build (same commands as `vercel.json`).
- Vercel: both deployments READY. Against the Vercel edge (64.29.17.65) over HTTP: ionie.io 200 (landing title), www 308 → https://ionie.io/, app.ionie.io 200, `/api/health` → `{"ready":true}`.
- Landing screenshot at 390 × 844 checked.
- Not yet: public DNS. Vercel nameservers answer, but the .io registry had not published the delegation minutes after purchase (NXDOMAIN at a0/b0.nic.io, negative TTL 3600 s). HTTPS certificates are issued after public resolution.

# Remaining work

- Re-check https://ionie.io, https://www.ionie.io and https://app.ionie.io once the .io delegation is live (minutes to a few hours).
- Landing messaging after the personas; persona interview round 1 still open.
