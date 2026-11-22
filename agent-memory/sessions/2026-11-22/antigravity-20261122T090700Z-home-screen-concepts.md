---
date: 2026-11-22T09:07:00Z
agent: antigravity (Gemini 4 Neon, thread thr_4wb9tm2kd9)
base_ref: 6418a4c
request: Design intuitive, fun Home (Today) screen mockups inspired by mobile home screen references while waiting for the remaining 9 motion-rule clips
---

# Home (Today) screen concepts (H1 & H2)

## Request

While preparing the remaining 9 motion-rule clips (the first batch contained 10 identical copies of rule 1/10), Juraj shared a 3-panel mobile home screen reference video (`Seyi_777____-_Some_mobile_home_screens_from_different_apps_kMpUTo.mp4`) and asked to make ionie's Home screen intuitive and fun.

## Changes

- `design/ux/src/render-mockups.mjs`:
  - Added `H1-home-habitat-arc.png` (**Home · Habitat & Arc**): sunlit bee habitat at the top (window, sunbeam, honeycomb shelf, plant, clock, bee with speech bubble, truthful `Day 6 of 17` and `12 check-ins` pills), `Today · Mon 23 Nov` row with `AM 6` / `PM ···` status pills, segmented semi-circular **Today's energy** arc (`08:00`–`20:00`) centering the recommended `09:00 – 12:00` slot plus Mind/Body/Next summary, 2-up tactile action tiles (`Today's focus` and `Check in`), primary CTA, and iOS 26/27 Liquid Glass tab bar.
  - Added `H2-home-daily-path.png` (**Home · Daily Path**): `Today` header with 7-day glow strip (`M`–`S`), winding daily path connecting the three daily milestones (`10:00 Check-in ✓` → `09:00–12:00 Finish Q4 report ★` with the bee companion → `16:00 Afternoon buzz`), primary CTA, and iOS 26/27 Liquid Glass tab bar.
  - Added a top **Home concepts (Today)** section to `design/ux/mockups/index.html`.
- `design/ux/mockups/H1-home-habitat-arc.png`, `design/ux/mockups/H2-home-daily-path.png`, `design/ux/mockups/index.html`: rendered and framed in the iPhone 18 Pro bezel.
- `design/ux/README.md`: documented `H1` and `H2` in the mockups section.

## Decisions

- Kept all status indicators 100% truthful (`Day 6 of 17`, `12 check-ins`, `AM 6`, `5.4 avg`) and excluded fake gamification (coins, streaks, hearts) from the references to honour ionie's no-manipulation rule.
- Provided two complementary Home concepts (`H1` habitat + arc gauge vs `H2` 7-day strip + daily journey path) so Juraj can pick one or blend elements before applying the 10 motion rules.

## Skills used

- `repo-sync` — already vendored (`skills/repo-sync`).
- `doc-standards` — already vendored (`skills/doc-standards`).

## Validation

- Rendered and framed `H1` and `H2` via headless Chrome @3x + `round-corners.py` + `frames-cli`.
- Visual inspection across two passes fixed the inner arc text clearance in `H1` and exact trail-to-node alignment in `H2`.
- `python3 skills/doc-standards/scripts/check_docs.py design/ux/README.md`: verified 0 errors.

## Remaining work

- Wait for Juraj's feedback on `H1` vs `H2` and the remaining 9 motion-rule clips (`2/10`–`10/10`), then apply the selected motion rules to mockups and package the full animation spec into `docs/`.
