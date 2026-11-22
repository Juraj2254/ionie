# Session: Wave 1 Lane C — Weekly & Pilot-End Journey (C1–C5 + Account Deletion)

- **Date:** 2026-11-22
- **Agent:** Antigravity (`thr_zz3ece7pxr`, Wave 1 Lane C Engineer)
- **Base commit:** `b4fd57b`
- **Branch:** `bb/wave-1-journey-c-weekly-end-c1-c5-thr_zz3ece7pxr`

## Request

Implement Lane C (C1 Energy Profile, C2 Weekly Summary, C3 Final Well-being Check, C4 Final Feedback, C5 Complete State & Account Deletion) across backend routes and mobile screens, then address Quality Gate (`thr_78dg4hxjps`) review findings.

## Changed files

- `apps/backend/package.json` — added `@ionie/decisions` workspace dependency so `windowForHour` is shared instead of duplicated.
- `apps/backend/src/routes/summary.ts` — implemented `registerSummaryRoutes`, `createSummaryApp`, `createSupabaseSummaryStore`, `computeEnergyProfile`, and `computeWeeklySummary` for `GET /api/me/profile` (FR6), `GET /api/me/weekly-summary` (FR8), `POST /api/me/final-feedback` (C4), and `DELETE /api/me/account` (explicit `{ confirm: "DELETE" }` calling `supabase.rpc('delete_my_account')` with user JWT + publishable key per ADR 0003).
- `apps/backend/src/routes/summary.test.ts` — 9 unit and route tests covering all four endpoints, auth/validation/503 paths, first-per-window selection, and lowest-energy ties.
- `apps/mobile/src/features/summary/api.ts` — typed API client functions validated with `@ionie/contracts`.
- `apps/mobile/src/features/summary/wellbeing-items.ts` — draft Croatian 5-item well-being text and 0–5 response options (`WELLBEING_TEXT_VERSION = 'draft-v1'`).
- `apps/mobile/src/features/summary/EnergyProfileView.tsx` — C1 Energy profile (FR6) with tabular averages, counts, WCAG AA `color.carbon` on glow badges, and navigation to weekly pattern, final check-in, and privacy.
- `apps/mobile/src/features/summary/WeeklyHoneycombView.tsx` — C2 Weekly pattern (FR8) with printed tabular AM/PM numbers, `color.carbon` labels on glow cells, explicit `Lowest` badge + lowest-energy days card, Week 1/2 tabs, and `weekly_summary_opened` FR11 usage event emission.
- `apps/mobile/src/features/summary/FinalWellbeingView.tsx` — C3 Final check-in (FR10), 1 Croatian item per screen (`accessibilityLanguage="hr"`), `MOTION.PROGRESS_MS` progress fill and `MOTION.STEP_MS`/`MOTION.STEP_SHIFT_PX` step transitions with Reduced Motion fade fallback, non-optimistic save preserving all 5 draft answers on error.
- `apps/mobile/src/features/summary/FinalFeedbackView.tsx` — C4 Share feedback (three 1–7 scales + optional 1000-char note) with error-preserving retry.
- `apps/mobile/src/features/summary/CompleteStateView.tsx` — C5 calm completion state (no gamification).
- `apps/mobile/src/features/summary/AccountPrivacyView.tsx` — Account & privacy screen with explicit two-step deletion confirmation (checkbox + typing `DELETE`), no Undo toast, Reanimated `.get()`/`.set()` destructive button.
- `apps/mobile/src/features/summary/index.ts` — barrel exports.
- `apps/mobile/src/app/(tabs)/profile.tsx` — Profile tab route orchestrating C1–C5 and Account & privacy with `<Skeleton variant="summary" />` loading and retry states.

## Decisions & Quality Gate fixes

- **ADR 0003 compliance for account deletion:** removed `SUPABASE_SERVICE_ROLE_KEY` / admin client completely; `DELETE /api/me/account` calls `supabase.rpc('delete_my_account')` using the participant's JWT and publishable key, returning `503 unavailable` if the RPC is not yet deployed (`42883` / `PGRST202`).
- **WCAG 2.2 AA contrast:** changed `slotLabel` (`WeeklyHoneycombView`) and `scoreScale` (`EnergyProfileView`) on glow backgrounds from `color.regolith` to `color.carbon` (8.1:1 contrast).
- **Zero research jargon in app UI:** verified no internal research terms (`WHO-5`, `T0`, `T1`, `Karolinska`, `KSS`, `baseline`, `pilot`, `adherence`, `measurement`) appear in user-facing copy or accessibility labels.

## Validation

- `corepack pnpm install` (linked `@ionie/decisions` in `apps/backend`)
- `corepack pnpm check` — all 9 tasks pass (typecheck, `expo lint --max-warnings 0`, Vitest across `@ionie/backend`, `@ionie/contracts`, `@ionie/decisions`).

## Integration handoffs (Wave 2)

1. **Database migration:** add a Postgres `SECURITY DEFINER` function `public.delete_my_account()` (deleting from `auth.users` where `id = auth.uid()`, with `grant execute on function public.delete_my_account() to authenticated`) so `DELETE /api/me/account` works end-to-end without any service role key in Vercel.
2. **Backend mounting:** wire `registerSummaryRoutes` into `apps/backend/src/app.ts` and include `'DELETE'` in CORS `allowMethods`.
3. **Mobile auth wiring:** connect `getSessionToken` in `apps/mobile/src/app/(tabs)/profile.tsx` to the Lane A auth session provider.
4. **Instrument freeze:** confirm final Croatian wording and `WELLBEING_TEXT_VERSION` in `apps/mobile/src/features/summary/wellbeing-items.ts` with Juraj before the freeze.
