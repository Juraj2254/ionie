---
date: 2026-11-15T17:26:55Z
agent: claude-code (claude-opus-5-5), bb thread thr_kcinm7b5zr
base_ref: 7353165619da24833f2d780815759fe822e38949
request: Keep all agents and threads synchronised, make the repo unambiguous for agents, and protect the thesis text, which Juraj writes himself
---

# Request

Juraj wants every agent and thread to work in sync, the repository to be clear for agents, and the thesis not to suffer because agents do most of the work: he writes the thesis himself.

# Changes

- `AGENTS.md` — new section *Juraj writes the thesis* (agents never write thesis prose; `thesis/poglavlja/` is Juraj's; material goes to `thesis/grada/`; AI-use log; protect writing time; what agents do for the text). New section *Several agents at once* (claims in `agent-memory/active/`, respect claims, leave others' uncommitted work alone, stage only own hunks with `git update-index --cacheinfo`, no merge into a folder others are editing, release claims, hand over through the repo). Start step 6 (check and write claims). Repository map, "where new work goes" rows and the wireframe language exception updated.
- `.gitignore`, `agent-memory/active/README.md` — git-ignored claims folder; only the README is tracked.
- `thesis/grada/README.md` (new, Croatian) — format of material files (shown / inferred / assumed bullets with source and date) and a chapter → repository files map for every heading of the topic form, with what is still missing.
- `thesis/zapis-ui.md` (new, Croatian) — AI-use log moved out of `thesis/poglavlja/README.md` so that folder is Juraj's; existing rows kept, wireframe board row added.
- `thesis/poglavlja/README.md` — roles and rhythm rewritten: no agent draft step; status table marks `02-teorijska-podloga.md` as an AI draft from 27 Oct awaiting Juraj's decision.
- `thesis/README.md`, `docs/README.md`, `README.md`, `agent-memory/MEMORY.md` — index rows and durable facts. Only this session's hunks were staged; the uncommitted literature-check edits of thread thr_btxaz23tcr in the same files were left in the working tree.

# Decisions

- Agents produce material, not prose. Material is Croatian bullets inside `thesis/` (the reader is Juraj as author, and terminology must match the thesis), never paragraphs.
- Claims are git-ignored files, one per agent, because the threads share one working directory: no edit races on a shared file and no claim commits. Cross-machine sync stays with Git.
- The AI draft `thesis/poglavlja/02-teorijska-podloga.md` was not moved: what happens to it is Juraj's call (material or archive).
- The vendored `skills/repo-sync` was not edited; the extra start step lives in `AGENTS.md` so the skill stays identical to its source.

# Skills used

- `repo-sync` — project copy in `skills/repo-sync/`, already present.

# Validation

- `git diff --cached --check`; staged diff reviewed to contain only this session's hunks.
- Every path in the `thesis/grada/README.md` map checked to exist. `thesis/izvori.md` exists in the working tree but is not yet committed by thread thr_btxaz23tcr (it replaces `thesis/literatura-provjera.md`).
- `git check-ignore` confirms claim files are ignored and the README is tracked.
- `corepack pnpm check` not run — no code changed.

# Remaining work

- Juraj: decide what happens to `02-teorijska-podloga.md` (keep as material in `thesis/grada/` or move to `archive/`).
- Thread thr_btxaz23tcr (literature check) has uncommitted changes in `agent-memory/MEMORY.md`, `docs/README.md`, `thesis/README.md`, its session record, `thesis/izvori.md` (new) and the deletion of `thesis/literatura-provjera.md`; it should finish and commit them. Until then the `izvori.md` links in `thesis/grada/README.md` point to an uncommitted file.
- The literature list in `AGENTS.md` (9 sources) will need updating once Juraj and the mentor accept `thesis/izvori.md`.
