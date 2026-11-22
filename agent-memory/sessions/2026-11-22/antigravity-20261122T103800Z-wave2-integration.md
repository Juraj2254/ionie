# Session: Wave 2 integration of all four Wave 1 user journeys

- **Date:** 2026-11-22
- **Agent:** Antigravity (coordinator, `thr_u98q5dx6sv`)
- **Merged branches (all Quality Gate approved by `thr_78dg4hxjps`):**
  - Journey B1 & Ops (`9bcce7a`, `thr_qcm8btrkzf`)
  - Journey C · Weekly & End (`2b27114`, `thr_zz3ece7pxr`)
  - Journey A · Onboarding (`a2213a5`, `thr_kfwt6dtqhe`)
  - Journey B · Daily Loop (`3c8df7c`, `thr_6vscp7mtn7`)

## Changed files

- `apps/backend/src/app.ts`, `apps/backend/src/config.ts` — mounted `createOnboardingRoutes`, `createDailyRoutes`, `createSummaryApp`, and `createReminderRoutes` with Supabase anon-key stores (ADR 0003).
- `apps/mobile/src/app/(tabs)/_layout.tsx` — added Today / Profile tab bar layout.
- `apps/mobile/src/app/(tabs)/today.tsx`, `apps/mobile/src/app/(tabs)/profile.tsx` — wired shared `getApiUrl` and `getAccessToken` from `apps/mobile/src/services/auth.ts`.
- `apps/mobile/src/app/index.tsx` — redirected root `/` to `/(tabs)/today` when signed in and `/(onboarding)/email` when signed out.
- `docs/developer-guide.md` — updated API routes, screen table, and change log.

## Validation

- `corepack pnpm check`
- `corepack pnpm --filter @ionie/backend build:vercel`

## Unresolved work (live keys & freeze)

- Apply migrations `20261115000000_check_ins_energy.sql`, `20261122100000_usage_events.sql`, `20261122120000_pilot_core_tables.sql`, plus `SECURITY DEFINER` RPCs (`delete_my_account`, `reminder_recipients`) to the pilot Supabase DB.
- Configure live server keys (`CRON_SECRET`, `BREVO_API_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`) and Supabase SMTP for OTP e-mails.
- Replace draft Croatian instrument strings with Juraj's final approved texts at tonight's 20:00 freeze and consolidate the duplicated WHO-5 draft copy into one shared module.
