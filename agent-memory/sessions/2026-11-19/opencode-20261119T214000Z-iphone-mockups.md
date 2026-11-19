---
date: 2026-11-19T21:40:00Z
agent: opencode (GLM), bb thread thr_d2dtx3ny9m
base_ref: f3beec5
request: Realistic iPhone mockups of the mapped screens in the official iPhone 18 Pro bezel
---

# Realistic iPhone screen mockups

## Request

Juraj asked for more realistic iPhone screen mockups, plus confirmation that the solved progress also shows on the board (the board rule landed in commit `f3beec5`).

## Changes

- `design/ux/src/render-mockups.mjs` — new generator: reads `src/spec.js` and writes one self-contained HTML mockup per phone screen (402 x 874 CSS px = 1206 x 2622 at 3x). Item kinds map to ionie brand styles: Baloo 2 headings, Nunito text, sodium primary buttons, dashed research boxes, a lock-screen variant for `B1`, and the truthful ten-unit setup strip on the A lane.
- `design/ux/mockups/*.png` — 23 mockups (A1–A6, B1–B5, C1–C5, E1–E7) in the official iPhone 18 Pro bezel via frames-cli, full resolution (1318 x 2717), ~12 MB total. `E8` and `F1`–`F4` are process cards, not screens, so they have no mockup.
- `design/ux/.gitignore` — `mockups/src` (intermediate HTML) is ignored.
- `design/ux/README.md` — new "Realistic iPhone mockups" section with the regeneration pipeline.

## Decisions

- Mockups render from the same `spec.js` as the board, so the board, `screen-map.md` and the mockups cannot drift apart.
- frames-cli (MacStories, MIT) provides the photoreal bezel; its Apple Frames asset pack (~55 MB) stays outside the repository. The pipeline is documented in the README instead of vendoring the Python CLI as a skill.

## Skills used

- `repo-sync` — already vendored; claim, session record, commit and push.
- `ionie-screen-map` — already vendored; board rules and spec structure.

## Validation

- `node src/render-mockups.mjs`: 23 HTML files.
- All 23 screenshots at 1206 x 2622; frames-cli framed each as "iPhone 18 Pro Portrait".
- Framed outputs verified as PNG 1318 x 2717 RGBA.
- `python3 skills/doc-standards/scripts/check_docs.py design/ux/README.md`: 0 errors.

## Remaining work

- Visual review by Juraj: the agent session cannot view images, so the rendered look needs a human pass.
- Mockups are presentation artifacts; they do not replace the manual VoiceOver and 200%-text release gates.
