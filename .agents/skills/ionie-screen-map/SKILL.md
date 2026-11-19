---
name: ionie-screen-map
description: Build and maintain the complete ionie screen and user-flow map as a Pencil (pen.dev) board. Cover every screen, every flow, every non-default state and every edge case. Add system-failure scenarios with recovery paths and bounded System One (Jev) assist candidates. Use when asked to map ionie screens, user flows, wireframes, UX states or edge cases. Also use it to draw or update the screen board, or to check that a flow covers all its states.
---

# ionie screen map

Turn the product documents into one board. The board shows every screen, every flow between screens, every state a screen can be in, and what the person sees when the system fails. Later design and implementation work starts from this board.

Output: `design/ux/screen-map.pen` (committed Pencil file) and `design/ux/screen-map.png` (export). Update both in the same change.

## Before you draw

1. Read `docs/product/requirements.md`, `docs/product/pilot-study.md` and `docs/product/onboarding-research-flow.md`. This skill never replaces them.
2. Read the references of this skill: [screen-inventory.md](references/screen-inventory.md), [state-and-edge-matrix.md](references/state-and-edge-matrix.md), [annotation-layers.md](references/annotation-layers.md).
3. Ask Juraj before drawing, not after:
   - Scope: pilot web export, native sprint, or both.
   - Open product items that change screens, for example the Karolinska frequency decision.
   - Which lanes he wants first when time is short.
4. Do not invent screens or states. Every frame must trace back to FR1–FR12, the pilot protocol, `onboarding-research-flow.md`, or an answer Juraj gave in this session. Mark every unresolved item with an `open` sticky instead of guessing.
5. Write Juraj's answers into the session record. Another agent reads the repository, not the chat.

## Build the board

Follow [pencil-workflow.md](references/pencil-workflow.md) for tool commands. Build one frame per pass, verify by screenshot, fix, then continue. Canvas layout:

| Frame | Content |
|---|---|
| `Cover` | Title, date, base commit, legend for all sticky layers |
| `Flow` | Phone frames (390 × 844) in lanes, arrows for navigation. Lanes: onboarding, daily loop, weekly summary, pilot end |
| `UXStates` | For each screen: the non-default states from the state matrix |
| `EdgeCases` | Pilot edge cases and worst-case data from the matrix |
| `Annotations` | Stickies: `failure`, `recovery`, `jev-candidate`, `open` |
| `Archive` | Superseded sections. Move content here, never delete it |

Lo-fi style: grey boxes and text only. Use brand colours only on the legend and the stickies. Never write draft Croatian instrument text on the board. Every research item carries the note "Croatian, verbatim, Juraj supplies the text".

## Verification gate

Check every item before hand-over. Fix failures first.

- Every FR1–FR12 requirement appears on at least one screen.
- Every screen from [screen-inventory.md](references/screen-inventory.md) is on the board, or an `open` sticky says why it is missing.
- No screen shows only its happy path. Each screen has the states the matrix assigns to it.
- Every `failure` sticky has a `recovery` path drawn.
- Every `jev-candidate` sticky stays inside the ADR 0011 bounds. It names the job (copy review, issue triage, support routing). It never touches the recommendation engine or research text (ADR 0008).
- The PNG export matches the board and opens.

If Pencil is unavailable (no login, no desktop app), write the map as Mermaid diagrams plus a state checklist under `docs/product/` and say so in the session record. A text map beats no map; the board can follow later.
