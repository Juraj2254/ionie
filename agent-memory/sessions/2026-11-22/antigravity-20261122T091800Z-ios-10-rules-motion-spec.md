---
date: 2026-11-22T09:18:00Z
agent: antigravity (Gemini 4 Neon, thread thr_4wb9tm2kd9)
base_ref: 99d2d3a
request: Fetch all 10 iOS UX rules from the X thread, apply the ones that fit ionie to mockups with process screens, and package the motion/animation spec into docs for implementation agents
---

# 10 iOS UX rules: mockup process screens & motion specification

## Request

Juraj shared `https://x.com/jaimintf/status/2123786458721116225` (10 iOS UX rules from `appllama.io`) and asked to evaluate all 10 rules, apply only the ones that make sense for ionie to the mockups with process screens so he can see the flow, and package the animation rules into `docs/` for implementation agents.

## Changes

- `design/ux/src/render-mockups.mjs`:
  - Applied `font-variant-numeric: tabular-nums` (Rule 3/10) globally and `text-wrap: balance` (Rule 9/10) to headings and speech bubbles.
  - Added four interaction-process mockups (`P1`–`P4`) framed in iPhone 18 Pro with iOS 26/27 Liquid Glass chrome:
    - `P1-rule-7-one-tap-otp-autofill.png` (Rule 7/10 OTP autofill + Rule 3/10 tabular digits)
    - `P2-rule-5-swipe-to-dismiss-check-in-sheet.png` (Rule 5/10 swipeable check-in sheet + Rule 4/10 continuous squircle corners)
    - `P3-rule-6-shared-element-slot-expand.png` (Rule 6/10 shared-element Home card → Slot expansion)
    - `P4-rules-2-8-optimistic-save-undo-toast.png` (Rule 2/10 optimistic save + Rule 8/10 5 s Undo toast)
  - Added the **Interaction & motion process (iOS rules 1–9)** section to `design/ux/mockups/index.html`.
- `docs/product/motion-and-interactions.md`: new agent-ready specification containing the honest 10-rule evaluation (9 adopted, 2 selectively for clinical/research safety; 1 skipped: Blur placeholders because ionie has no photos), Reanimated 4 motion tokens (`.get()`/`.set()`, ADR 0010 compliant), screen-by-screen choreography, and Reduced Motion / Reduce Transparency / WCAG 2.2 AA rules.
- `docs/README.md`, `docs/developer-guide.md` (rule 12 + change log), `design/ux/README.md`, and `agent-memory/MEMORY.md`: linked and recorded the new motion specification.

## Decisions

- **9 adopted, 1 skipped:** adopted Skeletons (1), selective Optimistic UI (2), Tabular numbers (3), Squircle corners (`borderCurve: 'continuous'`, 4), Swipe-to-dismiss sheets with explicit `✕` close button (5), Shared-element card expansion (6), One-tap OTP autofill (7), selective Undo toast (8), and Balanced line breaks (9). Skipped Blur placeholders (10) because ionie uses only instant local vector SVGs.
- **Clinical/research safety guardrails:** Optimistic UI is never used on auth (`A2`) or append-only consent/WHO-5 (`A3`, `A5`, `C3`); Undo toast is never used on pilot withdrawal or data deletion.

## Skills used

- `repo-sync` — already vendored (`skills/repo-sync`).
- `doc-standards` — already vendored (`skills/doc-standards`).

## Validation

- Downloaded all 10 rule videos via public `api.fxtwitter.com` metadata to scratch storage and inspected all 10 directly.
- Rendered and framed `P1`–`P4` via headless Chrome @3x + `round-corners.py` + `frames-cli`; visually inspected all four PNGs.
- Linted `docs/product/motion-and-interactions.md` and `design/ux/README.md` with `skills/doc-standards/scripts/check_docs.py`.

## Remaining work

- When implementing routes in `apps/mobile`, create `apps/mobile/src/theme/motion.ts` (or export from `packages/ui-tokens`) from `docs/product/motion-and-interactions.md` and wire Reanimated 4 transitions with `useReducedMotion()` fallbacks.
