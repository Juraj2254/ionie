# 0010. Agent-safe React: React Compiler, strict hooks lint, agent rules

- Status: Accepted
- Date: 2026-11-16
- Decided by: Juraj

## Context

AI agents write all of the app's code. On 16 Nov 2026 Juraj considered rewriting the app in Svelte, after a video argued that Svelte's HTML-like syntax gives agents fewer traps than React hooks. The rewrite was rejected: Svelte has no mature path to native iOS and Android builds (Capacitor wraps a web view; Svelte Native has a small community). Expo already builds for the web, Google Play and the App Store from one code base (ADR 0001). The rewrite would also have threatened the 22 Nov deadline for the pilot ([pilot-study.md](../../product/pilot-study.md)).

The video's real problem still applies, so this record keeps React and closes its traps instead. The most common agent mistakes in React are manual memoization with wrong dependencies, effects that copy state, components declared inside components, impure renders and, with Reanimated, reading `.value` during render.

## Decision

- **React Compiler on**: `experiments.reactCompiler: true` in `apps/mobile/app.json`. Expo SDK 58 ships `babel-plugin-react-compiler` 1.0 inside `babel-preset-expo`, so no package is added. All four components passed `react-compiler-healthcheck` (4 of 4 compiled, no incompatible libraries).
- **Lint fails on any warning**: `expo lint --max-warnings 0`. `eslint-config-expo` 58 already enables the compiler rules of `eslint-plugin-react-hooks` 7.1 (`purity`, `refs`, `immutability`, `set-state-in-effect`, `static-components` and others). `apps/mobile/eslint.config.js` raises the remaining warnings to errors and adds:
  - a ban on `useMemo`, `useCallback` and `memo` (the compiler memoizes);
  - a ban on class components;
  - `ionie/reanimated-get-set`, a local rule that reports `.value` on variables created by Reanimated's shared-value hooks (Reanimated 4 requires `.get()` / `.set()` under the compiler).
- **Agent rules** in `apps/mobile/AGENTS.md` ("React rules", "Read the source, not your memory"), loaded by Claude Code through `apps/mobile/CLAUDE.md`. Agents read the installed package source in `node_modules` (exact version) instead of trusting training data. This is the video's reference-the-source idea, applied to React Native and Expo.

## Consequences

- `corepack pnpm check` now fails on the mistakes listed above. A probe file with six typical mistakes produced six errors.
- Escape hatch: a line-level `eslint-disable` with a reason, for a library that needs a stable reference. Silencing a rule only to make the check pass is forbidden in the agent rules.
- The compiler changes the compiled output. A bug that appears only in the build should be checked with the compiler switched off before anything else is changed.
- Svelte stays an option only for web-only surfaces such as `apps/landing`, which needs no app store.
