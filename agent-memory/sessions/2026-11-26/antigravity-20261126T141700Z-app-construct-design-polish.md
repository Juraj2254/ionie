---
date: 2026-11-26T14:17:00Z
agent: antigravity (Gemini)
base_ref: 9c082ffea4d5d26732d3e15d3b62cfde62ad02d2
request: Apply the Construct Design visual craft and ionie.io Deep Carbon + Cosmic Latte + Sodium emission-light polish to apps/mobile (app.ionie.io) and deploy live
---

# Request

Apply the Construct Design craft and visual cohesion from the new `ionie.io` landing page to the ionie mobile/web app (`apps/mobile`, `app.ionie.io`) while preserving every pilot invariant, frozen Croatian instrument string, React Compiler rule, and WCAG 2.2 AA accessibility rule.

# Changes

- `packages/ui-tokens/src/index.ts`: added `carbonDeep` (`#23170d`), `carbonCard` (`#2e1f13`), and `sand` (`#dfd0ba`) tokens matching `ionie.io`.
- `apps/mobile/src/components/OnboardingShell.tsx`: upgraded `hero` sign-in stage into a luminous Deep Carbon card with SVG radial Sodium + Xenon emission light, `ionie` wordmark, centered bee, Cosmic Latte display heading, and warm sand subtitle; refined question bubble borders/shadows.
- `apps/mobile/src/components/EnergyScale.tsx`: upgraded into luminous Deep Carbon 1–7 glow tiles inspired by Construct Design `GlowSlider`, keeping discrete 44 pt radio targets, printed numbers, tabular `X / 7` Sodium readout, live Sodium track fill, and `SPRING_SNAPPY` halo scale.
- `apps/mobile/src/components/Button.tsx` & `SetupProgress.tsx`: switched button labels to crisp sentence case; refined `SetupProgress` to a sleek 10 px pill while remaining static and truthful (`progressbar`).
- `apps/mobile/src/features/daily/EnergyArc.tsx`, `DailyHome.tsx`, `RecommendedSlotView.tsx`: added dark-surface `EnergyArc` theme (luminous Sodium peak bars on Deep Carbon), upgraded Today's Best Focus Slot and B5 Recommended Slot into Deep Carbon hero objects with Barium indicator dot, 38–40 px tabular display time, and inline Morning (Sodium) / Afternoon (Potassium) comparison bars.
- `apps/mobile/src/features/summary/EnergyProfileView.tsx` & `WeeklyHoneycombView.tsx`: unified C1 Energy Profile around one Deep Carbon peak summary hero with Morning/Afternoon meters; refined C2 Weekly Honeycomb segmented pill switcher and Deep Carbon lowest-energy summary card.
- `apps/mobile/src/features/daily/{CheckInScreen,TodayTaskScreen,AdherenceScreen}.tsx`: unified circular `‹` glass back buttons and removed exclamation mark from `Saved` feedback headline.
- `apps/mobile/src/app/(tabs)/_layout.tsx` & `apps/mobile/public/index.html`: fixed `Today` tab label descender clipping (`lineHeight: 16`, height `68`), added font smoothing and `:focus-visible` outlines on web.
- `docs/developer-guide.md`, `agent-memory/MEMORY.md`: updated living developer guide and project memory.

# Decisions

- Kept all pilot invariants intact (Days 1–3 never show recommendations, frozen Croatian instrument strings untouched, static truthful 10-unit `SetupProgress`, insert-only measurements, zero research jargon in UI).
- Kept zero new dependencies in `apps/mobile` (`react-native-svg` + `react-native-reanimated` already installed).

# Skills used

- `repo-sync` — already vendored at `skills/repo-sync/SKILL.md`.
- Construct Design MCP (`search_designs`, `design_guide` for `kind: "app"`).

# Validation

- `corepack pnpm check`: 9/9 tasks passed (typecheck, `expo lint --max-warnings 0`, Vitest suites).
- `corepack pnpm --filter @ionie/backend build:vercel` and `cd apps/mobile && EXPO_NO_DOTENV=1 corepack pnpm exec expo export --platform web`: succeeded.
- Headless Chromium visual check of exported web app (`390×844` and `375×667`) across `/email`, `/today`, Quick check-in modal, Recommended slot, and `/profile`: zero horizontal overflow, caught and fixed `Today` tab label descender clipping in Round 2.
- Deployed live to `https://app.ionie.io` and verified HTTP 200.

# Remaining work

- Manual physical-device check on iOS/Android for haptics and 120 Hz motion.
