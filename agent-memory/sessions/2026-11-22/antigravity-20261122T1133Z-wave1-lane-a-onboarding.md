# Session record — Wave 1 Lane A: Onboarding Journey (A1–A6, E1, E5, E6, E7)

- **Date (UTC):** 2026-11-22
- **Agent:** Antigravity (`thr_kfwt6dtqhe`, Wave 1 Onboarding Journey Engineer)
- **Branch:** `bb/wave-1-journey-a-onboarding-a1-a6-thr_kfwt6dtqhe` (branched from `origin/main` `b4fd57b`)
- **Initial implementation commit:** `73e7d58`
- **Quality-gate follow-up:** addressed `thr_78dg4hxjps` findings (WCAG 3.1.2 `accessibilityLanguage="hr"`, `code.tsx` OTP box `accessibilityElementsHidden`, `accessibilityRole="alert"` on inline error banners, and this session record).

## Summary of changes

### Backend (`apps/backend/src/routes/`)
- `onboarding.ts`: Implements `createOnboardingRoutes({ store })` and `createSupabaseOnboardingStore(url, anonKey)` for:
  - `POST /api/auth/code`, `POST /api/auth/verify`, `POST /api/auth/refresh` (Supabase OTP behind Hono, ADR 0004).
  - `GET /api/me/onboarding` (derives `nextSection` and counts strictly from DB rows, never trusting client flags).
  - `POST /api/me/consent`, `POST /api/me/demographics` (atomic multi-row upsert, requires consent, rejects duplicate `itemId`s), `POST /api/me/who5` (transactional, idempotent, requires consent, maps `T0` → `baseline` and `T1` → `post`).
- `onboarding.test.ts`: 9 unit/route tests using an in-memory fake store covering auth flows, rate limits, 503 unavailable, consent gating, server-derived resume status, and idempotency.

### Mobile (`apps/mobile/src/`)
- `services/auth.ts`: Session token storage (`localStorage` on web, in-memory adapter on native), auto-refresh on `401`, typed API client, `E7` HTML/503 detection, and FR11 usage event emission via `services/usage.ts`.
- `constants/onboarding-copy.ts`: Croatian draft consent, 3 demographic items, and 5 well-being items clearly marked as `draft-v1` pending Juraj's freeze (22 Nov 2026, 20:00). Zero research jargon in any user-facing UI or accessibility label.
- `components/OnboardingShell.tsx`: Shared onboarding screen shell mounting static `SetupProgress` (16 px pill, 10 real units), 44×44 pt back button, balanced title, optional speech bubble with `bubbleLanguage`, and 2 px divider footer.
- `app/(onboarding)/_layout.tsx`, `email.tsx` (A1 + E7), `code.tsx` (A2 + P1 one-tap OTP autofill + E1 shake), `consent.tsx` (A3, nothing preselected), `about.tsx` (A4, 3 one-question steps per P6 using `OptionRow`), `wellbeing.tsx` (A5, 5 one-item screens + E5 resume notice + E2 retry), `notifications.tsx` (A6 + E6 recovery).

## Validation results
- `corepack pnpm check`: PASS (typecheck, `expo lint --max-warnings 0`, Vitest across all workspaces including 9 new onboarding route tests).
- `corepack pnpm --filter @ionie/backend build:vercel`: PASS.
- `EXPO_NO_DOTENV=1 corepack pnpm exec expo export --platform web`: PASS (all onboarding bundles exported).
- Jargon audit: CLEAN (zero research jargon in user-facing UI or accessibility labels).

## Deferred updates & coordinator integration handoffs

Per Wave 1 lane ownership rules, the following shared files were intentionally left untouched for coordinator wiring at merge:

1. **`apps/backend/src/app.ts` & `apps/backend/src/config.ts`**:
   - Construct `onboardingStore = url && key ? createSupabaseOnboardingStore(url, key) : null` and mount `app.route('/', createOnboardingRoutes({ store: onboardingStore }))`.
2. **`apps/mobile/src/app/_layout.tsx`**:
   - On authenticated startup, call `fetchOnboardingStatus()` from `@/services/auth` and route incomplete users to `/(onboarding)/consent`, `/(onboarding)/about`, or `/(onboarding)/wellbeing?resumed=1` (or `/(onboarding)/email` when no session exists).
3. **`docs/developer-guide.md` & `agent-memory/MEMORY.md`**:
   - Update API route table, Screens & Flow section, FR1/FR10 status rows, change log, and durable memory once all Wave 1 lanes merge.

## External configuration required from Juraj for live testing
- `SUPABASE_URL` and publishable `SUPABASE_ANON_KEY` with migrations `20261115000000`, `20261122100000`, and `20261122120000` applied.
- Brevo SMTP credentials configured in Supabase Auth custom SMTP for live 6-digit OTP delivery (ADR 0004 / ADR 0009).
- `EXPO_PUBLIC_VAPID_PUBLIC_KEY` for live Web Push subscription testing on `A6`.
- Frozen Croatian instrument strings to replace `draft-v1` in `apps/mobile/src/constants/onboarding-copy.ts`.
