# Project memory

Durable context for Juraj and his agents. Session records under `sessions/` hold task details; Git holds exact diffs. Project rules and the product context live in `AGENTS.md`.

## Project

- Owner: Juraj Vešligaj (`Juraj2254`). Product: ionie, workday planning by energy level.
- Remote: private `https://github.com/Juraj2254/ionie`. Keep it private.
- 16 Nov 2026 (Juraj): this repository became product-only so ionie can continue after the pilot. Requirements and the pilot protocol now live in `docs/product/`. Session records from before that date are no longer in the working tree (Git history keeps them); start from this file, `docs/` and the developer guide.

## Durable decisions

- 15 Nov 2026: adopted the `repo-sync` workflow from the Healthcare Hackaton repo. Skills live in `.agents/skills/` (`skills/` is a symlink), provenance in `skills/lock.json`. `AGENTS.md` is canonical, `CLAUDE.md` points to it. Juraj pre-authorised routine commits and pushes to `main` for every completed atomic change.
- Language: everything is English, except the Croatian research items shown inside the app during the pilot (exact text from Juraj, never reworded).
- 15 Nov 2026: Juraj took over the Healthcare Hackathon (Dozy) tech stack and process. Canonical app is `apps/mobile` (Expo SDK 58, Expo Router) + `apps/backend` (Hono) in a pnpm 12.18.0/Turborepo workspace with `packages/contracts|decisions|ui-tokens`. Stack and reasons: `docs/architecture/tech-stack.md`, ADRs 0001–0010.
- Database (Juraj, 15 Nov): Supabase stays, **behind Hono**. The app holds no keys; the backend uses the publishable key and forwards each participant's token so RLS applies. Secret keys are refused. Local secrets in the ignored root `.env`.
- `docs/developer-guide.md` is the living developer documentation: every code/app change updates it in the same commit (sections, change-log row, "Last reviewed"). New technology needs an ADR in `docs/architecture/decisions/` plus a tech-stack update.
- Domains live (15 Nov 2026): `ionie.io` bought via Vercel (team `jurajvesligaj-7481s-projects`, Vercel DNS, auto-renew $46/yr). Vercel projects `ionie-landing` (root `apps/landing`, `ionie.io` + `www` redirect) and `ionie-app` (root `apps/mobile`, `app.ionie.io`, Node 22, env set). The Vercel MCP connector gets 403 on project creation; use the WSL Vercel CLI (`npx vercel api`), logged in to the same account. Details in ADR 0006.
- Newsletter (Juraj, 15 Nov 2026): **Brevo** (ADR 0009), free plan, sender `hello@ionie.io`, DNS records go into Vercel DNS. No marketing e-mail to participants during the pilot. Open: Brevo SMTP also for Supabase Auth codes and reminders. listmonk stays the open-source fallback (`research/newsletter-tooling.md`).
- Agent-safe React (Juraj, 16 Nov 2026, ADR 0010): the app stays on Expo/React (a Svelte rewrite was rejected: no mature native store path, deadline risk). React Compiler is on, `expo lint --max-warnings 0`, hooks/compiler rules are errors, manual memo and class components banned, Reanimated uses `.get()`/`.set()`. Agents follow the "React rules" in `apps/mobile/AGENTS.md`.
- HTTPS verified (16 Nov 2026): Vercel Let's Encrypt certs for `ionie.io`, `www`, `app` (auto-renew); SSL Labs grade A+/A, HSTS 2 years. A FortiGate network (Juraj's work network) blocks the domain as FortiGuard category **Newly Registered Domain** (HTTP 403 block page, HTTPS re-signed by a Fortinet CA, so Chrome says "not secure"). Not a site fault: test from a phone on mobile data. Pilot risk: participants on corporate or university networks with FortiGuard may be blocked until the category ages out (~30 days after 15 Nov) or a recategorisation request at fortiguard.com/webfilter is accepted.
- Participants get the Expo web export (Vercel, fra1, `app.ionie.io`); Expo Go is for development. Vercel lessons from the hackathon: Hobby rate-limits after many pushes; commits by authors without Vercel access are rejected.
- Pilot (confirmed by Juraj 15 Nov 2026): 17 days, 23 Nov – 9 Dec 2026, measurement days 1–3 and 15–17, morning/afternoon slot rules v1 (`docs/product/pilot-study.md`). The app must be ready by 22 Nov; instrument freeze 22 Nov 20:00. Pilot data and the pilot Supabase project are deleted by 30 Sep 2027, so a production launch needs a new Supabase project.
- Agent coordination (15 Nov 2026): most threads share one working directory. Each agent claims its paths in the git-ignored `agent-memory/active/ID.md` before editing, never touches others' uncommitted changes, and stages only its own hunks in shared files (`git update-index --cacheinfo`). Rules: `AGENTS.md`, *Several agents at once*.
- App icon (Juraj, 17 Nov 2026): the test version uses the glass icon **Lilac flame** from `design/app-icons/glass/` (replaces V4) on iOS, Android, favicon, web home-screen shortcut (manifest + apple-touch-icon) and landing; regenerate with `export.mjs`. App icons cannot animate, widgets need the native store build, and the glossy style still contradicts the flat brand rules in `tokens.css`.
- Accessibility and onboarding (Juraj, 19 Nov 2026): accessibility-first is a release gate, targeting WCAG 2.2 AA complete flows plus Apple HIG. The first-run map has only e-mail, code and consent before research; progress counts real actions, with no artificial endowment or gamification. Plans: `docs/product/accessibility-first-sprint.md` and `onboarding-research-flow.md`.
- TypeSafe Jev (19 Nov 2026, ADR 0011 proposed): evaluate only bounded offline UX/CX text classification on synthetic or legally cleared redacted input. No participant/health data, runtime recommendation, research wording or screenshot accessibility judgement; ADR 0008 still governs the app.
- UX screen map (Juraj, 19 Nov 2026): the board uses the hackathon `v0-ekrani` Excalidraw setup in `design/ux/` (`src/spec.js`, `src/board.js`, `screen-map.excalidraw`, `screen-map.png`) and generates `docs/product/screen-map.md` via `node src/check-spec.mjs`. It covers 24 concise screens across 4 lanes (`A` Onboarding, `B` Daily Loop, `C` Weekly & Pilot End, `E` Edge Cases & Failures) with 12 numbered core flow steps.

## Open work

- Open screen-map items (`O01`–`O07` in `docs/product/screen-map.md`): Karolinska frequency on Days 4–14, three demographic items and final Croatian texts. Also open: rate limits, skipped-task recommendation copy, S20 post-pilot state and Brevo SMTP scope.

- `packages/decisions/src/study.ts` still implements 14 days (KSS days 1–3 and 12–14); it must become 17 days (KSS 1–3 and 15–17) before 22 Nov. Slot logic v1 not built; `engine.ts` R1–R7 still present.
- Migration `supabase/migrations/20261115000000_check_ins_energy.sql` is unapplied (Supabase MCP unauthenticated), so `POST /api/me/check-ins` fails against the live DB until it runs. Sign-in (ADR 0004) and reminders/scheduler (ADR 0005) are proposed only.
- Open for Juraj: Karolinska item at every check-in or only on measurement days; final Croatian instrument texts and versions.
- Personas (4) are still being defined with Juraj. Exact three demographic items and final instrument versions remain open. ADR 0008 (no AI model) stands until the requirements change.
- iOS release planning: Apple Developer/App Store Connect access, bundle identifier, EAS config, live privacy/support pages, reviewer account, native physical-device evidence and all incomplete FR1–FR12 work are still unverified. The seven-day goal is submission readiness, not guaranteed approval.
