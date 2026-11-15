# ionie thesis project — agent instructions

This repository is the shared source of truth for Juraj and every agent (Claude Code, Codex, Pi, ...) that works on the thesis and the software solution. `CLAUDE.md` only points here.

## Start every task

1. Read `skills/repo-sync/SKILL.md` before changing repository state.
2. Run the start procedure in that skill. Remote: `origin` = `github.com/Juraj2254/ionie-thesis` (private, branch `main`).
3. Read `agent-memory/MEMORY.md` and every record under `agent-memory/sessions/`.
4. Read `thesis/prijava-teme.md` and `thesis/PLAN.md` before any thesis, research or product decision. The topic form wins every conflict.
5. Read the relevant project files and recent Git commits before starting new work.
6. Check who else is working: read every file in `agent-memory/active/`, then write your own claim there (see *Several agents at once*).

A fresh clone contains the project memory. Do not import private global agent memory or unrelated project history.

## Juraj writes the thesis

The thesis is Juraj's own work. The Algebra rules require independent authorship and a signed authorship statement, and Juraj decided (15 Nov 2026) to write the text himself. Agents exist to make that writing faster and better, never to replace it.

1. **Agents do not write thesis prose.** No paragraphs meant for a chapter, the introduction, the conclusion or the abstract, in any file, in any language. That includes "drafts", "examples" and "starting points".
2. **`thesis/poglavlja/` holds Juraj's text only.** Agents read it. They change it only when Juraj asks, and then only the thing he asked for (a citation format, a term, a heading). Checks of his text are reported in the chat or in a separate file he asked for, never by rewriting his sentences.
3. **Agents prepare material (građa) in `thesis/grada/`**, one file per chapter, as Croatian bullet points: fact or number, its source (repository file or literature), whether it is shown, inferred or assumed, and the date. No ready-made sentences. `thesis/grada/README.md` maps every chapter heading to the files that feed it; update the map whenever you create something a chapter will use.
4. **Every agent output that feeds the thesis names its chapter** (for example "→ 2.3") in its session record and in the material map.
5. **Log AI use.** Every session that produces material for the thesis adds one row to `thesis/zapis-ui.md`: date, chapter, what the AI did. Juraj needs this for the authorship statement and the defence.
6. **Protect the writing time.** The thesis is the main deliverable; the software exists to support it. Before starting work that feeds no chapter and no study requirement, say so and let Juraj decide. When a task would delay the timeline in `thesis/PLAN.md` §6, say that too.
7. **What agents do for the text:** find and verify sources (`thesis/izvori.md`), summarise findings in plain language, collect numbers and decisions from the repo, propose a chapter outline as bullets, critique Juraj's theses and his written text, and check citations (Harvard UNSW), terminology, third person, word count and the 60/40 practical/theory split.

## Language rule

One question decides the language of any file or text: **who will read it?**

| Reader | Language | Examples |
|---|---|---|
| Faculty committee, mentor, research participant | **Croatian** | thesis text and chapter drafts, topic form, thesis working plan, literature checks, mentor e-mails, survey, consent, WHO-5, Karolinska, study protocol, recruitment and participant messages, research items shown inside the app (Karolinska item, adherence question, WHO-5 if in-app) |
| Everyone else: Juraj as developer, agents, app users, the public | **English** | README files, AGENTS.md, memory and session records, `docs/`, decision records, code, identifiers, comments, commit messages, research and analysis notes, app UI copy, landing page (ionie.io), brand, social content, **all brand videos, even inside the Croatian survey** |

Rules that follow from it:

1. Croatian documents live in `thesis/`. Outside `thesis/`, write English. The one exception is the `design/wireframe/` planning board, whose cards are Croatian material for chapter 2.3 (not thesis prose); its README is English.
2. File and folder names are English, lowercase kebab-case. Only files inside `thesis/` may have Croatian names. Do not rename existing files without updating every reference.
3. Croatian thesis text follows the *Terminology rules* further down (programsko rješenje, provjera energije, no anglicisms, third person).
4. When the reader is unclear, write English and ask Juraj.

## Repository map

| Path | Content | Language |
|---|---|---|
| `thesis/` | Everything for the committee and the mentor: topic form, working plan, Juraj's chapter text (`poglavlja/`), agent-prepared material per chapter (`grada/`), AI-use log (`zapis-ui.md`), research instruments and analysis templates (`istrazivanje/`), faculty template (`predlozak/`), mentor correspondence. Index: `thesis/README.md` | Croatian |
| `research/` | Desk research: market and competitors, brand story, hosting notes. Not audience research unless it holds primary data | English |
| `analysis/` | Working analysis: teardowns, personas, problem statements, feasibility verdicts | English |
| `design/` | Brand tokens and board, app icons, reels and videos, survey visuals, wireframe board | English (wireframe board Croatian) |
| `apps/` | `mobile` (Expo SDK 58, the software solution), `backend` (Hono API in front of Supabase) | English code, English UI |
| `packages/` | Shared TypeScript: `contracts` (Zod), `decisions` (recommendation and study schedule), `ui-tokens` (brand) | English |
| `supabase/` | Schema, RLS policies, dated migrations | English |
| `docs/` | Developer documentation: index `docs/README.md`, living `docs/developer-guide.md`, `docs/architecture/` (tech stack, decision records) | English |
| `archive/` | Superseded material, kept for the thesis trail. Index: `archive/README.md`. Never build on it | English |
| `agent-memory/` | Project memory: `MEMORY.md` plus one session record per atomic change | English |
| `skills/` → `.agents/skills/` | Vendored agent skills; provenance in `skills/lock.json`; `.claude/skills/` holds symlinks to the same folders | English |

## Where new work goes

| You are making | Put it in |
|---|---|
| Thesis text | Juraj only: `thesis/poglavlja/NN-slug.md` (see *Juraj writes the thesis*) |
| Material for a chapter: facts, numbers, decisions, sources, outline bullets | `thesis/grada/NN-slug.md`, plus a row in the map in `thesis/grada/README.md` |
| AI-use log row | `thesis/zapis-ui.md` |
| Your claim while you work | `agent-memory/active/THREAD-OR-AGENT-ID.md` (git-ignored) |
| Survey, consent, questionnaire, study protocol, analysis template | `thesis/istrazivanje/` |
| Raw participant data (form exports, app exports with answers) | `thesis/istrazivanje/sirovi-podaci/`. Git ignores it; never commit it, never copy it elsewhere |
| Mentor correspondence | `thesis/mentor-*.md` |
| Market, competitor or brand research notes | `research/` |
| Personas, teardowns, problem statements, feasibility verdicts | `analysis/`; the Croatian version for chapter 4.1 goes to `thesis/poglavlja/` |
| Brand, icon, visual, video | `design/<topic>/` |
| App screen or logic | `apps/mobile`; API in `apps/backend`; shared code in `packages/` |
| Database change | `supabase/migrations/YYYYMMDDHHMMSS_slug.sql` |
| Developer document, technical decision | `docs/`, `docs/architecture/decisions/NNNN-slug.md` |
| Material that is replaced | move it to `archive/` and add a row to `archive/README.md` |
| Agent skill used for project work | `.agents/skills/NAME/`, entry in `skills/lock.json`, symlink in `.claude/skills/` |
| Session record | `agent-memory/sessions/YYYY-MM-DD/AGENT-TIMESTAMP-TASK.md` |

Placement rules:

1. Do not create a new top-level folder unless no row above fits. If you do, add it to this map and to `README.md` in the same commit.
2. Shared code goes in `packages/`. Packages never import from `apps/`.
3. Use the technologies in `docs/architecture/tech-stack.md`. Adding or replacing a framework, service, AI model or shared dependency needs a new decision record in `docs/architecture/decisions/`, a tech-stack update and a note in `agent-memory/MEMORY.md`, in the same change. Record it in `thesis/PLAN.md` too (deviation log if it departs from the topic form).
4. Every new document outside `thesis/` gets a row in `docs/README.md`; every new document inside `thesis/` gets a row in `thesis/README.md`.
5. Keep `README.md` short: what the project is and where things are. Detail belongs in `docs/` or `thesis/`.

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

Juraj pre-authorises routine commits and pushes to `main` for every completed atomic change (15 Nov 2026). Do not wait for permission; do not leave finished work uncommitted. Do not use force pushes, destructive resets, automatic stashes or broad cleanup commands. Do not commit credentials, private global memory, local machine paths or unrelated files. Keep the repository private: it holds personal data (JMBAG, survey and study responses). Raw participant data never enters Git (see *Where new work goes*).

## Several agents at once

Juraj runs several threads (bb, Claude Code, Codex, Pi) on this project, and most of them share **one working directory**. Git keeps clones in sync; these rules keep agents in the same folder from overwriting or committing each other's work.

1. **Claim before you edit.** Create `agent-memory/active/ID.md`, where ID is `$BB_THREAD_ID` in bb, otherwise `AGENT-TIMESTAMP`. Write four lines: agent, task, the paths you will change, start time (UTC). The folder is git-ignored, so claims are visible at once to every agent in this directory and never committed.
2. **Respect other claims.** Read every claim before editing. If a path you need is claimed, do not edit it: work on something else or ask Juraj. In bb, `bb thread list --project <project-id>` shows which threads are active; a claim from a thread that is no longer active is stale, so tell Juraj rather than deleting it.
3. **Leave others' uncommitted changes alone.** `git status` shows the whole folder, not only your work. Never commit, revert, stash or reformat a change you did not make. If it blocks you, ask Juraj.
4. **Stage only your own lines.** Stage whole files with `git add -- PATHS` only when nobody else changed them. When a file also holds another agent's uncommitted edit (often `agent-memory/MEMORY.md`, `thesis/README.md`, `docs/README.md`), stage just your hunk: write `HEAD`'s version plus your edit to a temporary file, then `git update-index --cacheinfo 100644,$(git hash-object -w TMP),PATH`. Check with `git diff --cached`.
5. **Do not merge into a folder others are editing.** If `origin` moved ahead and another agent has uncommitted work, commit your own change first, then merge; if the merge would touch their files, ask Juraj. Use a separate git worktree for long code tasks so they do not block the shared folder.
6. **Release the claim** by deleting your file in `agent-memory/active/` after your commit is pushed, or when you stop without finishing (then say in the chat what is left).
7. **Hand over through the repo, not the chat.** Another thread only knows what is in Git: the session record, `MEMORY.md`, the developer guide and, for the thesis, `thesis/grada/`. Write what the next agent needs there.

## Keep the developer guide current

`docs/developer-guide.md` is the living developer and product documentation for the software solution. Read it before changing the app, the backend, the schema, the recommendation rules or data flows.

Every iteration of the code or the app updates the guide in the same commit:

1. Edit each section the change affects. Replace outdated text instead of appending contradictions.
2. Add a dated row to the guide's change log with what changed and why.
3. Update the guide's "Last reviewed" date.

Changes to screens, routes, contracts, schemas, migrations, RLS, recommendation or study-schedule rules, data leaving the phone, accessibility behaviour, dependencies, services or environment variables require a guide update. A change without it is incomplete. The guide's "Keep this guide current" section lists the full rules.

---

# Project context

Final-year digital marketing thesis plus a supporting MVP. This is an **academic deliverable, not a startup**.

## Deliverables
1. Audience research + 2-phase testing on a real audience
2. An MVP application
3. An MVP → production development plan
4. A digital communication plan
5. A research-paper-style thesis, **12,000–15,000 words** (Uvod to Zaključak, faculty rule), documenting the whole process

The thesis is the single most important deliverable. The software exists to support it, not the other way round.

## Source of truth — decided 26 Oct 2026
The approved topic form is authoritative: `thesis/prijava-teme.md` (original `.doc` beside it). Follow it literally; deviate only when unavoidable and log the deviation in `thesis/PLAN.md`. The working plan, functional requirements, hypotheses and timeline are in `thesis/PLAN.md`. Where anything else in this repo disagrees with the form, the form wins.

TITLE Thesis project energy management app - Academic submission context

## Obrazac za prijavu teme završnog rada
Submitted to: Povjerenstvo za završne i diplomske radove, Sveučilište Algebra Bernays
Student: Juraj Vešligaj, JMBAG 0321024347
Study: Preddiplomski studij digitalnog marketinga
Mentor: Tomislav Krištof

## Approved thesis title
HR: Razvoj i ispitivanje programskog rješenja za planiranje radnog dana prema energetskim razinama korisnika
EN: Development and Evaluation of a Software Solution for Workday Planning Based on User Energy Levels

## Thesis structure — as in the approved topic form
Headings are verbatim from `thesis/prijava-teme.md`; numbering added. Chapter 4 is the primary focus.

1. Uvod

2. Teorijska i razvojna podloga programskog rješenja
   2.1. Dnevne energetske oscilacije i kognitivna spremnost korisnika
   2.2. Self-tracking kao osnova za personalizaciju digitalnih rješenja
   2.3. Razvoj programskog rješenja, funkcionalni zahtjevi i dizajn
   2.4. Logika preporuke termina i korisničko sučelje

3. Istraživanje utjecaja programskog rješenja na dobrobit i umor korisnika
   3.1. Cilj istraživanja
   3.2. Metodologija istraživanja
   3.3. Uzorak i ispitanici
   3.4. Mjerni instrumenti i postupak prikupljanja podataka
   3.5. Rezultati istraživanja
   3.6. Rasprava rezultata

4. Plan digitalnog nastupa programskog rješenja
   4.1. Analiza ciljane korisničke skupine
   4.2. Prijedlog kanala privlačenja korisnika
   4.3. Taktike digitalnog marketinga po kanalu
   4.4. Sadržaj prema kanalima
   4.5. Budžet digitalnih marketinških aktivnosti
   4.6. Metrike praćenja digitalnih marketinških aktivnosti
   4.7. Izvedbeni plan digitalnih marketinških aktivnosti

Zaključak
Literatura
Prilozi

## Committee feedback — changes applied
- Psychological theory reduced to minimum necessary context
- Chapters 1 and 2 merged into single chapter
- Chapter 4 digital marketing plan is the primary thesis focus
- TAM model and well-being theory kept only as supporting context

## Research design — 14 days, decided 26 Oct 2026 (details `thesis/PLAN.md` §4)
- Longitudinal, same participants, baseline and final measurement (form)
- Day 1: consent + WHO-5 (T0; its 2-week recall covers the time before the software)
- Days 1–3: energy check-ins only (notifications 10:00 and 16:00), no recommendations — Karolinska T0
- Days 4–14: plus most important task → recommended time slot; one-tap adherence question
- Days 12–14: Karolinska T1 (same time slots as days 1–3). Day 14: WHO-5 (T1) + 3 TAM items + 1 open question
- Only the two WHO-5s are mandatory; daily use is optional and measured (H3). Recruit ~50 to finish 30
- Sample: minimum 30. Population: students and junior professionals in digital marketing

## What the software does (form, paragraph 2)
Several short check-ins a day rating cognitive and physical energy on a numeric scale → stores and analyses them to find the user's individual energy pattern → recommends a time slot for the day's most important/demanding task. Plus personalised notifications and a weekly energy-pattern summary. Functional requirements FZ1–FZ12 in `thesis/PLAN.md` §3.

## Participant recruitment
- WhatsApp and Facebook student community groups
- LinkedIn post by author
- Personal network within study programme

## Digital marketing plan — scope
- Target audience: 20–28, digitally literate, productivity app users
- Channels: Instagram reels, LinkedIn, student communities
- Acquisition: organic-first for pilot phase
- Retention: push notifications for daily energy check-in, weekly energy pattern summary

## Tech stack — Healthcare Hackathon stack, decided 15 Nov 2026 (replaces the 26 Oct Vite PWA)
Taken over from the hackathon app (Dozy) at the user's request. Full table, versions and reasons: `docs/architecture/tech-stack.md`; decisions: `docs/architecture/decisions/` (0001–0008).
- App: Expo SDK 58, React Native 0.88, React 19.3, TypeScript, Expo Router (`apps/mobile`). Participants use the web export on `app.` subdomain; Expo Go for development.
- Workspace: pnpm 12.18.0 + Turborepo, TypeScript ~6.0 strict, Zod 4 contracts, Vitest, Expo ESLint. `corepack pnpm check` before every commit.
- Backend: Hono on Node 22 (`apps/backend`), bundled with esbuild into one Vercel function (fra1). **Supabase behind Hono** (user, 15 Nov): the app never talks to Supabase; the backend forwards each participant's token so RLS applies.
- Auth (proposed): Supabase e-mail one-time code through the backend. Reminders (proposed): Web Push + scheduler, e-mail fallback.
- Brand: `packages/ui-tokens` mirrors `design/brand/tokens.css`; fonts Baloo 2 (headings), Nunito (text) via `@expo-google-fonts`. Motion: Reanimated 4; Skia/Rive only when needed; Remotion for video.
- No AI model: recommendation is rule-based (`packages/decisions`, PLAN §3).
- KPIs: registered users, daily entry rate, completion rate, WHO-5 and Karolinska delta scores

## Language split
See *Language rule* at the top of this file. It is the single definition.

## Terminology rules — apply to every output
Croatian academic text:
- USE: programsko rješenje — NOT: aplikacija, app
- USE: provjera energije — NOT: check-in
- USE: zadržavanje korisnika — NOT: retention
- USE: uvođenje korisnika — NOT: onboarding
- USE: sagorijevanje — NOT: burnout
- No anglicisms, no abbreviations, third person throughout
- One term per concept, consistent throughout entire thesis

English text:
- USE: software solution or application
- DO NOT use MVP in Croatian academic text

## Literature — final list, 9 sources, Harvard UNSW style (verified against Crossref 27 Oct 2026)
Corrected vs. the topic form: Feng DOI (form had 10.2196/28168, which is a different paper), Linardon (2019, five authors, vol. 18), Krelja Kurelović (the form's DOI does not resolve), page ranges added. Logged in `thesis/PLAN.md` deviation log. In-text: (Author Year), "&" inside parentheses, "et al." for 3+ authors.

Åkerstedt, T & Gillberg, M 1990, 'Subjective and objective sleepiness in the active individual', International Journal of Neuroscience, vol. 52, no. 1–2, pp. 29–37, doi:10.3109/00207459008994241.

Davis, FD 1989, 'Perceived usefulness, perceived ease of use, and user acceptance of information technology', MIS Quarterly, vol. 13, no. 3, pp. 319–340, doi:10.2307/249008.

Feng, S, Mäntymäki, M, Dhir, A & Salmela, H 2021, 'How self-tracking and the quantified self promote health and well-being: systematic review', Journal of Medical Internet Research, vol. 23, no. 9, e25171, doi:10.2196/25171.

Granić, A & Marangunić, N 2019, 'Technology acceptance model in educational context: a systematic literature review', British Journal of Educational Technology, vol. 50, no. 5, pp. 2572–2593, doi:10.1111/bjet.12864.

Krelja Kurelović, E, Tomljanović, J & Bronić, K 2014, 'Uporaba aplikacija u oblaku kod studenata', Zbornik Veleučilišta u Rijeci, vol. 2, no. 1, pp. 13–26.

Linardon, J, Cuijpers, P, Carlbring, P, Messer, M & Fuller-Tyszkiewicz, M 2019, 'The efficacy of app-supported smartphone interventions for mental health problems: a meta-analysis of randomized controlled trials', World Psychiatry, vol. 18, no. 3, pp. 325–336, doi:10.1002/wps.20673.

Pink, DH 2018, When: the scientific secrets of perfect timing, Riverhead Books, New York.

Rijavec, M & Ljubin Golub, T 2018, 'Zanesenost u akademskim aktivnostima i dobrobit studenata', Psihologijske teme, vol. 27, no. 3, pp. 519–541, doi:10.31820/pt.27.3.9.

Topp, CW, Østergaard, SD, Søndergaard, S & Bech, P 2015, 'The WHO-5 Well-Being Index: a systematic review of the literature', Psychotherapy and Psychosomatics, vol. 84, no. 3, pp. 167–176, doi:10.1159/000376585.

## Thesis minimum requirements
- 12,000–15,000 words, Uvod to Zaključak, including figure captions and tables
- At least 60 % practical, at most 40 % theory
- Written in the faculty's Predložak za pisanje rada; abstract and keywords in Croatian and English; proofread (lektura) before the mentor submits
- Written in Croatian
- Harvard referencing style, UNSW standard
- Third person throughout
- No anglicisms
- Consistent terminology
- Mandatory practical components: software solution + empirical research + digital marketing plan

## Concept
Workday planning by energy level for students and junior digital-marketing professionals: energy as the central metric — deliberately **not** traditional time management. Brand (English): name **ionie** (domain **ionie.io**, chosen by the user 26 Oct 2026), story "Energy Levels" — every brand colour is a real emission colour (sodium, xenon, potassium, barium, strontium; background Cosmic Latte). Source: `research/brand-story.md`; tokens: `design/brand/tokens.css`; board: `design/brand/story.png`. Trademark unchecked. The bee territory (`archive/brand-bee-territory.md`) is superseded.

## Method — superseded 26 Oct 2026
The JTBD-first chain in `archive/GOALS.md` and the reframing in `archive/realignment.md` are superseded: the approved topic form is the problem statement and defines the product. JTBD material may still feed Chapter 4.1 as context.

## What counts as audience research
`research/market-overview.md` is **market and competitor research**. It is **not** audience research. It contains no interviews, no surveys, and no primary data about real people.

JTBD depends on real struggling moments — why someone would "hire" a product. That cannot be derived from a competitor landscape. Running JTBD on the market overview alone produces assumptions dressed as findings, which is a methodological weakness a thesis supervisor will flag.

Until genuine primary audience data exists in `research/`, label every JTBD output explicitly as a **HYPOTHESIS**, in writing, in the document itself.

## OBJECTIVITY MANDATE — apply to every analysis in this project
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
1. **Can this be a viable commercial product?** Crowded market, hard, high bar.
2. **Can this be a valid MVP that tests a hypothesis for the thesis?** Much more achievable.

A negative answer to (1) does not kill the thesis. The MVP is a research instrument, not a business. Whenever feasibility comes up, answer both questions **separately** and say which one you are answering.

## Known risks to weigh honestly
- Behaviour-change apps have poor retention. A product whose core loop is "user logs their energy daily" depends on the exact behaviour that usually fails.
- Self-reported energy is the easiest thing to build and the weakest signal. Passive signals (calendar load, meeting density, working hours) are harder to build but more defensible.
- B2B/employer-paid has better economics than D2C but a sales cycle far longer than a thesis timeline.

## Settled infrastructure — do not re-research
From `research/hosting-domains.md`:
- cyberfolks.hr / cPanel supports additional domains and subdomains
- The app does **not** need to live on cPanel; DNS can point a subdomain elsewhere
- Architecture: one brand domain + `app.` subdomain, app on **Vercel**, **Supabase** for auth / Postgres / storage, Google Calendar via **server-side** OAuth
- Secrets in environment variables. Never client-side, never committed.

**Caution:** the cyberfolks account is shared with a real client's live law-firm site (see the ODVIS project). Isolate anything for this project — a mistake there affects a paying client.
