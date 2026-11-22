# ionie: screens and user flow

All ionie pilot screens and user flows on a local Excalidraw board, built with the same architecture as `Healthcare-Hackaton/prototip/v0-ekrani`. Each screen stays low-fi and concise: every button shows where it leads, how to go back, what happens automatically (reminders, e-mail fallback, day transitions), and what happens on failure or an edge case.

## Open or run locally

```sh
cd design/ux
npm run dev      # http://127.0.0.1:5180
npm run check    # validate the flow and rebuild docs/product/screen-map.md
npm run board    # check + build standalone board.html
```

The board is drawn from [`src/spec.js`](src/spec.js). Manual edits in the browser persist in `localStorage` until `src/spec.js` changes. Use **Menu → Reset from spec** to restore the specification. [`screen-map.excalidraw`](screen-map.excalidraw) opens on [excalidraw.com](https://excalidraw.com).

## Realistic iPhone mockups

[`mockups/`](mockups/) holds framed iPhone 18 Pro mockups for all phone screens (`A1`–`E7`), Home concepts (`H1`–`H2`), interaction process states (`P1`–`P6`), and skeletons (`K1`–`K3`). The E8 boundary and F lane are process cards, not screens. Open [`mockups/index.html`](mockups/index.html) to browse the full set. Motion and interaction rules live in [`docs/product/motion-and-interactions.md`](../../docs/product/motion-and-interactions.md); spacing, sizes and copy length follow [`docs/product/duolingo-pattern-study.md`](../../docs/product/duolingo-pattern-study.md). Regenerate:

```sh
cd design/ux
node src/render-mockups.mjs        # writes mockups/src/*.html (git-ignored) and mockups/index.html from src/spec.js
sh src/shoot-mockups.sh             # headless Chrome 402x874 @3x -> raw/ (git-ignored), rounds corners, frames-cli bezel -> mockups/*.png
```

[`render-mockups.mjs`](src/render-mockups.mjs) maps each screen to the product-first direction (Juraj, 20 Nov 2026). System chrome follows Apple iOS 26/27 Liquid Glass: SF-style status bar icons, floating capsule tab bar, circular glass back buttons, and a Liquid Glass Lock Screen on `B1`. Every screen uses the full display. A coloured sky band holds the **ionie bee** ([`bee.mjs`](src/bee.mjs)) talking in a speech bubble, with content in the middle and the main action at the bottom. On some screens the bee peeks in from an edge. `K1`–`K3` are the skeleton loading states (never a spinner): a low-fi, pulsing outline of the next screen with a small buzzing bee. Copy stays short. The weekly summary keeps the FR8 honeycomb. One brand accent carries each section. Xenon is onboarding, sodium is energy, barium is the task and slot, potassium is profile and summary, and strontium appears on errors only. Research items stay Croatian-verbatim placeholders, visually secondary. [frames-cli](https://github.com/viticci/frames-cli) downloads its Apple Frames asset pack separately on first use.

## How to read the board

| Marker | Meaning |
|---|---|
| Red border, **CORE** and red number `1..12` | Core participant journey, numbered in order |
| Blue badge **v1** | Supporting pilot screen |
| Orange border, **EDGE** | Edge case, failure recovery or offline Jev boundary |
| Solid black arrow | Button or tap moves forward |
| Dashed grey arrow | Back or recovery path |
| Dotted blue arrow | Automatic trigger (time window, push notification, e-mail link) |
| Dashed orange arrow | Edge case or failure branch |
| Solid red arrow | Main core user flow |
| Pill `→ E1 · …` | Jump to a distant screen without crossing the board |

## Lanes and screens

| Lane | Screens |
|---|---|
| A · Day 1 Onboarding | A1 E-mail. A2 One-time code. A3 18+ & Consent. A4 About you. A5 WHO-5 T0. A6 Notifications. |
| B · Daily Loop | B1 Reminder. B2 Check-in. B3 Adherence. B4 Today's task. B5 Recommended slot. |
| C · Weekly & Pilot End | C1 Energy profile. C2 Weekly summary. C3 WHO-5 T1. C4 Final feedback. C5 Resume / Post-pilot. |
| E · Edge Cases & Failures | E1 Expired code. E2 Offline save. E3 Outside window. E4 Tie or `< 2` values. E5 Closed mid-WHO-5. E6 Push off. E7 API key / FortiGate. E8 Jev boundary. |
| F · System One (Jev) · offline | F1 P0 Copy review. F2 P0 Issue triage. F3 P1 Support routing. F4 Bounds & adoption gate. Proposed only (ADR 0011), outside the pilot runtime. |
