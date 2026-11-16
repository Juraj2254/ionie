---
date: 2026-11-16T08:49:26Z
agent: claude-code (claude-opus-5-5), thread thr_m5vwzn2edc
base_ref: 52abf99
request: Close React's traps for agents inside the current stack instead of rewriting the app in Svelte
---

# Request

Juraj shared a video (David Ondrej Business, "Svelte over React for AI coding agents", 15 Nov 2026) and asked about moving the app to Svelte. Advice given: stay on Expo, because Svelte has no mature native path to Google Play and the App Store, React/Expo are open source too, and a rewrite threatens the 22 Nov study deadline. Juraj then asked to fix React's traps for agents within the current stack, since agents write all the code.

# Changes

- `apps/mobile/app.json`: `experiments.reactCompiler: true` (compiler bundled in babel-preset-expo 58, no new package).
- `apps/mobile/package.json`: `lint` is now `expo lint --max-warnings 0`.
- `apps/mobile/eslint.config.js`: remaining react-hooks warnings raised to errors; `useMemo`/`useCallback`/`memo` and class components banned; local rule `ionie/reanimated-get-set`.
- `apps/mobile/AGENTS.md`: "React rules" (10 rules) and "Read the source, not your memory".
- `apps/mobile/CLAUDE.md` (new): loads `apps/mobile/AGENTS.md` for Claude Code.
- `docs/architecture/decisions/0010-agent-safe-react.md` (new), ADR index, `docs/architecture/tech-stack.md`, `docs/developer-guide.md` (§7 "Writing React", change log, Last reviewed), `docs/README.md` (ADR range, own hunk only), `agent-memory/MEMORY.md` (own line only).

# Decisions

- Keep React/Expo; close the traps with compiler + lint + agent rules (ADR 0010). Svelte only for web-only surfaces such as `apps/landing`, if ever.
- Feeds no thesis chapter directly. Could become one sentence in → 2.3 (how the software was built with AI agents) if Juraj wants it; nothing written to `thesis/`.

# Skills used

- `youtube-transcript` (global, used only to read the video; not project work, so not vendored).

# Validation

- `react-compiler-healthcheck`: 4 of 4 components compiled, no incompatible libraries.
- Probe file with six typical mistakes (manual memo, missing deps, setState in effect, nested component, Reanimated `.value` write and read): six lint errors. Probe deleted.
- Web export: route bundles contain the compiler's memo cache sentinel, so the compiler runs.
- `corepack pnpm check`: see commit report.

# Remaining work

- None for this change. When the first Reanimated animation lands, confirm the `.get()`/`.set()` rule against real code.
