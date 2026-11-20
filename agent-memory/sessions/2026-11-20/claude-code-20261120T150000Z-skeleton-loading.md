---
date: 2026-11-20T15:00:00Z
agent: claude-code (Opus 5.5)
base_ref: 8205afa
request: Never use a loading spinner; use an animated, on-brand skeleton of the next screen
---

# Request

Juraj: the app must never show the spinning loading circle. Loading shows an animated skeleton that follows the brand and previews the next screen at low fidelity.

# Changes

- `apps/mobile/src/components/Skeleton.tsx`: new component with variants `check-in`, `slot`, `summary`, `generic`; section tint per variant, Reanimated CSS pulse, static under Reduced Motion, one `progressbar` element for assistive technology.
- `apps/mobile/src/app/_layout.tsx`: the font-loading `ActivityIndicator` became `Skeleton variant="check-in"`.
- `apps/mobile/eslint.config.js`: `no-restricted-imports` rejects `ActivityIndicator` from `react-native`.
- `docs/developer-guide.md` (rule 11, §3 components, §6, change log), `docs/product/requirements.md` (decision row), `agent-memory/MEMORY.md`.

# Decisions

- Spinners are banned by lint, not only by convention, so later agents cannot reintroduce them.

# Skills used

- `repo-sync` — already vendored.

# Validation

- `npx tsc --noEmit`, `npx expo lint --max-warnings 0`: pass. `corepack pnpm check`: 9/9 tasks pass.

# Remaining work

- Mount `slot` and `summary` skeletons when those routes and their API calls exist.
