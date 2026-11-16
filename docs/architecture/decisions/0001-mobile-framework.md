# 0001. Expo SDK 58 replaces the Vite PWA

- Status: Accepted
- Date: 2026-11-15
- Supersedes: the first plan (React 19 + Vite PWA, 26 Oct 2026)

## Context

On 15 Nov 2026 Juraj asked to take over the process and the exact tech stack of the Healthcare Hackathon app (Dozy, `Juraj2254/healthcare-hackaton-idea`). That app is an Expo SDK 58 / React Native 0.88 app that ships to phones through Expo Go and to the public as a static web export on Vercel. The ionie app so far was a Vite scaffold with a rules engine and a Supabase schema; no screens had been built, so switching cost little.

Pilot participants need the app on their own phones for the whole pilot ([pilot-study.md](../../product/pilot-study.md)). Store builds for Google Play and the App Store come later from the same code base.

## Decision

- **Expo SDK 58**, React Native 0.88 (New Architecture), React 19.3, TypeScript strict, **Expo Router** with routes in `apps/mobile/src/app/`. Versions are the hackathon's, pinned to the same ranges.
- Development: Expo Go on a real phone (`pnpm mobile`, `--tunnel` when the phone is on another network).
- Participants: the **web export** (`expo export --platform web`) served from Vercel, as in the hackathon. Native store builds through EAS stay optional; they need an Apple developer account and review time that the pilot timeline does not include.
- Add Expo modules with `npx expo install` so versions stay SDK-compatible. Read `apps/mobile/AGENTS.md` before touching Expo APIs.

Dropped from the earlier O1 stack: Vite, TanStack Router, Zustand, TanStack Query, Tailwind v4, Motion, Howler.js, vite-plugin-pwa, Playwright as the end-to-end tool.

## Consequences

- One code base serves Expo Go during development and the browser for participants.
- On iPhone, web notifications only work after the participant adds the app to the home screen (unchanged from O1). E-mail reminders stay the fallback (ADR 0005).
- Expo Go only contains bundled native modules. A library with custom native code would need a development build; avoid such libraries unless an ADR accepts the cost.
- The old `app/` (Vite) is removed. Its rules engine moved to `packages/decisions`, its RLS test to `apps/backend`. Its Croatian UI strings (`app/src/i18n/hr.ts`) are in Git history at commit `c9e03fb`; product UI is now English per the language rule.
- `v0/` (an empty Expo SDK 57 template, never committed; now `archive/v0-expo-scaffold/`) is superseded by `apps/mobile`.
