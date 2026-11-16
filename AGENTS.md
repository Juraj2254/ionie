# ionie — agent instructions

ionie plans the workday by energy level. This repository holds the app, its API and database, the developer and product documentation, the brand and the market research. It is the shared source of truth for Juraj and every agent (Claude Code, Codex, Pi, ...) that works on the product. `CLAUDE.md` only points here.

The product is in its **pilot**: a 17-day study with real users ([`docs/product/pilot-study.md`](docs/product/pilot-study.md)). Build everything so ionie can continue as a product after the pilot.

## Start every task

1. Read `skills/repo-sync/SKILL.md` before changing repository state.
2. Run the start procedure in that skill. Remote: `origin` = `github.com/Juraj2254/ionie` (private, branch `main`).
3. Read `agent-memory/MEMORY.md` and every record under `agent-memory/sessions/`.
4. Read `docs/product/requirements.md` and `docs/product/pilot-study.md` before any product decision, and `docs/developer-guide.md` before changing the app, the backend, the schema, the recommendation rules or data flows.
5. Read the relevant project files and recent Git commits before starting new work.
6. Check who else is working: read every file in `agent-memory/active/`, then write your own claim there (see *Several agents at once*).

A fresh clone contains the project memory. Do not import private global agent memory or unrelated project history.

## Scope of this repository

This repository is about the product only. Personal documents, personal identifiers, participant data and material for other projects do not belong here. Pilot-study requirements arrive from Juraj and are written here in English, in product terms, in `docs/product/pilot-study.md`.

## Language rule

Everything in this repository is **English**: code, identifiers, comments, commit messages, docs, decision records, memory, research notes, app UI copy, landing page, brand and all videos.

The one exception: research items shown inside the app during the pilot (Karolinska item, adherence question, WHO-5, consent) are Croatian, because the pilot runs in Croatia and the approved text must not change. Their exact text comes from Juraj ([`docs/product/pilot-study.md`](docs/product/pilot-study.md#instrument-text)); never translate or reword it.

File and folder names are English, lowercase kebab-case. Do not rename existing files without updating every reference.

## Repository map

| Path | Content |
|---|---|
| `apps/` | `mobile` (Expo SDK 58, the app), `backend` (Hono API in front of Supabase), `landing` (static ionie.io page) |
| `packages/` | Shared TypeScript: `contracts` (Zod), `decisions` (recommendation and pilot schedule), `ui-tokens` (brand) |
| `supabase/` | Schema, RLS policies, dated migrations |
| `docs/` | Index `docs/README.md`; product (`docs/product/`: requirements, pilot study), living `docs/developer-guide.md`, `docs/architecture/` (tech stack, decision records) |
| `research/` | Market and competitors, brand story, hosting and newsletter notes. Desk research, not audience research |
| `analysis/` | Teardowns, personas, problem statements, feasibility verdicts |
| `design/` | Brand tokens and board, app icons, reels and videos |
| `agent-memory/` | Project memory: `MEMORY.md` plus one session record per atomic change |
| `skills/` → `.agents/skills/` | Vendored agent skills; provenance in `skills/lock.json`; `.claude/skills/` holds symlinks to the same folders |

## Where new work goes

| You are making | Put it in |
|---|---|
| App screen or logic | `apps/mobile`; API in `apps/backend`; shared code in `packages/` |
| Landing page | `apps/landing` |
| Database change | `supabase/migrations/YYYYMMDDHHMMSS_slug.sql` |
| Product requirement or pilot-study change | `docs/product/` |
| Developer document, technical decision | `docs/`, `docs/architecture/decisions/NNNN-slug.md` |
| Market, competitor or brand research notes | `research/` |
| Personas, teardowns, problem statements, feasibility verdicts | `analysis/` |
| Brand, icon, visual, video | `design/<topic>/` |
| Your claim while you work | `agent-memory/active/THREAD-OR-AGENT-ID.md` (git-ignored) |
| Agent skill used for project work | `.agents/skills/NAME/`, entry in `skills/lock.json`, symlink in `.claude/skills/` |
| Session record | `agent-memory/sessions/YYYY-MM-DD/AGENT-TIMESTAMP-TASK.md` |

Placement rules:

1. Do not create a new top-level folder unless no row above fits. If you do, add it to this map and to `README.md` in the same commit.
2. Shared code goes in `packages/`. Packages never import from `apps/`.
3. Use the technologies in `docs/architecture/tech-stack.md`. Adding or replacing a framework, service, AI model or shared dependency needs a new decision record in `docs/architecture/decisions/`, a tech-stack update and a note in `agent-memory/MEMORY.md`, in the same change.
4. Every new document gets a row in `docs/README.md`.
5. Keep `README.md` short: what the product is and where things are.

## Complete every change

For each atomic change (definition in `skills/repo-sync/SKILL.md`):

1. Fetch and integrate the latest remote commit before editing.
2. Vendor every skill used for project work under `skills/` and record it in `skills/lock.json`.
3. Add a session record under `agent-memory/sessions/YYYY-MM-DD/`.
4. Update `agent-memory/MEMORY.md` with durable project facts only.
5. Update `docs/developer-guide.md` when the change affects the code or the app.
6. Run relevant validation (`corepack pnpm check` for code; checklist in developer guide §7).
7. Stage only intended files with explicit paths.
8. Commit with a focused message.
9. Integrate remote changes and push the current branch.
10. Report the resulting commit and validation result.

Juraj pre-authorises routine commits and pushes to `main` for every completed atomic change (15 Nov 2026). Do not wait for permission; do not leave finished work uncommitted. Do not use force pushes, destructive resets, automatic stashes or broad cleanup commands. Do not commit credentials, private global memory, local machine paths or unrelated files. Keep the repository private. Raw participant data never enters Git.

## Several agents at once

Juraj runs several threads (bb, Claude Code, Codex, Pi) on this project, and most of them share **one working directory**. Git keeps clones in sync; these rules keep agents in the same folder from overwriting or committing each other's work.

1. **Claim before you edit.** Create `agent-memory/active/ID.md`, where ID is `$BB_THREAD_ID` in bb, otherwise `AGENT-TIMESTAMP`. Write four lines: agent, task, the paths you will change, start time (UTC). The folder is git-ignored, so claims are visible at once to every agent in this directory and never committed.
2. **Respect other claims.** Read every claim before editing. If a path you need is claimed, do not edit it: work on something else or ask Juraj. In bb, `bb thread list --project <project-id>` shows which threads are active; a claim from a thread that is no longer active is stale, so tell Juraj rather than deleting it.
3. **Leave others' uncommitted changes alone.** `git status` shows the whole folder, not only your work. Never commit, revert, stash or reformat a change you did not make. If it blocks you, ask Juraj.
4. **Stage only your own lines.** Stage whole files with `git add -- PATHS` only when nobody else changed them. When a file also holds another agent's uncommitted edit (often `agent-memory/MEMORY.md`, `docs/README.md`, `docs/developer-guide.md`), stage just your hunk: write `HEAD`'s version plus your edit to a temporary file, then `git update-index --cacheinfo 100644,$(git hash-object -w TMP),PATH`. Check with `git diff --cached`.
5. **Do not merge into a folder others are editing.** If `origin` moved ahead and another agent has uncommitted work, commit your own change first, then merge; if the merge would touch their files, ask Juraj. Use a separate git worktree for long code tasks so they do not block the shared folder.
6. **Release the claim** by deleting your file in `agent-memory/active/` after your commit is pushed, or when you stop without finishing (then say in the chat what is left).
7. **Hand over through the repo, not the chat.** Another thread only knows what is in Git: the session record, `MEMORY.md`, the developer guide and `docs/product/`. Write what the next agent needs there.

## Keep the developer guide current

`docs/developer-guide.md` is the living developer and product documentation for the software solution. Read it before changing the app, the backend, the schema, the recommendation rules or data flows.

Every iteration of the code or the app updates the guide in the same commit:

1. Edit each section the change affects. Replace outdated text instead of appending contradictions.
2. Add a dated row to the guide's change log with what changed and why.
3. Update the guide's "Last reviewed" date.

Changes to screens, routes, contracts, schemas, migrations, RLS, recommendation or study-schedule rules, data leaving the phone, accessibility behaviour, dependencies, services or environment variables require a guide update. A change without it is incomplete. The guide's "Keep this guide current" section lists the full rules.

---

# Product context

## What ionie does

Several short check-ins a day rate cognitive and physical energy on a numeric scale → ionie stores and analyses them to find the user's individual energy pattern → it recommends a time slot for the day's most important or demanding task. Plus personalised notifications and a weekly energy-pattern summary. Requirements FR1–FR12: `docs/product/requirements.md`.

Concept: workday planning by energy level for students and junior digital-marketing professionals (20–28, digitally literate, productivity-app users). Energy is the central metric; ionie is deliberately **not** traditional time management.

## Brand

Name **ionie**, domain **ionie.io**. Story "Energy Levels": every brand colour is a real emission colour (sodium, xenon, potassium, barium, strontium; background Cosmic Latte). Source: `research/brand-story.md`; tokens: `design/brand/tokens.css`; board: `design/brand/story.png`. Fonts: Baloo 2 (headings), Nunito (text). Trademark not yet checked.

## Tech stack — Healthcare Hackathon stack, decided 15 Nov 2026

Full table, versions and reasons: `docs/architecture/tech-stack.md`; decisions: `docs/architecture/decisions/`.
- App: Expo SDK 58, React Native 0.88, React 19.3, TypeScript, Expo Router (`apps/mobile`). Pilot participants use the web export on `app.ionie.io`; Expo Go for development; store builds (Google Play, App Store) through EAS later from the same code.
- Workspace: pnpm 12.18.0 + Turborepo, TypeScript ~6.0 strict, Zod 4 contracts, Vitest, Expo ESLint with React Compiler rules. `corepack pnpm check` before every commit.
- Backend: Hono on Node 22 (`apps/backend`), bundled with esbuild into one Vercel function (fra1). **Supabase behind Hono**: the app never talks to Supabase; the backend forwards each user's token so RLS applies.
- Auth (proposed): Supabase e-mail one-time code through the backend. Reminders (proposed): Web Push + scheduler, e-mail fallback.
- Motion: Reanimated 4; Skia/Rive only when needed; Remotion for video.
- No AI model: the recommendation is rule-based (`packages/decisions`, ADR 0008).
- KPIs: registered users, daily entry rate, completion rate, WHO-5 and Karolinska change in the pilot.

## Terminology (English)

- Use "app" or "ionie" for the product, "check-in" for an energy entry, "pilot" or "pilot study" for the 17-day study, "participant" for a pilot user and "user" otherwise.
- One term per concept, everywhere.

## What counts as audience research

`research/market-overview.md` is **market and competitor research**, not audience research: no interviews, no surveys, no primary data about real people. Until primary audience data exists here, label every jobs-to-be-done or persona output explicitly as a **HYPOTHESIS**, in the document itself.

## Objectivity mandate — apply to every analysis
The value of this project depends on honest assessment, not encouragement.

- Do not validate the concept because it is the user's idea.
- State plainly when evidence is missing, weak, or is the user's own assumption.
- Always distinguish: what the research **shows** / what is **inferred** / what is **assumed**.
- The market is crowded — roughly ten direct competitors appear in the market overview. Treat "we will do it better" as a non-answer.
- A positioning difference is not a product difference. If the only differentiator is framing, say so directly.
- When asked whether something can be built, answer honestly, including "no" or "not as described."
- Prefer "here is what would have to be true for this to work" over agreement.

If the analysis leads to an uncomfortable conclusion, deliver it.

## Two different feasibility questions — never conflate them

1. **Can ionie be a viable commercial product?** Crowded market, hard, high bar.
2. **Can the pilot show whether the approach works for real users?** Much more achievable.

A negative answer to (1) does not invalidate the pilot, and a good pilot does not prove (1). Whenever feasibility comes up, answer both questions **separately** and say which one you are answering.

## Known risks to weigh honestly

- Behaviour-change apps have poor retention. A core loop of "user logs their energy daily" depends on the exact behaviour that usually fails.
- Self-reported energy is the easiest thing to build and the weakest signal. Passive signals (calendar load, meeting density, working hours) are harder to build but more defensible.
- B2B/employer-paid has better economics than D2C but a much longer sales cycle.
- Pilot data is deleted after the analysis (by 30 Sep 2027); a production launch needs its own Supabase project.

## Settled infrastructure — do not re-research
From `research/hosting-domains.md`:
- cyberfolks.hr / cPanel supports additional domains and subdomains
- The app does **not** need to live on cPanel; DNS can point a subdomain elsewhere
- Architecture: one brand domain + `app.` subdomain, app on **Vercel**, **Supabase** for auth / Postgres / storage, Google Calendar via **server-side** OAuth
- Secrets in environment variables. Never client-side, never committed.

**Caution:** the cyberfolks account is shared with a real client's live law-firm site (see the ODVIS project). Isolate anything for this project — a mistake there affects a paying client.
