---
date: 2026-11-22T09:40:00Z
agent: claude-code (claude-opus-5-5, bb thread thr_yaurmtp5f6)
base_ref: 645fd1f
request: Apply Duolingo's spacing, motion, interactions and copy length 1:1 to ionie docs and mockups (patterns only, ionie brand kept)
---

# Duolingo pattern study applied to docs and mockups

## Request

Juraj asked to read Duolingo's screens and videos and apply spacing, motion, interactions and copy length 1:1 to ionie, in the docs and the mockup screens. Scope agreed in chat: patterns only; no Duolingo characters, art, sounds, colours or brand look. The Appllama MCP he named was installed at user scope but needs a paid Pro plan, so Juraj chose to measure Duolingo's public web app instead.

## Changes

- `docs/product/duolingo-pattern-study.md` (new): method and limits, measured spacing and sizes, motion timings, interaction patterns, copy-length rules, deliberate deviations.
- `docs/product/motion-and-interactions.md`: Duolingo-measured motion tokens (`PRESS_MS`, `LIP_PX`, `SELECT_FILL`, `SELECT_BORDER`, `CONFIRM_LOCK_MS`, `ERROR_HOLD_MS`, `ERROR_FADE_MS`, `PANEL_IN`, `PROGRESS_MS`, `STEP_MS`, `STEP_SHIFT_PX`, `SHEET_MS`, `BACKDROP_MS`); lip press replaces the `0.97` scale; new choreography for the `B2` feedback panel (`P5`) and question screens (`P6`); Reduced Motion covers the new motion.
- `design/ux/src/render-mockups.mjs`: 16 px padding, 50 px lip buttons (radius 16, 4 px lip, 15 px uppercase), footer divider, 62 px option rows (radius 12), radius-12 chips, radius-16 cards with 4 px bottom border, single 16 px progress pill with the text counter, 25/31 titles and 32/40 hero, compact 110 px bee + bubble header on question screens, bubbles at most seven words, shorter buttons and edge-screen copy. `A4` is now a single question. New `P5` and `P6`.
- `design/ux/mockups/*.png` and `index.html`: all 34 mockups re-rendered.
- `docs/README.md`, `docs/developer-guide.md` (rule 12, change log), `design/ux/README.md`, `agent-memory/MEMORY.md`.

## Decisions

- Measured the `duolingo.com` web app in headless Chromium at 390 × 844 (Playwright): 14 states across onboarding and a placement lesson; `getComputedStyle`, `getBoundingClientRect`, `document.getAnimations()` and the shipped CSS. The native app and videos were not measured frame by frame; values are web values (stated in the study).
- Kept deviations from 1:1: visible progress text and static setup indicator (19 Nov accessibility decision), iOS Liquid Glass chrome and back button, no streaks/hearts/XP/"in a row" (no gamification in the pilot), ionie colours and bee.
- Uppercase 15 px button labels adopted 1:1; reversible with one CSS rule if the brand review rejects it.
- The feedback panel applies to the reminder-opened full-screen check-in only; the Home quick sheet keeps the optimistic close and Undo toast.
- No ADR: no technology changed.

## Skills used

- `repo-sync`: already vendored.
- `doc-standards`: already vendored; docs lint.

## Validation

- `node design/ux/src/render-mockups.mjs` (34 HTML) and `sh design/ux/src/shoot-mockups.sh` (34 framed PNGs); visually checked contact sheets of A1, A2, A4, B2, B3, B5, C1, C5, E1, H1, P2, P4, P5, P6.
- `python3 skills/doc-standards/scripts/check_docs.py` on the changed docs (result in the commit report).
- No app code changed, so `corepack pnpm check` is not required for this change.

## Remaining work

- When the onboarding slice mounts `SetupProgress`, switch its ten boxes to the single 16 px pill (keep the text and the static behaviour).
- Implement the tokens in `apps/mobile/src/theme/motion.ts` (or `packages/ui-tokens`) and the `Button` lip press (`PRESS_MS`, `LIP_PX`); current `Button` sizes predate this study.
- Split the real `A4` route into three one-question screens when the three demographic items are final.
