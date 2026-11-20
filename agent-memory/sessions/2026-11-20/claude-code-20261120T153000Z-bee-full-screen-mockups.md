---
date: 2026-11-20T15:30:00Z
agent: claude-code (Opus 5.5)
base_ref: ad75ce6
request: Full-screen mockups with the Duolingo-style bee, peeking animations, skeleton states
---

# Request

Juraj: the mockups still looked empty. Use the whole screen, bring back the Duolingo-style bee from the branding phase, and let it peek into screens. Loading is never a spinner.

# Changes

- `design/ux/src/bee.mjs`: the bee from the branding sketch (`archive/bee-sketch`, Git history before 27a0aa2) as a reusable SVG with moods sleepy, calm, happy, talk, wink and a soft glow halo.
- `design/ux/src/render-mockups.mjs`: rewritten. Every screen has a sky band in its section colour where the bee talks in a speech bubble (stacked above the bee when the bee is large), content in the middle, CTA at the bottom, and a tab bar on daily screens. The bee peeks in on B4 and C2 and sits on the lock-screen notification (B1). New skeleton loading mockups `K1`–`K3`.
- `design/ux/src/shoot-mockups.sh` and `round-corners.py`: reproducible pipeline (headless Chrome at 3x, rounded corners, frames-cli via `uv run --with pillow`). `raw/` is git-ignored.
- `design/ux/mockups/*.png`: 26 regenerated mockups (23 screens + 3 skeletons).
- `research/brand-story.md`, `design/reels/bible.md`, `docs/product/requirements.md`, `design/ux/README.md`, `agent-memory/MEMORY.md`: the bee is now the mascot.

# Decisions

- The bee is the character inside the Energy Levels story (the electron on the orbit becomes the bee); palette and story are unchanged. Reels 1–3 keep the particle.

# Skills used

- `repo-sync` — already vendored. `duolingo-character-style` — already vendored; the existing bee already follows it.

# Validation

- Visual review of a contact sheet of all 26 screenshots across three passes (overflowing tab bar, empty middle, squeezed bubbles fixed). Transparent corners checked by pixel.

# Remaining work

- Mockups are design only; app screens adopt the layout as each route is built.
