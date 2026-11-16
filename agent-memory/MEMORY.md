# Project memory

Durable context for Juraj and his agents. Session records under `sessions/` hold task details; Git holds exact diffs. Project rules and the thesis context live in `AGENTS.md`.

## Project

- Owner: Juraj Vešligaj (`Juraj2254`). Thesis: workday planning by energy levels; brand ionie.
- Remote: private `https://github.com/Juraj2254/ionie-thesis`, created 15 Nov 2026; existing 12 commits pushed. Must stay private (JMBAG, participant data). The older empty public repo `Juraj2254/Energy-planner-on-steroids` is unused.

## Durable decisions

- 15 Nov 2026: adopted the `repo-sync` workflow from the Healthcare Hackaton repo. Skills live in `.agents/skills/` (`skills/` is a symlink), provenance in `skills/lock.json`. `AGENTS.md` is canonical, `CLAUDE.md` points to it. Juraj pre-authorised routine commits and pushes to `main` for every completed atomic change.
- Language rule (Juraj, 15 Nov 2026): language follows the reader. Croatian only for what the committee, mentor or research participants read, and it lives in `thesis/`; everything else (code, docs, memory, README, research/analysis notes, product, brand) is English, with English file names. Exception: `design/wireframe/` board content is Croatian (for chapter 2.3). Full rule and the "where new work goes" table in `AGENTS.md`.
- Repo structure (15 Nov 2026): short root `README.md`; `thesis/README.md` indexes the Croatian side; superseded material lives in `archive/` with `archive/README.md`; raw participant data goes to the git-ignored `thesis/istrazivanje/sirovi-podaci/`.

- 15 Nov 2026: Juraj took over the Healthcare Hackathon (Dozy) tech stack and process. Canonical app is `apps/mobile` (Expo SDK 58, Expo Router) + `apps/backend` (Hono) in a pnpm 12.18.0/Turborepo workspace with `packages/contracts|decisions|ui-tokens`. The Vite `app/` was removed (engine → `packages/decisions`, RLS test → `apps/backend`); `v0/` is superseded. Stack and reasons: `docs/architecture/tech-stack.md`, ADRs 0001–0008.
- Database (Juraj, 15 Nov): Supabase stays, **behind Hono**. The app holds no keys; the backend uses the publishable key and forwards each participant's token so RLS applies. Secret keys are refused. Local secrets in the ignored root `.env` (moved from the old `app/.env.local`).
- `docs/developer-guide.md` is the living developer documentation: every code/app change updates it in the same commit (sections, change-log row, "Last reviewed"). New technology needs an ADR in `docs/architecture/decisions/` plus a tech-stack update.
- Not yet done (15 Nov): migration `supabase/migrations/20261115000000_check_ins_energy.sql` is unapplied (Supabase MCP unauthenticated), so `POST /api/me/check-ins` fails against the live DB until it runs; Vercel project not created (workspace not yet committed/pushed); sign-in (ADR 0004) and reminders/scheduler (ADR 0005) are proposed only.
- Domains live (15 Nov 2026): `ionie.io` bought via Vercel (team `jurajvesligaj-7481s-projects`, Vercel DNS, auto-renew $46/yr). Vercel projects `ionie-landing` (root `apps/landing`, `ionie.io` + `www` redirect) and `ionie-app` (root `apps/mobile`, `app.ionie.io`, Node 22, env set). The Vercel MCP connector gets 403 on project creation; use the WSL Vercel CLI (`npx vercel api`), logged in to the same account. Details in ADR 0006.
- Newsletter (Juraj, 15 Nov 2026): **Brevo** (ADR 0009, PLAN O13), free plan for the pilot, sender `hello@ionie.io`, DNS records go into Vercel DNS. No marketing e-mail to participants during the study. Open: Brevo SMTP also for Supabase Auth codes and reminders. listmonk stays the open-source fallback (`research/newsletter-tooling.md`).
- Agent-safe React (Juraj, 16 Nov 2026, ADR 0010): the app stays on Expo/React (a Svelte rewrite was rejected: no mature native store path, deadline risk). React Compiler is on, `expo lint --max-warnings 0`, hooks/compiler rules are errors, manual memo and class components banned, Reanimated uses `.get()`/`.set()`. Agents follow the "React rules" in `apps/mobile/AGENTS.md`.
- Participants get the Expo web export (Vercel, fra1, `app.ionie.io`); Expo Go is for development. Vercel lessons from the hackathon: Hobby rate-limits after many pushes; commits by authors without Vercel access are rejected.

- 15 Nov 2026: `thesis/izvori.md` is the verified source list (9 form sources kept + 14 new = 23), organised by project claim with plain-language findings and evidence strength. Juraj wants only clean, proven, readable sources: every source must pass a Crossref/catalogue check and its finding must come from the abstract or text, never from memory. Not yet accepted by the mentor.

- Thesis writing (Juraj, 15 Nov 2026): Juraj is the author and decides; agents may write chapter drafts on request (marked "nacrt UI" in `thesis/poglavlja/README.md`), prepare Croatian bullet material in `thesis/grada/` (chapter → files map in its README), check text, and log every contribution in `thesis/zapis-ui.md`. A no-prose rule set earlier the same day was lifted at Juraj's request. Juraj also asked that thesis text be run through AI-watermark removal; the agent declined (it would hide AI authorship from the committee behind the signed authorship statement), so no such step exists in the rules. Rules: `AGENTS.md`, *Writing the thesis with agents*.
- Agent coordination (15 Nov 2026): most threads share one working directory. Each agent claims its paths in the git-ignored `agent-memory/active/ID.md` before editing, never touches others' uncommitted changes, and stages only its own hunks in shared files (`git update-index --cacheinfo`). Rules: `AGENTS.md`, *Several agents at once*.

## Open questions

- Personas (4), accessibility as the leading design constraint, and a possible AI / TypeSafe Jev role are being defined with Juraj (session 15 Nov). `thesis/PLAN.md` §3 currently says the recommendation logic uses no AI.
- Instrument versioning (proposed 15 Nov, `thesis/istrazivanje/verzije-instrumenata.md`): mentor approves v1.0 plus change rules on 20 Nov; WHO-5 and KSS text locked, author items editable until freeze 22 Nov 20:00; app stores item ID, official code and text version. Open for Juraj: KSS every check-in vs measurement days only, WHO-5 gender forms, KSS person, 4-option adherence, participant-facing language.
