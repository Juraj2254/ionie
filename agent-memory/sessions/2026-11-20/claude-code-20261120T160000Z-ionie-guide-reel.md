---
date: 2026-11-20T16:00:00Z
agent: claude-code (Opus 5.5)
base_ref: e5ab687
request: Animated reel in which the ionie bee talks and guides users through the screens
---

# Request

Juraj asked for an animation made with the reel-director kit ("reel bot factory"): ionie talks and guides users through the app's screens, with small animations of the bee peeking into screens.

# Changes

- `design/reels/ionie_common.py`: `bee()`, the Duolingo-style bee in the kit's drawing API (moods, wing flutter, blinking, mouth synced to the voiceover words, glow).
- `design/reels/4-ionie-guide/`: `brief.md`, `reel.json` (10-line script, Kokoro voice `bright-woman` at 0.84, hopeful music, twist at 21.0 s), `scenes.py` (10 shots that use the committed mockups in `design/ux/mockups/`; check-in and slot enter through skeletons K1 and K2), `audio/sound.json`.
- `design/reels/bible.md`: cast is the bee (earlier commit e5ab687); reels 1–3 keep the particle.

# Decisions

- The phones in the reel are the real mockup PNGs, so the reel and the screen designs cannot drift apart. Regenerate the mockups first, then the reel.

# Skills used

- `reel-director` — vendored to `.agents/skills/reel-director/` from the local kit (no Git upstream; provenance unverified in `skills/lock.json`). Run `sh .agents/skills/reel-director/install.sh` once per computer.

# Validation

- `reel lint`: ok. `reel render`: checks PASS, 0 warnings (loudness, voice heard back with 5% word error, caption sync 0 ms, safe zones, subject size). Own critic check 16/20 (`out/critic.json`, not committed): no second model was used.

# Remaining work

- 1080p master after Juraj's OK: `reel render design/reels/4-ionie-guide --final && reel pack design/reels/4-ionie-guide`.
- Critic fixes: vary the centred phone shots, more contrast in the skeletons, one close-up on the check-in dots.
- Verify the reel-director upstream and pin its revision in `skills/lock.json`.
