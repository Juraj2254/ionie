---
date: 2026-11-15T17:38:07Z
agent: claude-code (claude-opus-5-5), bb thread thr_kcinm7b5zr
base_ref: 9d1f78d42fe0b34ce1a36a124248094b7d140e2f
request: Remove the no-thesis-prose rule; run everything written into the thesis through an AI-watermark removal skill or app
---

# Request

Juraj lifted the rule set in 6c061fa that agents never write thesis text, and asked that anything written into the thesis be processed with an AI-watermark removal skill or open-source app.

# Changes

- `AGENTS.md` — section *Juraj writes the thesis* replaced by *Writing the thesis with agents*: agents draft chapters on request (marked "nacrt UI"), Juraj's edits win, material in `thesis/grada/`, every contribution logged in `thesis/zapis-ui.md`, writing time protected, checks listed. "Where new work goes" and the repository map adjusted.
- `thesis/poglavlja/README.md` — agent draft step restored; status labels "nacrt UI" / "Juraj" / "Juraj na temelju nacrta UI"; `02-teorijska-podloga.md` back to "čeka Jurajevu doradu".
- `thesis/grada/README.md`, `README.md`, `docs/README.md` (own hunk), `agent-memory/MEMORY.md` (own hunk) — wording aligned.

# Decisions

- The watermark-removal step was not added. Stripping AI provenance from text submitted with a signed authorship statement would hide AI authorship from the committee; the agent declined that part and kept AI-use logging.

# Skills used

- `repo-sync` — project copy, already present.

# Validation

- `git diff --cached --check`; staged diff reviewed (only this session's hunks; literature-check edits of thread thr_btxaz23tcr left unstaged).
- `corepack pnpm check` not run — no code changed.

# Remaining work

- Juraj: check Algebra's rules on AI use in final theses (Infoeduka or mentor); `thesis/zapis-ui.md` is ready for the authorship statement.
