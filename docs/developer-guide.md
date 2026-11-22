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
| Last reviewed | 2026-11-22 |

## 1. Rules that constrain the code

These come from the product requirements and the pilot-study protocol. Code must not break them.

1. **Measurements are never edited.** Check-ins, WHO-5, Karolinska and adherence answers are insert-only. There is no UPDATE or DELETE policy on measurement tables, and the app offers no edit. An edited answer would silently corrupt the research record.
2. **Out-of-range input is rejected, never clamped.** Zod schemas in `packages/contracts` and the engine both throw or return 400.
3. **Days 1–3 show no recommendations** (FR12). `showsRecommendations(day)` in `packages/decisions` is the only switch. Day 1 is the enrolment date, never the first check-in.
4. **Karolinska on the measurement days (1–3 and 15–17)**, in the same time windows (`asksKss(day)`; the code still says 12–14, see [pilot-study.md](product/pilot-study.md#status-in-the-code-16-nov-2026)).
5. **Only the two WHO-5s are mandatory.** Daily use is optional and measured (H3), so the app must never block or nag beyond the two reminders.
6. **Every recommendation stores its rule id** (`rule_id`) so pilot results can report how many recommendations rested on the user's own data.
7. **Rules, not models.** Recommendation logic is pure, deterministic and publishable.
8. **No health claims.** Nothing may suggest detection, diagnosis, screening or treatment. No severity or risk language.
9. **No gamification during the study** (rewards, streaks). It would mix with the effect of the recommendation.
10. **Language split.** Product UI is English. Research items inside the app (Karolinska item, adherence question, WHO-5 if in-app) stay Croatian for instrument validity.
11. **No spinners, ever** (Juraj, 20 Nov 2026). Loading shows the `Skeleton` component: a branded, low-fidelity outline of the screen that comes next, in the section tint, with a slow glow pulse. Lint rejects `ActivityIndicator` from `react-native`.
12. **iOS ergonomics and motion** (Juraj, 22 Nov 2026). Follow [motion-and-interactions.md](product/motion-and-interactions.md): Reanimated 4 tokens (`.get()`/`.set()`), tabular numbers, continuous squircle corners, one-tap OTP autofill, swipe-to-dismiss sheets with explicit close buttons, shared-element card expansion, selective optimistic UI and Undo toasts (never on auth/consent/WHO-5), and strict Reduced Motion / Reduce Transparency fallbacks. Spacing, geometry, timings and copy length follow the measured Duolingo patterns in [duolingo-pattern-study.md](product/duolingo-pattern-study.md). Key values: `16` px side padding and `50` px buttons with a `4` px lip. Option rows are `62` px with radius `12`. Each screen asks one question, and Continue stays disabled until it is answered. Bubbles hold at most seven words.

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
| `POST /api/auth/code`, `/verify`, `/refresh` | none | e-mail, code | session | proposed (ADR 0004) |
| `POST /api/cron/reminders` | cron secret | — | — | proposed (ADR 0005) |

Every `/api/me/*` request verifies the token with Supabase Auth and runs the query as that participant, so RLS applies ([ADR 0003](architecture/decisions/0003-backend-and-data.md)). Errors use `{ ok: false, reason }` with reasons from `API_ERRORS`.

### Keys and environment

| Variable | Where | Note |
|---|---|---|
| `SUPABASE_URL` | backend | root `.env` locally, Vercel project variable in production |
| `SUPABASE_ANON_KEY` | backend | publishable key only; a `sb_secret_` key throws at startup |
| `ALLOWED_ORIGINS` | backend | comma-separated; default `http://localhost:8081`; production `https://app.ionie.io` |
| `RLS_TEST_MAILBOX` | RLS test | optional; real mailbox for plus-addressed test accounts |

`.env` is ignored by Git. `.env.example` lists the names. The service role key is used only for analysis on a trusted machine and never appears in this repository.

## 3. Screens and flow

### Current app

| Route | Screen | What it does |
|---|---|---|
| `/` (`src/app/index.tsx`) | Energy check-in | Two 1–7 scales (mental, physical) with "Drained" and "Fully rested" end labels, glow colours from `ui-tokens`, Save validates with `CheckInRequest`. Not yet sent to the backend, because sign-in (FR1) does not exist. |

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
| Landing | `apps/landing/public/icon.png`, `apple-touch-icon.png`, `og-image.png` | `apps/landing/public/index.html` |
| Landing hero (live, WebGL 2) | `<div data-glass-logo>` → `public/assets/logo.js` + `logo.css`, built from `apps/landing/src/logo.tsx` and the vendored component in `apps/landing/src/components/` | `apps/landing/public/index.html` |

`public/index.html` is the Expo web template (single output); keep `<div id="root">`. The shortcut opens standalone (no browser bar), which iOS also requires for Web Push. Icons do not animate on any platform.

Components: `EnergyScale` (radio group, 44 pt targets, haptic tick on native, 6 and 7 differ by halo scale, not colour), `Button` (sodium face, darker lip, carbon text), `SetupProgress` (truthful setup indicator for onboarding). `SetupProgress` counts ten real units through `setupProgress` in `packages/decisions`: e-mail 1, consent 1, demographics 3, WHO-5 5. It shows the count as text plus a programmatic `progressbar` value; its decorative unit boxes are hidden from assistive technology, and it has no animation. It is ready but not yet mounted on a route. `Skeleton` (variants `check-in`, `slot`, `summary`, `generic`) replaces every loading spinner: it outlines the next screen in its section tint (sodium, barium, potassium, stardust) and pulses with a Reanimated CSS animation. The root layout shows `Skeleton variant="check-in"` while fonts load. It is one `progressbar` element labelled "Loading …"; its blocks are hidden from assistive technology.

### Functional requirements status

| FR | Requirement ([requirements](product/requirements.md)) | Status |
|---|---|---|
| FR1 | Registration, sign-in, consent | Proposed, ADR 0004 |
| FR2 | Check-in: cognitive and physical 1–7, Karolinska as research item, ≤ 15 s | Screen and API done; KSS item, sending and migration pending |
| FR3 | Reminders 10:00 and 16:00, extra check-in any time | Proposed, ADR 0005 |
| FR4 | Most important task, one line | Contract `DailyTaskRequest` only |
| FR5 | Recommended slot with "Based on …" | Slot logic not built (see §4) |
| FR6 | Individual energy profile per day part | Not started |
| FR7 | One-tap adherence question | Contract `AdherenceRequest` only |
| FR8 | Weekly summary (pilot: days 7 and 14) | Not started |
| FR9 | Personalised notifications | Proposed, ADR 0005 |
| FR10 | WHO-5 at T0 and T1 | Contract `Who5Request` and `who5Percent` |
| FR11 | Usage log with timestamps | Typed contract (`UsageEventBody` union, 20 events), API, migration and app tracker done; migration unapplied; no screen emits events until sign-in (FR1) |
| FR12 | Pilot phase per participant | Done for the old 14-day version: `studyDay`, `studyPhase`, `showsRecommendations`, `asksKss`; 17 days pending |

## 4. Recommendation logic

`packages/decisions` holds three things:

- `study.ts` (FR12): pilot day from the enrolment date, phase (`baseline` days 1–3, `active`, `finished`), Karolinska days. Tested in `study.test.ts`. **Still the 14-day version**; [pilot-study.md](product/pilot-study.md) requires 17 days with Karolinska on days 1–3 and 15–17 before 22 Nov 2026.
- `engine.ts`: the earlier rule table R1–R7 (task type for the current moment from KSS, sleep quality and Pink's phases), kept from the first prototype. The slot logic below replaces it; only `phaseFor()` may stay as a reference curve.
- `progress.ts`: truthful onboarding progress, ten real units (e-mail 1, consent 1, demographics 3, WHO-5 5), no endowed unit, near-end remaining text, `RangeError` on out-of-range input. Tested in `progress.test.ts`; mounted by the future onboarding screens ([onboarding-research-flow.md](product/onboarding-research-flow.md#3-apply-the-video-without-copying-its-manipulation)).

Slot logic to build (rules v1, [pilot-study.md](product/pilot-study.md#recommendation-rules-v1-pilot)):

1. All valid check-ins from day 1 to yesterday; a check-in counts only inside its window (morning 08:00–12:59, afternoon 13:00–19:59, first one per window).
2. Average cognitive energy per window.
3. Both windows have at least 2 values and differ by at least 0.5: recommend the higher block (morning 09:00–12:00, afternoon 14:00–17:00).
4. Difference below 0.5: morning block, rule "tie".
5. A window with fewer than 2 values: morning block, rule "not enough data".
6. Store both averages, the counts, the rule id and the shown text with every recommendation.

When the slot logic lands, delete R1–R7 and its tests in the same commit and update this section.

## 5. Data and privacy

- Schema: `supabase/schema.sql` (profiles, check_ins, recommendations, adherence, who5_responses, consents; RLS "own rows" select/insert only). `supabase/waitlist.sql` is the landing waitlist.
- Migrations: `supabase/migrations/`. `20261115000000_check_ins_energy.sql` adds `cognitive_energy`, `physical_energy`, `source` and makes `kss` and `sleep_quality` nullable. **Not applied yet**; until it is, `POST /api/me/check-ins` fails with 500 against the live database.
- `20261122100000_usage_events.sql` adds `usage_events` (FR11) with RLS own-rows select/insert and check constraints for event name, platform, version format and object-only `props`. **Not applied yet.** `apps/backend/src/schema.test.ts` fails if its `event_name` or `platform` list drifts from `USAGE_EVENT_NAMES`/`PLATFORMS` in the contract.
- Usage events (FR11): the app calls `tracker.track(name, props)` from `apps/mobile/src/services/usage.ts` after an action succeeds; props are typed per event name and validated again at runtime, the queue sends batches of up to 50 and keeps them on network or 5xx errors, and drops a batch the server rejects (400/413). Events never carry answers, task text, free text or accessibility settings (contract uses `.strict()`). Vocabulary and analysis questions: [onboarding-research-flow.md §6](product/onboarding-research-flow.md#6-measure-the-funnel-with-a-small-event-vocabulary). Calendar events are reserved for [ADR 0012](architecture/decisions/0012-google-calendar-slot-events.md) (proposed).
- Still to add ([pilot-study.md](product/pilot-study.md)): `daily_tasks`, `demographic_responses`, instrument `text_version` on WHO-5 and slot fields on `recommendations` (both averages, value counts, rule, shown text). The onboarding data contract is mapped in [product/onboarding-research-flow.md](product/onboarding-research-flow.md).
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
| <https://ionie.io> (`www` redirects) | `ionie-landing` | `apps/landing/public` (the glass logo bundle in `public/assets/` is built locally and committed; Vercel runs no build) |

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
| 2026-11-22 | Added [duolingo-pattern-study.md](product/duolingo-pattern-study.md). It measures Duolingo's web app at a 390 px viewport on 14 screens. The mockups now use its spacing, buttons, option rows, progress pill and copy limits. New `P5` shows the save feedback panel; `P6` shows one question per screen. Rule 12 gains the measured motion tokens. No app code changed. `SetupProgress` must switch to the pill when mounted | Juraj asked to apply Duolingo's spacing, motion, interactions and copy length 1:1 to ionie's docs and mockups, patterns only, ionie brand kept |
| 2026-11-22 | Logo recreated as the ray-traced ReactDrops **Glass Slab Logo** (ADR 0013). New flat silhouette `apps/landing/public/logo.svg`. The landing hero now runs the live WebGL 2 component: refraction, Fresnel, total internal reflection, absorption, lit card, progressive sampling, reduced motion, visibility pausing. It is bundled with esbuild into the committed `public/assets/logo.js`. Every app, home-screen, favicon, Android and landing icon is regenerated as a settled still by `design/brand/logo/render.mjs`. `chrome.mjs` accepts extra Chromium flags | Juraj asked to recreate the logo in the glass slab style and apply it everywhere the logo appears |
| 2026-11-22 | Added [motion-and-interactions.md](product/motion-and-interactions.md) and rule 12: evaluated all 10 iOS UX rules (9 adopted, 1 skipped), defined Reanimated 4 motion tokens, screen choreography, and Reduced Motion / Reduce Transparency fallbacks; added `P1`–`P4` process mockups and `H1`–`H2` Home concepts in `design/ux/mockups/` | Juraj asked to apply the sensible rules from the 10 iOS UX rules to mockups first and package the animation spec into docs for implementation agents |
| 2026-11-22 | FR11 usage events end to end: typed `UsageEventBody` discriminated union (20 events, strict props, version literal), `UsageEventBatch`, pure `createUsageTracker` queue in `packages/contracts`; `POST /api/me/usage-events` in the backend; migration `20261122100000_usage_events.sql` (unapplied) with a drift test against the contract; `createApiUsageTracker` in `apps/mobile/src/services/usage.ts`. Proposed ADR 0012 for writing the recommended slot to Google Calendar, with its usage events already in the contract | Juraj asked to focus on collecting interactions, type-safe, and plans Google Calendar insertion of the recommended slot |
| 2026-11-20 | Added the branded `Skeleton` loading component and replaced the root-layout `ActivityIndicator` with it. Lint now rejects `ActivityIndicator` imports (rule 11) | Juraj: never a loading spinner, always an animated, on-brand skeleton that previews the next screen |
| 2026-11-19 | Implemented the truthful onboarding progress. `setupProgress` in `packages/decisions` counts ten real units, rejects out-of-range input and switches to a remaining-count near the end; tests cover it. The accessible `SetupProgress` component in `apps/mobile` shows text plus a programmatic value, with no animation. Not yet mounted; the onboarding slice wires it | Juraj asked to solve the accessibility problem from the supplied progress video: goal-gradient progress without its manipulation ([onboarding-research-flow.md](product/onboarding-research-flow.md#3-apply-the-video-without-copying-its-manipulation)) |
| 2026-11-19 | Mapped an accessibility-first seven-day iOS submission sprint and the low-friction onboarding/data flow; added proposed ADR 0011 for bounded offline System One UX/CX evaluation. No application behaviour changed | Juraj asked for the mobile development process, video-informed question screens, usage research storage and a practical Jev role before code starts |
| 2026-11-17 | App icon changed from V4 "Skok energije" to the glass icon "Lilac flame" on iOS, Android, favicon and landing. This includes adaptive and themed Android layers. The web app got `public/index.html` and `manifest.webmanifest`. The home-screen shortcut shows the icon and opens standalone. | Juraj asked for one of the glass icons in the test version, including when the app is added to a phone's home screen |
| 2026-11-16 | Repository is now product-only (`Juraj2254/ionie`). Requirements FR1–FR12 and the pilot-study protocol moved into `docs/product/`. §1, §3 and §4 now follow them: 17-day pilot and morning/afternoon slot rules. The `study.ts` update remains pending | The product must continue after the pilot. The old plan lived outside this repository |
| 2026-11-16 | React Compiler is on. Lint fails on warnings. React Compiler hook rules and a local Reanimated `.get()`/`.set()` rule are errors. Manual memoization and class components are banned. Agent rules live in `apps/mobile/AGENTS.md` (ADR 0010) | Agents write all the code. Juraj chose to close React's traps instead of using Svelte, which has no mature native path to the app stores |
| 2026-11-15 | Vercel skips unneeded deployments: `apps/landing` joined the pnpm workspace (affected-project skipping) and both projects got an `ignoreCommand` based on `VERCEL_GIT_PREVIOUS_SHA` | Hobby limit of 100 deployments a day; docs-only commits should not rebuild the app |
| 2026-11-15 | Domains live: `ionie.io` + `www` (new static `apps/landing`) and `app.ionie.io` (Expo web export + API) as two Git-connected Vercel projects; production `ALLOWED_ORIGINS` set | Juraj bought `ionie.io` and asked for the landing and app domains |
| 2026-11-15 | Took over the hackathon process and stack: pnpm/Turborepo workspace, Expo SDK 58 app with the check-in screen, Hono backend with Supabase store and `POST /api/me/check-ins`, `contracts`/`decisions`/`ui-tokens` packages, Vercel config, ADRs 0001–0008, this guide, project memory and repo-sync skill. Removed the Vite `app/`; moved its engine and RLS test. App icon and favicon set to V4 "Skok energije" | Juraj asked for the hackathon process, its exact tech stack and exact documentation |
