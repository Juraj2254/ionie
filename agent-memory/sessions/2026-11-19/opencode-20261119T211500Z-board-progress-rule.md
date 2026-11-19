---
date: 2026-11-19T21:15:00Z
agent: opencode (GLM), bb thread thr_d2dtx3ny9m
base_ref: 97eb538
request: Reflect the implemented onboarding-progress rule on the screen-map board
---

# Board rule for the implemented progress

## Request

Juraj asked whether the solved accessibility progress also appears on the board. The cards already show the progress pattern ("Setup · X of 10", "2 answers left"); this change makes the rule explicit.

## Changes

- `design/ux/src/spec.js` — one new global rule: progress is truthful and accessible, text plus programmatic value, no animation, no endowed unit, implemented in `packages/decisions/progress.ts`.
- `design/ux/screen-map.excalidraw`, `design/ux/screen-map.png` — re-exported with the new rule.

## Decisions

None beyond the rule text. Cards A1–A5 already carried the progress texts.

## Skills used

- `repo-sync` — already vendored.
- `ionie-screen-map` — already vendored.

## Validation

- `node src/check-spec.mjs`: 28 screens, 49 links, 0 flow errors.
- Export verified by element count (625).

## Remaining work

None for this change.
