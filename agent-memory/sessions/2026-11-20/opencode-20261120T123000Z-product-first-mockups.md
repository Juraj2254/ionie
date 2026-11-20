---
date: 2026-11-20T12:30:00Z
agent: opencode (GLM), bb thread thr_d2dtx3ny9m
base_ref: 2a20745
request: Redesign the mockups as a product, not a questionnaire: less research framing, varied brand colours, the mascot, more fun
---

# Product-first mockup redesign

## Request

Juraj reviewed the first mockup set and asked for less complexity and less research framing for the user. He also wanted brand colours beyond sodium yellow, the mascot ("pčelica" — the ionie mascot, a round charged particle), and a bigger sense of fun. The screens read like a classic questionnaire, not an app.

## Changes

- `design/ux/src/render-mockups.mjs` — full redesign. Every screen is now a bespoke product moment: short friendly copy, one brand accent per section, and the FR8 honeycomb grid as the weekly-summary visual. The mascot is drawn as inline SVG from the `design/reels/ionie_common.py` geometry: round sodium body, tilted orbit with electron, pill eyes, smile, energy halo.
- `design/ux/mockups/*.png` — all 23 framed mockups regenerated in the official iPhone 18 Pro bezel.
- `design/ux/README.md` — mockups section describes the product-first direction.
- `agent-memory/MEMORY.md` — durable UX-direction decision recorded.

## Decisions

- Accent per section: xenon (blue) onboarding, sodium (yellow) energy check-in, barium (green) task and slot, potassium (purple) profile, weekly summary and pilot end, strontium (red) errors only. White text sits only on xenon, potassium and the barium lip; carbon text on sodium, per the contrast notes in `ui-tokens`.
- Research framing shrinks, never disappears: consent, WHO-5, Karolinska and acceptance stay, each in a soft research box with a CROATIAN · VERBATIM chip. No instrument text is invented.
- The mascot appears at A1 (welcome), B2 (energy), B5 (slot success), C5 (pilot finished), on the B1 lock-screen notification icon, and small and dim on error screens. Low halo means low energy; it never signals judgement or red for low energy, per the reels bible.

## Skills used

- `repo-sync` — already vendored; claim, session record, commit and push.
- `ionie-screen-map` — already vendored; board and spec structure.

## Validation

- `node src/render-mockups.mjs`: 23 HTML files.
- All 23 screenshots at 1206 x 2622; frames-cli framed each as "iPhone 18 Pro Portrait"; outputs verified as PNG 1318 x 2717 RGBA.
- `python3 skills/doc-standards/scripts/check_docs.py design/ux/README.md`: 0 errors.
- `corepack pnpm check`: 9/9 tasks (design-only change; tasks cached).

## Remaining work

- Visual review by Juraj: the session cannot view images; the mascot rendering and colour balance need a human pass.
- When the real onboarding screens are built, they should follow this direction and mount the truthful `SetupProgress` component.
