---
date: 2026-11-19T17:31:00Z
agent: Gemini 4 Argon (Antigravity), bb thread thr_gc7ge7jzyp
base_ref: 00fc466ba603037b4b25ca30f4c2f34f9200b7e9
request: Rebuild the ionie screen and user-flow map in the hackathon v0-ekrani Excalidraw style with minimal screen cards and a crystal-clear user flow
---

# Rebuild ionie screen-map board in hackathon Excalidraw style

## Request

Juraj asked to switch the screen map to the hackathon Excalidraw architecture (`Healthcare-Hackaton/prototip/v0-ekrani`), keep screen cards minimal without crowding content, run the local Excalidraw server, and provide a short, crystal-clear description of the user flow.

## Changes

- Replaced the dense custom board in `design/ux/` with the hackathon `@excalidraw/excalidraw` + Vite specification architecture (`design/ux/src/spec.js`, `src/board.js`, `src/main.jsx`, `src/check-spec.mjs`, `src/inline-html.mjs`, `package.json`, `vite.config.js`, `vite.single.config.js`, `README.md`).
- Defined 24 concise low-fi screens (`250 px` wide, 3–5 items each) across four lanes (`A` Onboarding, `B` Daily Loop, `C` Weekly & Pilot End, `E` Edge Cases). The board includes 12 numbered core flow steps and 42 validated links.
- Exported `design/ux/screen-map.excalidraw` (538 Excalidraw elements) and `design/ux/screen-map.png` from the live Excalidraw server on `http://127.0.0.1:5180`.
- Regenerated `docs/product/screen-map.md` from `node design/ux/src/check-spec.mjs`.
- Updated `.agents/skills/ionie-screen-map/SKILL.md`, `docs/README.md` and `agent-memory/MEMORY.md` to reflect the hackathon Excalidraw workflow.

## Decisions

- Excalidraw (`@excalidraw/excalidraw` driven from `design/ux/src/spec.js`) is the canonical board tool for ionie, matching the proven `Healthcare-Hackaton/prototip/v0-ekrani` setup.
- Every research item carries `Croatian, verbatim — Juraj`; no draft Croatian copy appears on the board.
- Edge cases (`E1`–`E8`) cover auth code expiry, offline/5xx saves, out-of-window entries, tie or `< 2` values fallback, and closing mid-WHO-5. They also cover iPhone measurement-day e-mail links, API-key/FortiGate blocks and offline System One (`Jev`, ADR 0011) bounds.

## Skills used

- `repo-sync` — already vendored; start, claim, session record, memory update and atomic commit/push.
- `ionie-screen-map` — updated in place to target the hackathon Excalidraw workflow.
- `doc-standards` — already vendored; prose lint gate on updated Markdown files.

## Validation

- `cd design/ux && node src/check-spec.mjs`: 24 screens, 42 links, 12 core steps, 0 flow errors.
- Visual inspection of `design/ux/screen-map.png` and close-up lane screenshot from headless Chromium against `http://127.0.0.1:5180`.
- `python3 skills/doc-standards/scripts/check_docs.py`: 0 errors across `docs/product/screen-map.md`, `design/ux/README.md`, `.agents/skills/ionie-screen-map/SKILL.md`, `docs/README.md`, `agent-memory/MEMORY.md` and this session record.
- `corepack pnpm check`: 9/9 tasks passed.

## Remaining work

- Open product items (`O01`–`O07`): Karolinska frequency on Days 4–14, three demographic items, final Croatian texts before 22 Nov 20:00, rate limits, skipped-task copy, Day 18+ post-pilot screen and Brevo SMTP scope.
