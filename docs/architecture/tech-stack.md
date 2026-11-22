# ionie tech stack

The chosen technology for every part of the ionie app, why, and what was rejected. The stack and the process are taken over from the Healthcare Hackathon app (Dozy), adjusted only where ionie needs something the hackathon did not have. Each choice has a decision record in [`decisions/`](decisions/). The [developer guide](../developer-guide.md) holds the coding rules.

**Last reviewed:** 2026-11-19. Resolved versions are from `pnpm-lock.yaml` on 2026-11-16.

## Summary

| Area | Choice | Resolved version | Decision |
|---|---|---|---|
| App | **Expo SDK 58**, React Native 0.88 (New Architecture), React 19.3, TypeScript, Expo Router | expo 58.0.25, expo-router 58.0.31, react-native 0.88.1 | [0001](decisions/0001-mobile-framework.md) |
| Delivery to participants | Expo web export on Vercel; Expo Go for development; EAS optional | — | [0001](decisions/0001-mobile-framework.md) |
| Monorepo | pnpm workspaces (pnpm 12.18.0 via Corepack), Turborepo | turbo 2.11.11 | [0002](decisions/0002-monorepo-tooling.md) |
| Language and checks | TypeScript ~6.0 strict, Vitest, Expo ESLint | typescript 6.0.3, vitest 3.2.7 | [0002](decisions/0002-monorepo-tooling.md) |
| React for agents | React Compiler (bundled in babel-preset-expo), hooks lint as errors, `--max-warnings 0`, agent rules in `apps/mobile/AGENTS.md` | babel-plugin-react-compiler 1.0.0, eslint-plugin-react-hooks 7.1.1 | [0010](decisions/0010-agent-safe-react.md) |
| Shared contracts | Zod 4 in `packages/contracts` | zod 4.6.7 | [0002](decisions/0002-monorepo-tooling.md) |
| Recommendation logic | Pure functions in `packages/decisions`, no model | — | [0008](decisions/0008-no-ai-model.md) |
| Offline UX/CX evaluation | **Proposed only:** TypeSafe Jev for bounded text classification on synthetic or legally cleared, redacted input; no app runtime, pilot data or screenshot accessibility decisions | hosted, early access | [0011](decisions/0011-system-one-ux-evaluation.md) (proposed) |
| Backend | Hono on Node.js 22, `@hono/node-server`, `tsx` locally | hono 4.13.18 | [0003](decisions/0003-backend-and-data.md) |
| Database | Supabase Postgres with row-level security, behind the backend | supabase-js 2.119.0 | [0003](decisions/0003-backend-and-data.md) |
| Authentication | Supabase Auth e-mail one-time code through the backend | — | [0004](decisions/0004-authentication.md) (proposed) |
| Reminders | Web Push (VAPID, `web-push`) plus a scheduler; e-mail fallback | — | [0005](decisions/0005-notifications.md) (proposed) |
| Calendar | **Proposed only:** Google Calendar API, write-only, server-side OAuth in Hono; one tap writes the recommended slot as an event; after the pilot | — | [0012](decisions/0012-google-calendar-slot-events.md) (proposed) |
| Hosting | Vercel, Git-driven: `ionie-app` (root `apps/mobile`, esbuild server bundle, fra1) on `app.ionie.io`; `ionie-landing` (static `apps/landing`) on `ionie.io` | esbuild 0.28.2 | [0006](decisions/0006-deployment.md) |
| Newsletter (after the study) | Brevo: lists, editor, campaigns, sender domain `ionie.io` | hosted | [0009](decisions/0009-brevo-email.md) |
| Brand | `packages/ui-tokens` from `design/brand/tokens.css`; Baloo 2 and Nunito via `@expo-google-fonts` | 0.4.2 | [0007](decisions/0007-brand-and-motion.md) |
| Logo | ReactDrops Glass Slab Logo (vendored WebGL 2 component), live on the landing via an esbuild-bundled React island; settled stills for every app icon | glass-slab-logo 0.1.0, react 19.3.0 | [0013](decisions/0013-glass-slab-logo.md) |
| Motion | Reanimated 4; Skia and Rive when needed; Remotion for video | reanimated 4.7.1 | [0007](decisions/0007-brand-and-motion.md) |

## How the pieces connect

```
 Participant phone (browser or Expo Go)
   apps/mobile: Expo Router screens, ui-tokens, contracts, decisions
        │  HTTPS /api/*  (Bearer = participant's Supabase access token)
        ▼
 Vercel function, Frankfurt: apps/backend (Hono), bundled by esbuild
        │  publishable key + participant token  →  RLS applies
        ▼
 Supabase: Auth + Postgres (supabase/schema.sql, supabase/migrations/)
        ▲
        │  service role, trusted machine only
 Pilot analysis (pseudonymised export)
```

The app holds no keys. The backend holds the Supabase URL and publishable key. Only the analysis machine ever uses the service role.

## Same as the hackathon

The app uses Expo SDK 58 with the same package ranges, Expo Router in `src/app/`, pnpm 12.18.0 + Turborepo, TypeScript ~6.0, Zod 4 contracts and ui-tokens. The Hono backend uses a `createApp` factory and `configuredApp()` from the environment. `@hono/node-server` runs locally and on Vercel. Esbuild writes the server bundle to `apps/mobile/.server/`; `apps/mobile/api/index.js` adapts it for Vercel. `vercel.json` selects fra1 and the SPA fallback. Vitest, Expo ESLint and Expo Go complete the shared development setup.

## Different from the hackathon, and why

| Hackathon | ionie | Why |
|---|---|---|
| No database; plan for PostgreSQL + Drizzle + Better Auth | Supabase behind Hono | Study data must live on a server; RLS already verified (Juraj, 15 Nov) |
| Anthropic SDK, Claude Sonnet 5.5 | No model | Transparent rules, publishable in the docs ([0008](decisions/0008-no-ai-model.md)) |
| Stateless Web Push, no scheduler | Stored subscriptions and a scheduler (proposed) | Reminders at fixed times (FR3) |
| VAPID keys in a tracked `.env` | `.env` ignored, `.env.example` tracked | Repository rule: secrets never committed |
| Montserrat bundled as TTF files | Baloo 2 and Nunito from `@expo-google-fonts` | Brand decision 26 Oct; same `expo-font` loading |
| NFC, three.js/WebGPU, Hyper3D, watch apps, `expo-image-picker`, `expo-sqlite`, `expo-speech` | Not adopted | No functional requirement needs them |
| Biome and Maestro named in the ADR | Expo ESLint, no device tests yet | The hackathon code itself used Expo ESLint |

## Open risks

| Risk | Mitigation | Check |
|---|---|---|
| Reminders at 10:00 and 16:00 need a scheduler the hackathon never built | ADR 0005; test on Android and iPhone before recruiting | Before the pilot |
| iPhone web push needs the app on the home screen | Install guide in the onboarding e-mail; e-mail reminders | Pilot with one iPhone user |
| Supabase built-in e-mail limit | Custom SMTP before recruiting; Brevo SMTP proposed ([0009](decisions/0009-brevo-email.md)) | Before ADR 0004 is implemented |

## Rejected options

| Option | Why not |
|---|---|
| Keep the Vite PWA (first plan, 26 Oct) | Juraj chose the hackathon stack on 15 Nov 2026 |
| App calling Supabase directly | Breaks the hackathon rule that keys and data pass through the backend |
| Native store builds for the pilot | Apple developer account and review time; web export reaches every participant |
| A language model for recommendations | Not explainable as printed rules; adds a data processor to the consent |
| Jev in onboarding, recommendations, pilot-data analysis or screenshot accessibility review | Research wording and recommendations stay deterministic; no participant data leaves the EU pilot path; TypeSafe images are not production-ready (ADR 0011) |

## Sources

- [Expo SDK 58 changelog](https://expo.dev/changelog/sdk-58)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [Hono on Vercel](https://hono.dev/docs/getting-started/vercel)
- [Supabase row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json)
- Hackathon repository: `docs/architecture/tech-stack.md` and ADRs 0001–0021
