---
date: 2026-11-19T17:47:00Z
agent: OpenCode (glm-5.3), bb thread thr_77s3pgs5qt
base_ref: 262a2008093aa116961f19e56d866a6a6be9ffb3
request: Research a reliable skill for a complete ionie screen and user-flow map (edge cases, system-failure scenarios, AI-assist annotations) and create it with Pencil (pen.dev) as the board tool
---

# ionie-screen-map skill session

## Request

Juraj asked for a dependable skill that guides the process and delivers a complete screen and user-flow map: every screen, edge-case scenarios, and annotated areas for System One (Jev) assist candidates and failures such as API-key or auth problems. He chose Pencil (pen.dev) as the canvas tool over FigJam and Excalidraw.

## Changes

- Added `.agents/skills/ionie-screen-map/SKILL.md`: the guided process — ground in the product documents, interview Juraj on scope, build the board frame by frame with screenshot verification, and pass a verification gate before hand-over.
- Added `references/screen-inventory.md`: the canonical screen list S01–S20, every entry traced to FR1–FR12, the pilot calendar or `onboarding-research-flow.md` §2.
- Added `references/state-and-edge-matrix.md`: state taxonomy per screen class, worst-case data per screen (break-ui discipline), and the 14 pilot edge cases (windows, day boundaries, tie and not-enough-data rules, iPhone notification fallback, idempotent saves).
- Added `references/annotation-layers.md`: four sticky classes — `failure` (auth, backend, network, rate limits, including an unapplied migration), `recovery` with the known recoveries, `jev-candidate` bounded to the ADR 0011 jobs, and `open` for unresolved decisions.
- Added `references/pencil-workflow.md`: pen.dev CLI setup, headless build discipline (one frame per pass, screenshots, save), export and fallback to Mermaid.
- Added the `.claude/skills/ionie-screen-map` symlink and recorded the skill in `skills/lock.json` as original work created in this repository.
- Updated `agent-memory/MEMORY.md`: durable decision (Pencil as the board tool, skill location and layers) and the open item that the board itself is not built yet.
- The untracked `apps/mobile/.gitignore` from another session was preserved and excluded.

## Decisions

- Pencil (pen.dev) is the canvas for the screen map: free, local, the `.pen` file is a committed repository artifact, and its build-verify loop fits the pilot's privacy rules (no account-key dependency for the artifact itself). Pencil is design tooling only and stays outside the product tech stack, so no ADR was required.
- The board annotation layers encode the requested failure and AI-assist views: `failure` covers auth/API failures with what the person sees, `recovery` draws the way back, `jev-candidate` stays inside the ADR 0011 bounds (copy review, issue triage, support routing; never the recommendation engine, ADR 0008).
- Croatian research instruments are never drafted on the board; each research screen carries the "Croatian, verbatim, Juraj supplies the text" note instead.
- Unresolved product items become `open` stickies rather than guesses (Karolinska frequency, code resend limits, S20 post-pilot state, recommendation wording without a task).
- No single high-star external skill delivers the full guided process; the market split is design-judgment skills (emilkowalski, taste-skill, impeccable) versus canvas-driving skills (official Excalidraw/Figma MCP, pen.dev). The ionie skill encodes the process itself and cites the product documents as its substance, so nothing external needs vendoring for this change.

## Skills used

- `repo-sync` — already vendored; start, claim, session and publish workflow.
- `doc-standards` — already vendored; prose standards and the lint gate for the new skill files.

## Validation

- `python3 skills/doc-standards/scripts/check_docs.py .agents/skills/ionie-screen-map`: 0 errors; 13 warnings reviewed (long table cells, list intros, passive-voice research wording — same accepted class as the previous documentation session).
- `python3 -m json.tool skills/lock.json`: passed.
- `corepack pnpm check`: 9/9 tasks passed. Tests 7 passed, 9 skipped (RLS credentials unavailable, pre-existing).
- `git diff --check`: passed.

## Remaining work

- Juraj must run `npm install -g @pen.dev/cli` and `pen login` once; then any agent can invoke `ionie-screen-map` to build `design/ux/screen-map.pen` and the PNG export.
- Until then the skill's Mermaid fallback under `docs/product/` is the map format.
- The board build itself is a separate atomic change: run the skill, add the `design/ux/` row to `docs/README.md`, and update the developer guide if screens change.
