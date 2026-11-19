---
date: 2026-11-19T20:45:00Z
agent: opencode (GLM), bb thread thr_d2dtx3ny9m
base_ref: 42d5a68b39a2f0e5f8adca0419c8fe74c30fe74a
request: Solve the accessibility problem from Juraj's supplied progress video: goal-gradient progress without its manipulation
---

# Truthful onboarding progress from the video prompt

## Request

Juraj asked to focus on solving the accessibility problem from the 75-second progress video (19 Nov 2026). The video recommends goal-gradient progress. The ionie decision in `docs/product/onboarding-research-flow.md` §3 adopts it without its manipulation: progress counts only real completed actions and stays accessible. This change implements that decision in code.

## Changes

- `packages/decisions/src/progress.ts` — new pure model: `ONBOARDING_TOTAL_UNITS` (10), `DEMOGRAPHIC_UNITS` (3), `WHO5_UNITS` (5), `setupProgress(input)` returning `done`, `remaining`, visible `text` ("Setup: 2 of 10 complete", "2 answers left" near the end, "Setup complete") and the accessibility `label`. Out-of-range or fractional counts throw `RangeError`; nothing is clamped.
- `packages/decisions/src/progress.test.ts` — 8 tests: truthful empty start, non-empty at the first demographic question from real e-mail and consent only, no reset between sections, near-end text, completion, programmatic label, range rejection.
- `packages/decisions/src/index.ts` — exports the progress module.
- `apps/mobile/src/components/SetupProgress.tsx` — accessible indicator: `accessibilityRole="progressbar"` with `accessibilityValue {min, max, now}` and a full-sentence label; decorative unit boxes hidden via `accessibilityElementsHidden` + `importantForAccessibility="no-hide-descendants"`; filled and empty boxes differ by fill and border, never colour alone; static, no animation, nothing to reduce under Reduced Motion.
- `docs/developer-guide.md` — §3 components and §4 package contents updated, change-log row added. No route mounts the component yet; the onboarding slice (sprint day 2) wires it.

## Decisions

- The near-end text starts at three units left; "2 answers left" then matches the screen-map A5 card.
- No endowed unit exists anywhere: the non-empty start comes only from a verified e-mail and granted consent, both real actions.
- The component is not mounted on a route in this change. Shipping unwired onboarding screens to the pilot app would violate "a screen is not done when it only renders".

## Skills used

- `repo-sync` — already vendored; claim, atomic change, session record, commit and push.
- `doc-standards` — already vendored; prose lint gate on the developer guide.

## Validation

- `corepack pnpm --filter @ionie/decisions test`: 32 tests passed (3 files).
- `corepack pnpm --filter @ionie/decisions typecheck`, `--filter @ionie/mobile typecheck`, `--filter @ionie/mobile lint` (`expo lint --max-warnings 0`): all pass.
- `corepack pnpm check`: 9/9 tasks passed.
- `python3 skills/doc-standards/scripts/check_docs.py docs/developer-guide.md`: 0 errors, 35 warnings (pre-existing legacy prose).

## Remaining work

- Mount `SetupProgress` on the onboarding screens when that slice is built (sprint day 2 in `docs/product/accessibility-first-sprint.md`).
- Manual VoiceOver and 200%-text verification still gate the release; this component alone does not establish WCAG conformance.
