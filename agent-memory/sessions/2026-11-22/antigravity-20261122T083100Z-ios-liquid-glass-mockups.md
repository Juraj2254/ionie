---
date: 2026-11-22T08:31:00Z
agent: antigravity (Gemini 4 Neon, thread thr_4wb9tm2kd9)
base_ref: 2cc9037
request: Share the ionie mockups and update them with the latest Apple iOS (iOS 26/27 Liquid Glass) screen chrome
---

# iOS 26/27 Liquid Glass mockups and gallery

## Request

Juraj continued from `thr_7x9ar7fvgv` and asked for the mockups link, updated to adopt the screen chrome from the newest version of Apple iOS (iOS 26/27 Liquid Glass).

## Changes

- `design/ux/src/render-mockups.mjs`:
  - Removed the duplicate HTML `.island` pill that overlapped the iPhone 18 Pro bezel Dynamic Island from `frames-cli`.
  - Replaced Unicode status bar glyphs (`▮▮▮ ⌁ ▰`) with crisp SF-style SVG icons (4-bar cellular, Wi-Fi arcs, rounded battery) and SF Pro status typography.
  - Upgraded the daily-screen tab bar to an iOS 26/27 floating **Liquid Glass** capsule with specular rim highlights, tinted active glass pill, and vector icons (Today sun, Week honeycomb, Profile person).
  - Upgraded the back button to an iOS 26/27 floating circular Liquid Glass button with an SF-style chevron SVG.
  - Upgraded the `B1` Lock Screen to iOS 26/27 Liquid Glass: date above the refractive glass clock, Liquid Glass notification banner with crisp rim highlight, and circular Liquid Glass flashlight and camera quick-action buttons.
  - Added generation of `design/ux/mockups/index.html` as a clean grouped gallery for browsing all 26 framed mockups.
- `design/ux/mockups/*.png` and `design/ux/mockups/index.html`: regenerated all 26 iPhone 18 Pro framed mockups (`A1`–`E7`, `K1`–`K3`) plus the gallery index.
- `design/ux/README.md`: documented the iOS 26/27 Liquid Glass chrome and `mockups/index.html`.

## Decisions

- Keep the iPhone 18 Pro bezel (`frames-cli` Apple Frames 4 assets) and let the bezel supply the hardware Dynamic Island instead of drawing a second pill in HTML.
- Keep Liquid Glass strictly on system navigation/chrome layers (floating tab bar, floating back button, Lock Screen clock/notification/quick actions), leaving content cards solid and high-contrast per Apple HIG and ionie's accessibility gate.

## Skills used

- `repo-sync` — already vendored (`skills/repo-sync`).
- `doc-standards` — already vendored (`skills/doc-standards`), used to verify `design/ux/README.md`.

## Validation

- `node design/ux/src/render-mockups.mjs && sh design/ux/src/shoot-mockups.sh`: 26 HTML files + `index.html`, 26 screenshots, 26 framed iPhone 18 Pro PNGs.
- Visual review of `B1-reminder.png`, `B2-check-in.png`, `B5-recommended-slot.png`, and `C2-weekly-summary.png`: clean Dynamic Island, crisp status icons, floating Liquid Glass tab bar, circular glass back button, and Liquid Glass Lock Screen.
- `python3 skills/doc-standards/scripts/check_docs.py design/ux/README.md`: checked for 0 errors.
- Local gallery served on port 5181 and exposed via `bb connect expose 5181` (`https://jurajvesligaj--5181.getbb.app`).

## Remaining work

- App implementation screens (`apps/mobile`) should adopt the floating Liquid Glass tab bar and navigation styling on iOS when routes are built, with Reduce Transparency fallbacks per Apple HIG.
