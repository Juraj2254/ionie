# 0003. Hono backend with Supabase behind it

- Status: Accepted
- Date: 2026-11-15

## Context

The hackathon app had a Hono backend but no database: its demo kept data on the device and its plan named PostgreSQL + Drizzle + Better Auth. The pilot must collect data from about 50 participants on a server ([pilot-study.md](../../product/pilot-study.md)). The repository already had a Supabase schema (`supabase/schema.sql`) whose row-level security was verified end to end on a live project.

Juraj chose on 15 Nov 2026: keep Supabase, put the hackathon's Hono backend in front of it.

## Decision

- **Hono 4** on Node.js 22, TypeScript, in `apps/backend`. Local server: `@hono/node-server` with `tsx`. On Vercel: a Node function (ADR 0006).
- The app talks **only** to the backend (`/api/*`). It never holds Supabase keys and never calls Supabase directly. This is the hackathon rule: keys and data pass through one control point.
- The backend uses the Supabase **publishable (anon) key** and forwards each participant's own access token, so the RLS policies in `supabase/schema.sql` still decide what each request may read or write. A secret key is refused at startup and must never be configured.
- Pilot analysis runs separately with the service role from a trusted machine, never through this API.
- Data access sits behind the `Store` interface (`apps/backend/src/store.ts`) so tests run against an in-memory fake.
- Schema changes go to `supabase/migrations/` as dated SQL files.

## Consequences

- RLS remains the security boundary; the backend adds validation (Zod), CORS and a body limit.
- Every participant request costs one extra token check against Supabase Auth.
- Supabase hosting region and the data processing note for the consent form still need to be confirmed in the Supabase dashboard.
- `20261115000000_check_ins_energy.sql` is written but not applied: the Supabase MCP server is not authenticated in this environment.
