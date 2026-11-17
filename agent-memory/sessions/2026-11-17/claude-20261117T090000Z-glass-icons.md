---
date: 2026-11-17T09:00:00Z
agent: claude-code (claude-opus-5-5)
base_ref: cd5b32e
request: Glossy icons and widgets for ionie like Juraj's reference images and video
---

# Request

Juraj shared three sheets of glossy iOS-style app icons and a short video of an icon whose creature breathes and glances, and asked for something like that for ionie.

# Changes

- `design/app-icons/glass/`: generator (`glass.mjs`, `icons.mjs`, `build.mjs`, `render.mjs`), six icon concepts as 1024 SVG and PNG in `ios/`, `preview.html`/`preview.png` (icons, small sizes, home screen, Lock Screen, widgets), idle loops `motion/{lilac,ember,orbit}-idle.mp4`, `README.md` with limits.
- `docs/README.md`: row for the new folder.
- `agent-memory/MEMORY.md`: one line on the exploration and its limits.

# Decisions

- Built as an exploration beside the flat V4 set; nothing in `apps/mobile` changed. The choice of style is Juraj's.
- The electron on the dark Lilac particle moved from top-right to a tilted orbit, because a dark sphere with a spark at the top read as a cartoon bomb.
- Only brand emission colours and the 1–7 glow scale are used; no new colours.

# Skills used

- None.

# Validation

- `node design/app-icons/glass/build.mjs` and `render.mjs` ran; preview and loop contact sheets checked by eye.
- `corepack pnpm check` not run: no code in `apps/` or `packages/` changed.

# Remaining work

- Juraj picks a direction (or none). If glass wins: brand-rule update in `tokens.css`/brand story, layered Icon Composer export, Android adaptive layers, and an ADR for a widget library before store builds.
