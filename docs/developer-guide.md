# ionie developer guide

How the ionie app is built and which rules keep it valid during the pilot study. The process is the one used for the Healthcare Hackathon app (Dozy): one living guide, decision records, project memory in the repository and one commit per atomic change.

**Status:** living document. Every change to the code or the app updates the affected sections in the same commit. See [Keep this guide current](#keep-this-guide-current).

| | |
|---|---|
| Product | ionie: several short energy check-ins a day → individual energy pattern → recommended time slot for the day's most important task |
| Stage | Pilot: a 17-day study with real users ([pilot-study.md](product/pilot-study.md)); built to continue as a product afterwards |
| Platform | Expo SDK 58 app; participants use the web export, developers use Expo Go |
| AI models | None in the app or recommendation runtime ([ADR 0008](architecture/decisions/0008-no-ai-model.md)); offline UX/CX evaluation with Jev is proposed only ([ADR 0011](architecture/decisions/0011-system-one-ux-evaluation.md)) |
| Source of truth | [product/requirements.md](product/requirements.md) (FR1–FR12), then [product/pilot-study.md](product/pilot-study.md) |
| Last reviewed | 2026-11-26 |

## 1. Rules that constrain the code

These come from the product requirements and the pilot-study protocol. Code must not break them.

1. **Measurements are never edited.** Check-ins, WHO-5, Karolinska and adherence answers are insert-only. There is no UPDATE or DELETE policy on measurement tables, and the app offers no edit. An edited answer would silently corrupt the research record.
2. **Out-of-range input is rejected, never clamped.** Zod schemas in `packages/contracts` and the engine both throw or return 400.
3. **Days 1–3 show no recommendations** (FR12). `showsRecommendations(day)` in `packages/decisions` is the only switch. Day 1 is the enrolment date, never the first check-in.
4. **Karolinska on the measurement days (1–3 and 15–17)**, in the same time windows (`asksKss(day)` in `packages/decisions/src/study.ts`).
5. **Only the two WHO-5s are mandatory.** Daily use is optional and measured (H3), so the app must never block or nag beyond the two reminders.
6. **Every recommendation stores its rule id** (`rule_id`) so pilot results can report how many recommendations rested on the user's own data.
7. **Rules, not models.** Recommendation logic is pure, deterministic and publishable.
8. **No health claims.** Nothing may suggest detection, diagnosis, screening or treatment. No severity or risk language.
9. **No gamification during the study** (rewards, streaks). It would mix with the effect of the recommendation.
10. **Language split.** Product UI is English. Research items inside the app (Karolinska item, adherence question, WHO-5 if in-app) stay Croatian for instrument validity.
11. **No spinners, ever** (Juraj, 20 Nov 2026). Loading shows the `Skeleton` component: a branded, low-fidelity outline of the screen that comes next, in the section tint, with a slow glow pulse. Lint rejects `ActivityIndicator` from `react-native`.
12. **iOS ergonomics and motion** (Juraj, 22 Nov 2026). Follow [motion-and-interactions.md](product/motion-and-interactions.md): Reanimated 4 tokens (`.get()`/`.set()`), tabular numbers, continuous squircle corners, one-tap OTP autofill, swipe-to-dismiss sheets with explicit close buttons, shared-element card expansion, selective optimistic UI and Undo toasts (never on auth/consent/WHO-5), and strict Reduced Motion / Reduce Transparency fallbacks. Spacing, geometry, timings and copy length follow the measured Duolingo patterns in [duolingo-pattern-study.md](product/duolingo-pattern-study.md). Key values: `16` px side padding and `50` px buttons with a `4` px lip. Option rows are `62` px with radius `12`. Each screen asks one question, and Continue stays disabled until it is answered. Bubbles hold at most seven words.
13. **Zero research jargon in the app UI** (Juraj, 22 Nov 2026). Never show internal research labels (`WHO-5`, `T0`, `T1`, `Karolinska`, `KSS`, `baseline`, `pilot`, `adherence`, `measurement`) in user-facing titles, buttons, bubbles or accessibility labels. Keep them in internal code, APIs and database schemas only. Approved Croatian instrument item text remains verbatim.

## 2. Architecture

Three layers. Details and diagram: [tech-stack.md](architecture/tech-stack.md).

| Layer | Folder | Holds |
|---|---|---|
| App | `apps/mobile` | Screens (Expo Router), local UI state. No keys. |
| API | `apps/backend` | Hono routes, validation, CORS, body limit. Supabase URL and publishable key. |
| Data | `supabase/` | Schema, RLS policies, migrations. Supabase Auth. |

Shared code: `packages/contracts` (Zod payloads plus the pure `createUsageTracker` queue), `packages/decisions` (recommendation and study schedule), `packages/ui-tokens` (brand).

### API

| Route | Auth | Body | Response | Status |
|---|---|---|---|---|
| `GET /api/health` | none | — | `{ ready }`; `ready` is false when Supabase is not configured | implemented |
| `POST /api/me/check-ins` | Bearer | `CheckInRequest` | `201 { ok, id }`; `400 invalid`, `401 unauthorized`, `503 unavailable` | implemented, needs migration |
| `POST /api/me/usage-events` | Bearer | `UsageEventBatch` (1–50 events) | `202 { ok, accepted }`; `400 invalid` (whole batch), `401`, `503` | implemented, needs migration |
| `POST /api/me/push-subscriptions`, `DELETE` | Bearer | `PushSubscriptionRequest` / `{ endpoint }` | `201` / `200` | implemented, needs migration |
| `GET`/`POST /api/cron/reminders` | Bearer `CRON_SECRET` | — | `{ ok, slot, sent }` | implemented, needs recipient RPC + keys |
| `POST /api/auth/code`, `/verify`, `/refresh` | none | e-mail, code | session | implemented (`routes/onboarding.ts`) |
| `GET /api/me/onboarding`, `POST /consent`, `/demographics`, `/who5` | Bearer | onboarding payloads | status / `201` | implemented, needs migration |
| `GET /api/me/today`, `POST /tasks`, `/recommendations`, `/adherence` | Bearer | daily loop payloads | `TodayStateResponse` / `201` | implemented, needs migration |
| `GET /api/me/profile`, `/weekly-summary`, `POST /final-feedback`, `DELETE /account` | Bearer | summary / feedback / `{ confirm: "DELETE" }` | `200` / `201` | implemented, needs migration + `delete_my_account` RPC |

Every `/api/me/*` request verifies the token with Supabase Auth and runs the query as that participant, so RLS applies ([ADR 0003](architecture/decisions/0003-backend-and-data.md)). Errors use `{ ok: false, reason }` with reasons from `API_ERRORS`.

Every research/health write (`check-ins`, `tasks`, `recommendations`, `adherence`, `final-feedback`) also enforces the consent gate server-side: it refuses with `400 invalid` until a granted `consents` row exists, matching `/demographics` and `/who5` ([onboarding-research-flow.md](product/onboarding-research-flow.md) §1). `POST /tasks` and `POST /recommendations` accept a client `localDate` only within ±1 day of the server's Europe/Zagreb date, so a participant cannot unlock the baseline or pre-write future-dated research rows; `GET /api/me/today` still accepts any valid `localDate` for display.

### Keys and environment

| Variable | Where | Note |
|---|---|---|
| `SUPABASE_URL` | backend | root `.env` locally, Vercel project variable in production |
| `SUPABASE_ANON_KEY` | backend | publishable key only; a `sb_secret_` key throws at startup |
| `ALLOWED_ORIGINS` | backend | comma-separated; default `http://localhost:8081`; production `https://app.ionie.io` |
| `CRON_SECRET`, `BREVO_API_KEY`, `VAPID_*`, `APP_URL` | backend | optional server-only reminder keys (`.env.example`); missing keys disable only their channel |
| `RLS_TEST_MAILBOX` | RLS test | optional; real mailbox for plus-addressed test accounts |

`.env` is ignored by Git. `.env.example` lists the names. The service role key is used only for analysis on a trusted machine and never appears in this repository.

## 3. Screens and flow

### Current app

| Route | Screen | What it does |
|---|---|---|
| `/` (`src/app/index.tsx`) | Entry redirect | Sends signed-in users to `/(tabs)/today` and signed-out users to `/(onboarding)/email`. |
| `/(onboarding)/*` | Onboarding (`A1`–`A6`) | E-mail (`email.tsx`), OTP autofill (`code.tsx`), 18+ & consent (`consent.tsx`), 3 one-question items (`about.tsx`), 5 well-being screens (`wellbeing.tsx`), and notifications (`notifications.tsx`). |
| `/(tabs)/today` | Daily loop (`H1`, `B2`–`B5`) | Home Energy Arc + bee mascot, Quick Check-in sheet (`P2`), full-screen check-in (`P5`), yesterday's slot (`B3`), today's task + Undo toast (`B4`/`P4`), and recommended slot (`B5`/`P3`). |
| `/(tabs)/profile` | Profile & end (`C1`–`C5`) | Energy profile (`C1`), weekly honeycomb (`C2`), final well-being check (`C3`), final feedback (`C4`), completion state (`C5`), and account privacy/deletion. |

The mapped first-run flow, answer storage and usage events are specified in [product/onboarding-research-flow.md](product/onboarding-research-flow.md). The seven-day native plan and release gates are in [product/accessibility-first-sprint.md](product/accessibility-first-sprint.md). These are plans, not implemented routes.

### App icon and home-screen shortcut

Since 22 Nov 2026 every icon is a still of the ray-traced **glass slab logo** ([ADR 0013](architecture/decisions/0013-glass-slab-logo.md)). The silhouette is `apps/landing/public/logo.svg`, the Lilac flame mark drawn flat, shown as 40 glass discs in the palette `#a8ecff`→`#9a6bff` on Cosmic Latte. To regenerate every file below, run `corepack pnpm --filter @ionie/landing build`, then `node design/brand/logo/render.mjs CHROME`. Never edit the PNGs by hand. The Android monochrome layer is the flat silhouette in white. `design/app-icons/glass/export.mjs` (Lilac flame) no longer writes these files.

| Where | Files | Read by |
|---|---|---|
| iOS store build | `apps/mobile/assets/icon.png` (1024, opaque) | `app.json` `icon` |
| Android store build | `assets/adaptive-{foreground,background,monochrome}.png` | `app.json` `android.adaptiveIcon` |
| Browser tab | `assets/favicon.png` → `favicon.ico` | `app.json` `web.favicon` |
| iPhone "Add to Home Screen" | `public/apple-touch-icon.png` (180, opaque) and the `apple-mobile-web-app-*` tags | `public/index.html` |
| Android "Add to Home screen" / install | `public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | `public/manifest.webmanifest` |
| Landing | `apps/landing/public/icon.png`, `apple-touch-icon.png`, `og-image.png`, `screens/{slot,pattern,week}.webp` | `apps/landing/public/index.html` |
| Landing hero & islands (live, WebGL 2) | `<div data-glass-logo>` + `[data-island="checkin-demo|reading-light|powder-light"]` → `public/assets/page.js` + `page.css` (built from `apps/landing/src/page.tsx` using vendored ReactDrops `glass-slab-logo` and Construct Design `GlowSlider`, `ReadingLight`, `PowderLight`). `public/assets/logo.js` + `logo.css` stays built from `src/logo.tsx` for `design/brand/logo/render.mjs` | `apps/landing/public/index.html`, `design/brand/logo/render.mjs` |

`public/index.html` is the Expo web template (single output); keep `<div id="root">`. The shortcut opens standalone (no browser bar), which iOS also requires for Web Push. Icons do not animate on any platform.

Components in `apps/mobile/src/components/`:

- `EnergyScale`: luminous Deep Carbon (`#23170d`) 1–7 glow tile mirroring `ionie.io`'s Construct Design `GlowSlider` language, with discrete 44 pt radio targets (`checked` state), wrapping at 200% text, tabular display readout (`X / 7`), Sodium fill bar, haptic tick on native, and `SPRING_SNAPPY` halo scale.
- `Button`: 50 px height, 16 px squircle radius, sentence-case labels, static 4 px lip layer with 100 ms face press, disabled `#efe6d2` with no lip, primary/secondary variants, and WCAG AA contrast (`bariumLip` face for white text).
- `SetupProgress`: sleek 10 px pill plus tabular text counter for 10 real units; static and `accessible` as one `progressbar`.
- `OptionRow`: 62 px row, 12 px squircle radius, static 4 px lip, `checked` radio state, and explicit check mark.
- `FeedbackPanel`: bottom confirmation panel (`P5`) with `PANEL_IN` overshoot and alert announcement.
- `UndoToast`: floating undo bar (`P4`) with a 5 s timer that pauses when a screen reader is active.
- `Skeleton`: variants `check-in`, `slot`, `summary`, `generic` with GPU-only `opacity` pulse. The whole skeleton is one accessible `progressbar` element ("Loading …") while its decorative blocks stay hidden. The root layout shows `Skeleton variant="check-in"` while fonts load.

### Functional requirements status

| FR | Requirement ([requirements](product/requirements.md)) | Status |
|---|---|---|
| FR1 | Registration, sign-in, consent | Contracts and migration done; routes and screens in Wave 1 (`journey-onboarding`) |
| FR2 | Check-in: cognitive and physical 1–7, Karolinska as research item, ≤ 15 s | Screen and API done; KSS item, backend wiring and migration apply in Wave 1 |
| FR3 | Reminders 10:00 and 16:00, extra check-in any time | Push subscription contract and table done; cron and Brevo fallback in Wave 1 |
| FR4 | Most important task, one line | Contract `DailyTaskRequest` and `daily_tasks` migration done; route and screen in Wave 1 |
| FR5 | Recommended slot with "Based on …" | Deterministic `recommendSlot` v1 in `packages/decisions` and DB columns done; route and screen in Wave 1 |
| FR6 | Individual energy profile per day part | Contract `EnergyProfileResponse` done; route and screen in Wave 1 |
| FR7 | One-tap adherence question | Contract `AdherenceRequest` done; route and screen in Wave 1 |
| FR8 | Weekly summary (pilot: days 7 and 14) | Contract `WeeklySummaryResponse` done; route and screen in Wave 1 |
| FR9 | Personalised notifications | Proposed, ADR 0005; Wave 1 (`journey-reminders-ops`) |
| FR10 | WHO-5 at T0 and T1 | Contract `Who5Request` (with `textVersion`), `who5Percent` and DB column done; routes and screens in Wave 1 |
| FR11 | Usage log with timestamps | Typed contract (`UsageEventBody` union, 20 events), API, migration and app tracker done; migration unapplied; screens emit events once sign-in lands |
| FR12 | Pilot phase per participant | Done for the 17-day pilot (`studyDay`, `studyPhase`, `showsRecommendations`, `asksKss` on days 1–3 and 15–17) |

## 4. Recommendation logic

`packages/decisions` holds three pure modules:

- `study.ts` (FR12): 17-day pilot schedule from enrolment date (`before`, `baseline` days 1–3, `active` days 4–17, `finished` day 18+), `showsRecommendations(day)` and `asksKss(day)` (days 1–3 and 15–17). Tested in `study.test.ts`.
- `slot.ts` (FR5): deterministic slot rules v1 ([pilot-study.md](product/pilot-study.md#recommendation-rules-v1-pilot)). `windowForHour(localHour)` classifies morning (08:00–12:59) and afternoon (13:00–19:59). `recommendSlot(entries, todayIsoDate)` keeps only the first check-in per window per day before today and averages cognitive energy. It returns `09:00-12:00` or `14:00-17:00` with `ruleId` (`higher_average`, `tie`, or `not_enough_data`), both averages, counts, and a plain-English explanation. Tested in `slot.test.ts`. Legacy R1–R7 `engine.ts` was removed on 22 Nov 2026.
- `progress.ts`: truthful onboarding progress, ten real units (e-mail 1, consent 1, demographics 3, WHO-5 5), no endowed unit, near-end remaining text, `RangeError` on out-of-range input. Tested in `progress.test.ts`.

## 5. Data and privacy

- Schema: `supabase/schema.sql` (profiles, check_ins, recommendations, adherence, who5_responses, consents; RLS "own rows" select/insert only). `supabase/waitlist.sql` is the landing waitlist.
- Migrations: `supabase/migrations/` — **all applied** to the live pilot Supabase project (`ifbyttgaeicgkphucgui`) on 22 Nov 2026:
  - `20261115000000_check_ins_energy.sql` (`cognitive_energy`, `physical_energy`, `source`, nullable `kss`/`sleep_quality`).
  - `20261122100000_usage_events.sql` (`usage_events` with RLS and check constraints; `schema.test.ts` guards drift).
  - `20261122120000_pilot_core_tables.sql` (`daily_tasks`, `demographic_responses`, `final_feedback`, `push_subscriptions`, `who5_responses.text_version`, slot columns on `recommendations`). Because `daily_tasks` is insert-only, the client holds a skip `POST` until `UNDO_TOAST_MS` expires so Undo can cancel it, and sends `localDate` so UTC midnight never shifts Croatian dates.
  - `20261122140000_security_definer_rpcs.sql` (`public.delete_my_account()` `SECURITY DEFINER` RPC for ADR 0003 account deletion).
- Usage events (FR11): the app calls `tracker.track(name, props)` from `apps/mobile/src/services/usage.ts` after an action succeeds. Props are typed per event and validated at runtime. The queue sends batches of up to 50, retries network or 5xx errors, and drops rejected batches (400/413). Events never carry answers, task text, free text or accessibility settings (`.strict()`). Vocabulary: [onboarding-research-flow.md §6](product/onboarding-research-flow.md#6-measure-the-funnel-with-a-small-event-vocabulary). Calendar events are reserved for [ADR 0012](architecture/decisions/0012-google-calendar-slot-events.md).
- RLS is tested end to end in `apps/backend/src/rls.integration.test.ts` with two real accounts and the publishable key. It skips without credentials. Run it after every schema change:
  `cd apps/backend && node --env-file=../../.env node_modules/vitest/vitest.mjs run src/rls.integration.test.ts`
- Participant data leaves the phone only to the backend and Supabase. Pilot data is deleted after the analysis (by 30 Sep 2027); a production launch uses a new Supabase project ([pilot-study.md](product/pilot-study.md#data-and-privacy)). No analytics SDK, no model provider.

## 6. Accessibility

The product target is WCAG 2.2 AA for complete native/web processes plus Apple HIG. The full contract and manual release gates are in [product/accessibility-first-sprint.md](product/accessibility-first-sprint.md). The current screen has not passed a complete accessibility audit; the points below are implementation facts, not a conformance claim.

- Touch targets at least 44 pt (`touch.min` 48 for buttons).
- Scales are radio groups with labels such as "Mental energy 5 of 7" and a selected state.
- Colour is never the only cue: numbers are printed on every scale point; 6 and 7 differ by size.
- Text colours follow the contrast notes in `design/brand/tokens.css` (carbon on sodium 8.1:1; no sodium text on light backgrounds).
- Loading is announced once (`Skeleton` label), and Reduced Motion stops the skeleton pulse.
- Screens scroll and cap their width at 480 px on web.
- Before native submission, the portrait-only configuration must support landscape or have a documented essential exception; 200% text, VoiceOver, Voice Control, Full Keyboard Access and Reduced Motion require manual testing on the finished flows.

## 7. Run and check

From the repository root (Node 22, Corepack):

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm mobile                                   # Expo Go, scan the QR
corepack pnpm --filter @ionie/mobile exec expo start --tunnel   # phone on another network
corepack pnpm --filter @ionie/mobile web               # browser
corepack pnpm backend                                  # API on :8787, reads the root .env
```

### Checklist for every change

```sh
corepack pnpm check                                         # typecheck, lint, tests in every workspace
corepack pnpm --filter @ionie/mobile exec expo install --check
corepack pnpm --filter @ionie/backend build:vercel          # server bundle
cd apps/mobile && EXPO_NO_DOTENV=1 corepack pnpm exec expo export --platform web
```

For screen changes also open the web export (or Expo Go) and check the screen on a 390 × 844 viewport. For schema changes run the RLS test.

### Writing React

Agents write all of the app's code, so the React setup is built to catch their usual mistakes ([ADR 0010](architecture/decisions/0010-agent-safe-react.md)):

- The **React Compiler** is on (`experiments.reactCompiler` in `apps/mobile/app.json`). It memoizes components and hooks, so `useMemo`, `useCallback` and `memo` are banned by lint.
- **Lint fails on any warning** (`expo lint --max-warnings 0`). The React Compiler rules from `eslint-plugin-react-hooks` 7 are errors, and so is the local rule `ionie/reanimated-get-set` (Reanimated shared values use `.get()` / `.set()`, never `.value`).
- The ten rules and the "read the installed source" habit are in `apps/mobile/AGENTS.md`. Claude Code loads them through `apps/mobile/CLAUDE.md`.

If a bug appears only in the built app, switch the compiler off in `app.json` and reproduce the bug before changing code.

### Deployed URLs

| URL | Vercel project | Source |
|---|---|---|
| <https://app.ionie.io> | `ionie-app` | `apps/mobile` (web export) + `apps/backend` (`/api/*`) |
| <https://ionie.io> (`www` redirects) | `ionie-landing` | `apps/landing/public` (one-pager HTML/CSS, WebP app screens, and esbuild-bundled `public/assets/{page,logo}.{js,css}` committed locally; Vercel runs no build) |

A push to `main` deploys only the project whose files changed; docs-only commits deploy nothing (skip rules in [ADR 0006](architecture/decisions/0006-deployment.md)). When the app starts using a new folder, add it to the `ignoreCommand` paths in `apps/mobile/vercel.json`, or its changes will not deploy.

## Keep this guide current

This guide describes the code as it is, not as it was planned.

**Update it in the same commit as the code change** when a change:

- adds, removes or renames a screen, a route, a flow or a feature;
- changes a contract, a schema, a migration or an RLS policy;
- changes recommendation rules, study-schedule rules or thresholds;
- changes what data leaves the phone or where it goes;
- changes an accessibility behaviour;
- adds a dependency, a service or an environment variable (also needs an ADR and a tech-stack update).

How to update:

1. Edit the affected section. Replace outdated text; do not append contradictions.
2. Add a dated row to the change log below: what changed and why.
3. Update "Last reviewed" at the top.
4. If a change makes a section obsolete, delete it.

A commit that changes app behaviour without updating this guide is incomplete.

## Change log

| Date | Change | Reason |
|---|---|---|
| 2026-11-26 | Updated landing hero `GlassSlabLogo` in `apps/landing/src/page.tsx` to `elevation={60}`, warm solar-to-magenta palette (`#ffe45c`, `#ffc23c`, `#ff8a3d`, `#ff5a5a`, `#ff4fa3`), default slab stack, and `520 px` desktop height; rebuilt `public/assets/page.js`. (`src/logo.tsx` for static app icon rendering left unchanged.) | Juraj requested this exact ReactDrops Glass Slab Logo animation and warm palette on the landing hero |
|---|---|---|
| 2026-11-26 | Visual unification & Construct Design craft pass on `apps/mobile` (`app.ionie.io`) and `packages/ui-tokens`: added `carbonDeep` (`#23170d`), `carbonCard` (`#2e1f13`), and `sand` (`#dfd0ba`) tokens; upgraded `OnboardingShell` sign-in hero, `DailyHome` Best Focus Slot + dark-theme `EnergyArc`, `RecommendedSlotView`, `EnergyProfileView`, and `EnergyScale` into luminous Deep Carbon focal surfaces with Sodium/Potassium bars and tabular display typography matching `ionie.io`; switched `Button` labels to sentence case; refined `SetupProgress` and `WeeklyHoneycombView`; unified circular `‹` back buttons; fixed `Today` tab label descender clipping (`lineHeight: 16`). | Juraj asked to apply the new Construct Design visual craft from `ionie.io` to the app as well |
|---|---|---|
| 2026-11-26 | Replaced minimal placeholder landing with the full `ionie.io` one-pager (`apps/landing`): progressive-enhanced semantic HTML + `styles.css`, live WebGL 2 Glass Slab Logo hero with floating slot badge, Construct Design interactive islands (`GlowSlider` 1–7 live slot demo, `ReadingLight` atomic emission story, `PowderLight` WebGL sodium closing scene), optimised WebP app screens (`slot`, `pattern`, `week`), ionie bee mascot, and `Open ionie` CTAs to `https://app.ionie.io`. Bundled into committed `public/assets/page.{js,css}` while keeping `logo.{js,css}` intact for `design/brand/logo/render.mjs`. | Juraj requested the full branded one-pager landing page using Construct Design MCP and full ionie branding, with app CTAs and zero academic/research mentions |
|---|---|---|
| 2026-11-22 | Security audit fixes (low severity): enforced the consent gate on all research/health writes — `POST /api/me/check-ins`, `/tasks`, `/recommendations`, `/adherence`, `/final-feedback` — reusing `getOnboardingCounts().consentSaved`, and bound a client `localDate` to ±1 day of the server Zagreb date on `/tasks` and `/recommendations` so a participant cannot unlock the baseline or pre-write future rows. Added regression tests. | Cloudflare `security-audit` skill confirmed two research-record-integrity findings ahead of the 23 Nov pilot |
| 2026-11-22 | Session lifecycle fixes & security hardening: cleared session and redirected to `/(onboarding)/email` after account deletion, sign-out, and `401` expiry across `index.tsx`, `profile.tsx`, and `DailyHome.tsx`; added server-derived onboarding resume on `/`; added security headers (`X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`) to `apps/mobile/vercel.json`; hardened `Host`/`X-Forwarded-Proto` handling in `vercel.ts` with simulation tests. | Juraj caught post-deletion stale-view bug and requested edge-case simulations + security audit |
| 2026-11-22 | Fixed floating tab-bar overlap across `profile.tsx`, `DailyHome`, `CheckInScreen`, `TodayTaskScreen`, `AdherenceScreen`, and `RecommendedSlotView`; replaced `ZoomIn` (`scale(0)`) with `FadeIn` on `B5`; shipped 100% local `.ics` calendar export (`calendar-ics.ts`) on `B5`; added [expansion-roadmap.md](product/expansion-roadmap.md) covering all-calendar sync and the post-pilot iOS Screen Time Energy Shield widget. | Juraj requested a layout/accessibility overlap audit, universal calendar prep, and the post-pilot expansion plan |
| 2026-11-22 | Live pilot infrastructure ready: applied `schema.sql` and all 4 migrations to Supabase (`ifbyttgaeicgkphucgui`, 11 tables with RLS + `delete_my_account` RPC), authenticated `ionie.io` and `hello@ionie.io` in Brevo via Vercel DNS, and synced `BREVO_API_KEY`, `CRON_SECRET`, `VAPID_*`, and `APP_URL` to Vercel `ionie-app`. | Pilot launch readiness for 23 Nov 2026 |
| 2026-11-22 | Design engineering & mobile-native pass (`emil-design-eng`, `mobile-native`): added `react-native-svg` for the Duolingo-style vector `BeeMascot` (ported from `design/ux/src/bee.mjs`), added the bee + speech-bubble header and tactile glass back button to `OnboardingShell`, upgraded `(tabs)/_layout.tsx` to a floating capsule tab bar, added `mobile-native` viewport/touch/tap-highlight rules to `apps/mobile/public/index.html`, and refined `QuickCheckInSheet` flick-dismissal and exit timing. | Juraj asked to elevate the UI craft using Emil Kowalski's design engineering and mobile-native skills |
| 2026-11-22 | Wave 2 integration: merged all approved Wave 1 journeys (A Onboarding, B Daily Loop, C Weekly & End) into `main`. Mounted all route modules in `apps/backend/src/app.ts` and `config.ts`. Added `(tabs)/_layout.tsx`, wired auth session into `today.tsx` and `profile.tsx`, and switched root `/` to redirect between onboarding and Today. | Complete end-to-end FR1–FR12 code wiring after Quality Gate (`thr_78dg4hxjps`) approved all four Wave 1 branches |
| 2026-11-22 | Integrated Wave 1 Journey B1 & Ops (`9bcce7a`): wired `POST`/`DELETE /api/me/push-subscriptions` and `GET`/`POST /api/cron/reminders` in `apps/backend/src/app.ts` and `config.ts`, enabled `DELETE` CORS, added a 10 s timeout on Brevo fetches, and added schema + ops tests. | Approved by Quality Gate (`thr_78dg4hxjps`); ready for live keys (`CRON_SECRET`, `BREVO_API_KEY`, `VAPID_*`) and recipient RPC |
| 2026-11-22 | Wave 0 review fixes: fixed static lip layer in `Button` and `OptionRow`, fixed `EnergyScale` deselection scale and 360 px wrapping, switched `Button` barium accent to `bariumLip` (AA contrast), fixed radio `checked` state and `SetupProgress` `accessible`, added 5 s screen-reader-aware timer to `UndoToast`, added `localDate` to `DailyTaskRequest`, and tightened docs prose. | Quality Gate review (`thr_35m5ejbw6d`) caught five primitive/accessibility issues before Wave 1 screens inherit them |
| 2026-11-22 | Wave 0 shared foundation: updated `study.ts` to 17 days (KSS days 1–3 and 15–17). Built `slot.ts` v1 and removed legacy `engine.ts`. Expanded shared Zod contracts, added `MOTION`/`spacing` tokens, updated UI primitives, added `20261122120000_pilot_core_tables.sql`, unlocked landscape in `app.json`, and added rule 13 (zero research jargon in app UI). | Prepare shared contracts, decisions, tokens, UI primitives and schema so all four Wave 1 user-journey threads can build in parallel without conflicts |
| 2026-11-22 | Added [duolingo-pattern-study.md](product/duolingo-pattern-study.md). It measures Duolingo's web app at a 390 px viewport on 14 screens. The mockups now use its spacing, buttons, option rows, progress pill and copy limits. New `P5` shows the save feedback panel; `P6` shows one question per screen. Rule 12 gains the measured motion tokens. No app code changed. `SetupProgress` must switch to the pill when mounted | Juraj asked to apply Duolingo's spacing, motion, interactions and copy length 1:1 to ionie's docs and mockups, patterns only, ionie brand kept |
| 2026-11-22 | Logo recreated as the ray-traced ReactDrops **Glass Slab Logo** (ADR 0013). New flat silhouette `apps/landing/public/logo.svg`. The landing hero now runs the live WebGL 2 component: refraction, Fresnel, total internal reflection, absorption, lit card, progressive sampling, reduced motion, visibility pausing. It is bundled with esbuild into the committed `public/assets/logo.js`. Every app, home-screen, favicon, Android and landing icon is regenerated as a settled still by `design/brand/logo/render.mjs`. `chrome.mjs` accepts extra Chromium flags | Juraj asked to recreate the logo in the glass slab style and apply it everywhere the logo appears |
| 2026-11-22 | Added [motion-and-interactions.md](product/motion-and-interactions.md) and rule 12. Evaluated all 10 iOS UX rules (9 adopted, 1 skipped). Defined Reanimated 4 motion tokens, screen choreography, and Reduced Motion fallbacks. Added `P1`–`P4` process mockups and `H1`–`H2` Home concepts in `design/ux/mockups/`. | Juraj asked to apply the sensible rules from the 10 iOS UX rules to mockups first and package the animation spec into docs for implementation agents |
| 2026-11-22 | FR11 usage events end to end: typed `UsageEventBody` union (20 events, strict props) and `createUsageTracker` queue in `packages/contracts`. Added `POST /api/me/usage-events`, migration `20261122100000_usage_events.sql` (unapplied), and `apps/mobile/src/services/usage.ts`. Proposed ADR 0012 for Google Calendar slot events. | Juraj asked to focus on collecting interactions, type-safe, and plans Google Calendar insertion of the recommended slot |
| 2026-11-20 | Added the branded `Skeleton` loading component and replaced the root-layout `ActivityIndicator` with it. Lint now rejects `ActivityIndicator` imports (rule 11) | Juraj: never a loading spinner, always an animated, on-brand skeleton that previews the next screen |
| 2026-11-19 | Implemented the truthful onboarding progress. `setupProgress` in `packages/decisions` counts ten real units, rejects out-of-range input and switches to a remaining-count near the end; tests cover it. The accessible `SetupProgress` component in `apps/mobile` shows text plus a programmatic value, with no animation. Not yet mounted; the onboarding slice wires it | Juraj asked to solve the accessibility problem from the supplied progress video: goal-gradient progress without its manipulation ([onboarding-research-flow.md](product/onboarding-research-flow.md#3-apply-the-video-without-copying-its-manipulation)) |
| 2026-11-19 | Mapped an accessibility-first seven-day iOS submission sprint and the low-friction onboarding/data flow; added proposed ADR 0011 for bounded offline System One UX/CX evaluation. No application behaviour changed | Juraj asked for the mobile development process, video-informed question screens, usage research storage and a practical Jev role before code starts |
| 2026-11-17 | App icon changed from V4 "Skok energije" to the glass icon "Lilac flame" on iOS, Android, favicon and landing. This includes adaptive and themed Android layers. The web app got `public/index.html` and `manifest.webmanifest`. The home-screen shortcut shows the icon and opens standalone. | Juraj asked for one of the glass icons in the test version, including when the app is added to a phone's home screen |
| 2026-11-16 | Repository is now product-only (`Juraj2254/ionie`). Requirements FR1–FR12 and the pilot-study protocol moved into `docs/product/`. §1, §3 and §4 now follow them: 17-day pilot and morning/afternoon slot rules. The `study.ts` update remains pending | The product must continue after the pilot. The old plan lived outside this repository |
| 2026-11-16 | React Compiler is on. Lint fails on warnings. React Compiler hook rules and a local Reanimated `.get()`/`.set()` rule are errors. Manual memoization and class components are banned. Agent rules live in `apps/mobile/AGENTS.md` (ADR 0010) | Agents write all the code. Juraj chose to close React's traps instead of using Svelte, which has no mature native path to the app stores |
| 2026-11-15 | Vercel skips unneeded deployments: `apps/landing` joined the pnpm workspace (affected-project skipping) and both projects got an `ignoreCommand` based on `VERCEL_GIT_PREVIOUS_SHA` | Hobby limit of 100 deployments a day; docs-only commits should not rebuild the app |
| 2026-11-15 | Domains live: `ionie.io` + `www` (new static `apps/landing`) and `app.ionie.io` (Expo web export + API) as two Git-connected Vercel projects; production `ALLOWED_ORIGINS` set | Juraj bought `ionie.io` and asked for the landing and app domains |
| 2026-11-15 | Took over the hackathon process and stack: pnpm/Turborepo workspace, Expo SDK 58 app with the check-in screen, Hono backend with Supabase store and `POST /api/me/check-ins`, `contracts`/`decisions`/`ui-tokens` packages, Vercel config, ADRs 0001–0008, this guide, project memory and repo-sync skill. Removed the Vite `app/`; moved its engine and RLS test. App icon and favicon set to V4 "Skok energije" | Juraj asked for the hackathon process, its exact tech stack and exact documentation |
