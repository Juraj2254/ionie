---
date: 2026-11-22T10:19:43Z
agent: claude-code (Opus 5.5), bb thread thr_qcm8btrkzf
base_ref: 78e6e0a
request: Wave 1 Lane B1 + Infra/QA — reminder routes, cron, Brevo fallback, schema and ops tests, .env.example
---

# Request

Build the FR3/FR9 reminder backend (push-subscription routes, CRON_SECRET-protected cron with 10:00/16:00 Web Push and Brevo e-mail fallback on days 1–3 and 15–17), extend schema tests to the pilot core migration, verify the Vercel `ignoreCommand`, and list new server-only env vars. Work on a worktree branch; do not edit `app.ts`, the developer guide or `MEMORY.md`.

# Changes

- `apps/backend/src/routes/reminders.ts` (new): self-contained Hono app `createReminderRoutes(deps)` with
  - `POST /api/me/push-subscriptions` (`PushSubscriptionRequest`, https endpoints only, insert-ignore-duplicates under the participant's token) and `DELETE /api/me/push-subscriptions` (`{ endpoint }`). Reuses `userId`/`token` from the parent `/api/me/*` middleware when mounted, verifies itself otherwise.
  - `GET` and `POST /api/cron/reminders`: constant-time `Authorization: Bearer $CRON_SECRET` check (Vercel Cron uses GET with that header). Sends only when the Europe/Zagreb hour is 10 or 16 (DST-safe); any other hour returns `{ slot: null }` and sends nothing. Push to every stored device on study days 1–17; e-mail check-in link only on `asksKss(day)` days. Devices reported 404/410 are forgotten. Logs send time and counts only, never addresses or endpoints.
  - Pure helpers (`zagrebClock`, `slotForHour`, `planReminders`, `reminderMessage`, `reminderEmail`), ports (`SubscriptionStore`, `RecipientSource`, `PushSender`, `MailSender`) and production adapters (`createSupabaseSubscriptionStore`, `createWebPushSender` with `web-push`, `createBrevoMailer` on the Brevo transactional API), plus `remindersFromEnv(env, { verify, recipients })`.
  - Copy: "How's your energy?" / "15-second check-in. Tap to start." and "Afternoon check-in" / "How's your energy right now? It takes 15 seconds." Push payload JSON `{ title, body, url, slot, tag }`; link `APP_URL/?source=notification&slot=morning|afternoon`.
- `apps/backend/src/routes/reminders.test.ts` (new, 18 tests): auth, ownership from token, validation, 503s, cron secret, DST clock, reminder hours, day 1–17 push / day 1–3 + 15–17 e-mail plan, gone-device cleanup, no PII in logs, jargon-free copy, Brevo request shape.
- `apps/backend/src/schema.test.ts`: adds `20261122120000_pilot_core_tables.sql` checks — tables created, RLS enabled, measurement tables insert+select only, push_subscriptions insert/select/delete, no update/all/anon/`using (true)`, every policy scoped to `auth.uid() = user_id`, slot window/block constraints equal the contract, final-feedback 1–7, task title 1–120 unless skipped, unique keys, `on delete cascade`.
- `apps/backend/src/ops.test.ts` (new): `apps/mobile/vercel.json` `ignoreCommand` watches `.`, `../backend`, `../../packages`, root manifests and lockfile, and builds when the previous SHA is unknown; `.env.example` lists every backend variable with empty secret values.
- `.env.example`: `APP_URL`, `CRON_SECRET`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `BREVO_API_KEY` (names and comments only).
- `apps/backend/package.json`, `pnpm-lock.yaml`: `web-push` ^3.6.7, `@types/web-push`, `@ionie/decisions` (workspace). `web-push` is already the library named in ADR 0005 and the tech stack.

# Decisions

- The route module does not touch `app.ts`; the integrator mounts it (see Remaining work).
- Reminder hour is decided server-side from Croatian local time, not a request parameter, so a misfired or manual call can never send outside 10:00/16:00. A run anywhere in the hour counts.
- Push every study day (pilot-study: check-ins at 10:00 and 16:00 every day); e-mail only on days 1–3 and 15–17 (pilot-study "on measurement days an e-mail with a check-in link also goes out").
- Reminder copy is English per AGENTS.md language rule and Juraj's Wave 1 instruction; ADR 0009 still says "anything to participants is Croatian" — Juraj to reconcile.

# Skills used

- `repo-sync` — already vendored in `.agents/skills/repo-sync/`; followed for start, session record and commit.

# Validation

- `corepack pnpm check` — 9/9 tasks pass; backend 48 passed, 9 skipped (RLS integration, no credentials).
- `corepack pnpm --filter @ionie/backend build:vercel` — bundle built. Separate esbuild CJS bundle of `routes/reminders.ts` (incl. `web-push`) loads in Node 22.

# Remaining work

- **Blocker — recipient source.** The cron must read every participant's devices, e-mail and `cohort_start_date`. RLS with the publishable key forbids that by design, and the repo forbids a service-role key in the backend. `RecipientSource` is an interface with no production adapter; until one exists the cron answers 503. Proposal for Juraj: a migration adding a `security definer` function `public.reminder_recipients()` returning `(user_id, email, cohort_start_date, endpoint, p256dh, auth)` for participants on days 1–17, plus `public.forget_push_subscription(user_id, endpoint)`, executable only by a dedicated restricted role (or gated by a secret held in Supabase Vault), then an adapter in `routes/reminders.ts`.
- **Integration (app.ts owner):** `app.route('/', createReminderRoutes(remindersFromEnv(process.env, { verify: store.verify })))`; add `'DELETE'` to CORS `allowMethods`; the `/api/me/*` 16 KB body limit already applies.
- **Scheduler:** Vercel Hobby crons run at most once a day, so two daily sends need Vercel Pro or an external scheduler (e.g. GitHub Actions, cron-job.org). Schedule UTC `0 8,9,14,15 * * *`: in each season exactly one run of each pair falls in the Zagreb 10:00 or 16:00 hour, so DST causes no duplicate and no gap. Retries by the scheduler would re-send (no send log table yet).
- **Service worker** (mobile lane): `public/sw.js` must show `{ title, body, tag }` from the push payload and open `url` on click; the app needs `VAPID_PUBLIC_KEY` to subscribe.
- Developer guide (API table, env table, FR3/FR9 status, change log) and ADR 0005 status update — not edited per instructions; integrator to add.
- Brevo sender domain `ionie.io` must be verified before e-mail works; e-mails count against the 300/day free limit.
