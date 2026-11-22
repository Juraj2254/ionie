# Session: Wave 0 shared foundation & multi-agent team setup

- **Date:** 2026-11-22
- **Agent:** Antigravity (coordinator, `thr_u98q5dx6sv`) + read-only `review-clarity-motion` baseline audit
- **Base commit:** `5281a44`

## Request

Set up a synchronized multi-agent development team (one per user-journey process plus one for code clarity, documentation clarity, and design/motion improvements), enforce zero research jargon in user-facing app UI, and kick off Wave 0 shared foundation so Wave 1 journey threads can run in parallel without conflicts.

## Changed files

- `packages/decisions/src/study.ts`, `study.test.ts` — updated pilot schedule from 14 to 17 days (KSS days 1–3 & 15–17) and added `'before'` phase for pre-enrolment day `0`.
- `packages/decisions/src/slot.ts`, `slot.test.ts`, `index.ts` — implemented deterministic slot recommendation rules v1 (`windowForHour`, `recommendSlot`) and removed legacy R1–R7 `engine.ts`, `engine.test.ts`, `types.ts`.
- `packages/contracts/src/index.ts`, `index.test.ts` — added Zod contracts for auth OTP, consent, demographics, onboarding status, recommendations, today state, energy profile, weekly summary, final feedback, push subscriptions, and `Who5Request.textVersion`.
- `packages/ui-tokens/src/index.ts` — added `MOTION` Reanimated 4 tokens, `spacing` constants, `shape.optionRadius`, and `color.disabledSurface`.
- `apps/mobile/src/components/Button.tsx`, `SetupProgress.tsx`, `EnergyScale.tsx`, `Skeleton.tsx`, `OptionRow.tsx`, `FeedbackPanel.tsx`, `UndoToast.tsx`, `apps/mobile/src/app/index.tsx` — aligned to 22 Nov Duolingo/motion specs (50 px button + 4 px lip press, no lip on disabled, 16 px pill `SetupProgress`, wrapping `EnergyScale` with `tabular-nums` + `SPRING_SNAPPY`, GPU-only `opacity` `Skeleton`), plus reusable Wave 1 primitives.
- `apps/mobile/app.json` — changed `"orientation"` from `"portrait"` to `"default"` (WCAG 2.2 AA landscape support).
- `apps/backend/src/config.ts` — trimmed `ALLOWED_ORIGINS` entries.
- `supabase/migrations/20261122120000_pilot_core_tables.sql` — added `daily_tasks`, `demographic_responses`, `final_feedback`, `push_subscriptions`, `who5_responses.text_version`, and slot columns on `recommendations` with insert-only own-rows RLS on measurement tables.
- `docs/developer-guide.md`, `agent-memory/MEMORY.md` — updated rules (added rule 13: zero research jargon in app UI), §3/§4/§5, fixed 3 pre-existing long-sentence doc-lint errors, and added change-log row.

## Decisions

- **Zero research jargon in app UI (Juraj, 22 Nov 2026):** never expose `WHO-5`, `T0`, `T1`, `Karolinska`, `KSS`, `baseline`, `pilot`, `adherence`, or `measurement` in user-facing UI copy or accessibility labels.
- **Synchronized BB thread workflow:** Wave 0 lands on `main` first, then 5 visible BB threads run Wave 1 journeys (Onboarding, Daily Loop, Weekly & Pilot End, Reminders & Ops) plus the Clarity/Docs/Motion Reviewer.

## Used skills

- `repo-sync` (`.agents/skills/repo-sync/SKILL.md`)

## Validation

- `corepack pnpm check` (typecheck, lint, tests across all workspaces)
- `corepack pnpm --filter @ionie/backend build:vercel`
- `apps/mobile` Expo web export

## Unresolved work

- Apply migrations `20261115000000_check_ins_energy.sql`, `20261122100000_usage_events.sql`, and `20261122120000_pilot_core_tables.sql` to live Supabase once credentials are supplied.
- Final Croatian instrument texts/versions, exact 3 demographic items, and KSS Days 4–14 decision pending from Juraj before tonight's 20:00 freeze.
- Wave 1 user-journey threads spawned next.
