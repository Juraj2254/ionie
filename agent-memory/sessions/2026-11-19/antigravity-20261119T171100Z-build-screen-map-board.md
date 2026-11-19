---
date: 2026-11-19T17:11:00Z
agent: Gemini 4 Argon (Antigravity), bb thread thr_gc7ge7jzyp
base_ref: 025beaa6a01122371783c1792488e254fd4e49cc
request: Continue from thr_77s3pgs5qt — start a local server for the screen-map board and create the complete ionie board
---

# Build ionie screen-map board and start local board server

## Request

Continuing from `@thread:thr_77s3pgs5qt`, Juraj asked to start a local board server and create the complete ionie screen and user-flow board (`design/ux/screen-map.pen`, `design/ux/screen-map.png`, interactive local board viewer `design/ux/board.html`, and `docs/product/screen-map.md`).

## Changes

- Installed `@pen.dev/cli` (`0.3.16`) globally (`pen`). Since `pen` CLI cloud authentication (`pen login`) is not configured on this machine, generated the `.pen` v2.22 schema file deterministically from `pen-schema.md` and rendered the visual board frames directly via `sharp` plus the Markdown/Mermaid reference under `docs/product/screen-map.md`.
- Created `design/ux/screen-map.pen`: valid Pencil v2.22 JSON document with all six required frames (`Cover`, `Flow`, `UXStates`, `EdgeCases`, `Annotations`, `Archive`). It contains 24 lo-fi phone wireframes (`390 × 844`) for `S01`–`S20`, state cards, 14 edge cases and four sticky layers.
- Created `design/ux/screen-map.png`: high-resolution composite PNG export verified frame by frame for zero overlap, zero clipping and lo-fi wireframe compliance.
- Created `design/ux/board.html`: self-contained interactive pan-and-zoom local board viewer serving all six frames (`http://127.0.0.1:4173/board.html`).
- Created `docs/product/screen-map.md`: Mermaid flow diagrams, `S01`–`S20` to `FR1`–`FR12` traceability table, state and `break-ui` worst-case checklist, 14 pilot edge cases (`EC01`–`EC14`), and paired `failure`/`recovery`, `jev-candidate` (ADR 0011) and `open` tables.
- Updated `docs/README.md` with entries for `docs/product/screen-map.md` and `design/ux/`.
- Updated `agent-memory/MEMORY.md` to record the completed board artifacts and remaining open product decisions (`O01`–`O07`).

## Decisions

- Scope covers both the 17-day pilot web export (`app.ionie.io`) and the seven-day accessibility-first iOS submission sprint (`docs/product/accessibility-first-sprint.md`).
- Unresolved product decisions (`O01`–`O07`) carry yellow `open` stickies instead of guesses. These cover Karolinska frequency on Days 4–14, three demographic items, final Croatian texts before 22 Nov 20:00, rate limits, skipped-task copy, S20 post-pilot state and Brevo SMTP scope.
- Every research item (`S03`, `S04`, `S05a–S05e`, `S06`, `S08`, `S09`, `S12`, `S16`, `S17`, `S18`) carries the verbatim note `"Croatian, verbatim, Juraj supplies the text"`; no draft Croatian copy appears on the board.
- All `jev-candidate` stickies (`J01`–`J06`) stay strictly within ADR 0011 bounds (offline P0 English copy review, P0 redacted UX issue triage, P1 post-pilot support routing) and never touch slot recommendations (ADR 0008) or Croatian research text.

## Skills used

- `repo-sync` — already vendored; start procedure, active claim, session record, memory update and atomic commit/push.
- `ionie-screen-map` — already vendored; screen inventory `S01`–`S20`, state and edge-case matrix, annotation layers and verification gate.
- `doc-standards` — already vendored; controlled prose and `check_docs.py` lint gate on `docs/product/screen-map.md` and `docs/README.md`.

## Validation

- Frame-by-frame visual screenshot inspection (`Cover`, `Flow`, `UXStates`, `EdgeCases`, `Annotations`, `Archive` and composite `design/ux/screen-map.png`): fixed text wrapping and badge widths so zero text clips or overlaps.
- `python3 -m json.tool design/ux/screen-map.pen > /dev/null`: passed.
- `python3 skills/doc-standards/scripts/check_docs.py docs/product/screen-map.md`: 0 errors.
- `python3 skills/doc-standards/scripts/check_docs.py docs/README.md`: 0 errors, 0 warnings.
- `python3 skills/doc-standards/scripts/check_docs.py agent-memory/MEMORY.md`: 0 errors.
- `corepack pnpm check`: 9/9 tasks passed.

## Remaining work

- Juraj decisions `O01`–`O07` (Karolinska frequency on Days 4–14, exact three demographic items, final Croatian instrument texts/versions before 22 Nov 20:00, rate-limit thresholds, skipped-task recommendation copy, S20 post-pilot screen, Brevo SMTP scope).
- Optional `pen login` if Juraj later wants cloud-agent edits via `@pen.dev/cli`.
