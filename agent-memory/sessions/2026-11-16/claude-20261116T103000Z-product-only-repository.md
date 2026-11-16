---
date: 2026-11-16T10:30:00Z
agent: claude-code (claude-opus-5-5), thread thr_m5vwzn2edc
base_ref: dd19044
request: Make this repository product-only (app, docs, brand) so ionie can continue after the pilot; rename it to Juraj2254/ionie
---

# Request

Juraj asked that the app repository contain only the product (app, development, brand), with descriptions and README to match, so the product can continue after the pilot. Material that does not belong to the product moved to a separate private repository, which agents working on that material use instead.

# Changes

- Removed non-product material from the working tree (it lives on in Git history and in the other repository).
- New `docs/product/requirements.md` (FR1–FR12, product decisions, risks) and `docs/product/pilot-study.md` (17-day calendar, time windows, recommendation rules v1, instrument text handling, data and deletion, code status).
- Rewrote `README.md`, `AGENTS.md`, `CLAUDE.md`, `agent-memory/MEMORY.md`, `docs/README.md`; product wording in the developer guide (§1, §3, §4, §5, change log), tech stack, ADRs 0001–0010 (wording only, decisions unchanged), research notes, Focuzed teardown, code comments in `packages/`, `apps/`, `supabase/` (FZ → FR).
- GitHub: repository renamed `Juraj2254/ionie-thesis` → `Juraj2254/ionie`, new description; local `origin` updated.

# Decisions

- Requirement IDs are FR1–FR12. Old session records are not in the working tree; `MEMORY.md` carries the durable facts.
- The developer guide's slot logic now follows the confirmed pilot protocol (morning/afternoon, 0.5-point rule) instead of the earlier four-block plan.

# Skills used

- `repo-sync`.

# Validation

- `corepack pnpm check`: see commit report.
- Sweep with `git grep` for academic terms: none left outside the third-party Supabase skill.

# Remaining work

- `packages/decisions/src/study.ts`: 14 → 17 days, KSS days 1–3 and 15–17, before 22 Nov 2026.
- Slot logic v1, `daily_tasks`, `usage_events`; delete R1–R7.
- Production launch later: a new Supabase project (pilot data is deleted by 30 Sep 2027).
