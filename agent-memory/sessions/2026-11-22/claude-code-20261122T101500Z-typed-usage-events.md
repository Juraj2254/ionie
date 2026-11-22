---
date: 2026-11-22T10:15:00Z
agent: claude-code
base_ref: 99d2d3a
request: Focus on collecting interactions, type-safe; plan Google Calendar insertion of the recommended slot
---

# Request

Juraj asked to focus on collecting user interactions, type-safe, with the plan that the app will later write the recommended optimal hours straight into Google Calendar.

# Changes

- `packages/contracts/src/usage.ts`: `UsageEventBody` discriminated union on `name` (20 events, `v: 1` literal, strict per-event props), controlled `OnboardingStep`, `SaveSection`, `ClientErrorCode`, `ReminderSlot`; `UsageEvent` envelope (client id, occurredAt, sessionId, platform, appVersion); `UsageEventBatch` (1–50); derived `USAGE_EVENT_NAMES`; `UsageEventProps<N>`. Replaces the old untyped `USAGE_EVENTS`/`UsageEvent`.
- `packages/contracts/src/usage-tracker.ts`: pure `createUsageTracker` (typed `track`, batched `flush`, retry vs rejected, queue cap). Tests in `usage.test.ts`.
- `apps/backend`: `POST /api/me/usage-events` (202, whole batch rejected on any invalid event), `Store.insertUsageEvents` (upsert ignoring duplicate ids), tests, and `schema.test.ts` that fails when the SQL check lists drift from the contract.
- `supabase/migrations/20261122100000_usage_events.sql`: `usage_events` table, RLS own-rows select/insert, check constraints. Not applied.
- `apps/mobile/src/services/usage.ts`: `createApiUsageTracker` (fetch sender, platform/app version, uuid). Not mounted: needs sign-in.
- `docs/architecture/decisions/0012-google-calendar-slot-events.md` (proposed), ADR index, tech stack, developer guide (§2 API, §3 FR11, §5, change log), onboarding-research-flow §6, docs README.

# Decisions

- Usage events mark actions only; answers, task text and free text stay out (strict schemas enforce it). Client-generated ids make retries idempotent.
- Calendar events are in the contract now so the integration needs no schema change; they are emitted only after ADR 0012 is accepted and built.
- ADR 0012 proposes write-only, server-side OAuth, one explicit tap per event, preferably a dedicated ionie calendar (`calendar.app.created`), and not during the running pilot because consent does not name Google as a recipient.
- "TypeSafe Jev": per ADR 0011, participant interaction data must not be sent to TypeSafe. Jev may classify only synthetic event sequences offline. Nothing built for Jev here.

# Skills used

- `repo-sync` — already vendored.

# Validation

- `corepack pnpm check`: 9/9 tasks pass (typecheck, lint, tests: contracts 12, backend 13 + 9 skipped RLS).

# Remaining work

- Apply `20261115000000_check_ins_energy.sql` and `20261122100000_usage_events.sql` in Supabase, then extend and run the RLS integration test for `usage_events`.
- Mount the tracker after sign-in (ADR 0004) and emit events from screens; flush on app background.
- Juraj: accept or change ADR 0012 (scope, timing after the pilot, consent wording).
