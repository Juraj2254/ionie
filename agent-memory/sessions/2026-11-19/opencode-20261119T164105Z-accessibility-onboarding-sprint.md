---
date: 2026-11-19T16:41:05Z
agent: OpenCode (kimi-k3.1-pro), bb thread thr_bdcwrg948x
base_ref: cc3c1dc2d2129b27e45fa96ea48b99d5e37f1ff1
request: Map an accessibility-first seven-day mobile sprint, video-informed onboarding research and storage, and practical TypeSafe System One UX/CX use without writing app code
---

# Accessibility-first onboarding sprint session

## Request

Juraj asked for an English, step-by-step mobile development plan leading to an App Store submission candidate. The work covers accessibility-first design, the supplied progress video, low-friction onboarding, research-answer storage and TypeSafe Jev. Juraj explicitly requested mapping only, with no app code yet.

## Changes

- Added `docs/product/accessibility-first-sprint.md`: current-state assessment, WCAG 2.2 AA/Apple HIG contract, seven-day workstreams and native release gates.
- Added `docs/product/onboarding-research-flow.md`: three pre-question steps, demographic and WHO-5 flow, truthful progress, resume/failure behaviour, Supabase/Hono storage, usage-event taxonomy and bounded Jev uses.
- Added proposed `docs/architecture/decisions/0011-system-one-ux-evaluation.md`: offline synthetic/redacted text evaluation only; no participant runtime, health data, research wording, energy recommendations or screenshot accessibility claims.
- Updated `docs/product/requirements.md` and `docs/product/pilot-study.md` with accessibility and onboarding decisions.
- Updated `docs/developer-guide.md`, `docs/architecture/tech-stack.md`, `docs/README.md`, `docs/architecture/decisions/README.md` and `agent-memory/MEMORY.md` with links, current limitations and durable decisions.
- Vendored `doc-standards` under `skills/doc-standards/`, added the `.claude/skills` symlink and pinned its source in `skills/lock.json`.
- No files under `apps/` or `packages/` changed. The unrelated untracked `apps/mobile/.gitignore` was preserved and excluded.

## Decisions

- The seven-day target is submission readiness, not guaranteed App Store approval. The web pilot remains independent of App Review.
- The native release uses accessibility acceptance checks from the start; automated checks do not establish WCAG conformance.
- Only e-mail, code and consent precede research. Demographics use one transactional section; WHO-5 uses five ordered item screens and one final save.
- The video's goal-gradient ideas apply only to finite setup. Progress counts real actions, has text and programmatic values, and does not create rewards or artificial endowment.
- Research answers stay append-only after section submission. Unsubmitted local drafts remain editable.
- Usage events contain funnel and technical metadata, never answer values, task text, e-mail, free text or accessibility settings.
- Jev is limited to proposed offline UX copy review, usability-issue triage and possible post-pilot support routing. Adoption requires a synthetic human-labelled evaluation and a separate privacy review for any real personal data.
- A public production launch requires a new Supabase project; pilot data never moves into it.

## Evidence and sources

- Reviewed the supplied 75-second video through sampled frames and local Whisper transcription. Its five progress recommendations were mapped individually.
- Verified the 34% versus 19% car-wash result against Nunes and Drèze (2006), DOI `10.1086/500480`; did not treat a loyalty study as proof for onboarding.
- Reviewed primary WCAG 2.2, Apple HIG/App Review/App Privacy/Accessibility Nutrition Label, Expo Submit and TypeSafe documentation.
- TypeSafe's own docs confirm typed Choice/Score/Noul/Box outputs, confidence limitations, non-production-ready image support and US data processing. No Jev API or participant data was used.

## Skills used

- `repo-sync` — already vendored; start, claim, session and publish workflow.
- `doc-standards` — vendored from `https://gitlab.croz.net/croz/jarvis/skills.git`, path `plugins/doc-standards/skills/doc-standards`, revision `6b3013936910f5a700859649a9516e729839cdbf`; eval data excluded.
- `croz-tools` — attempted for research, but the gateway hostname did not resolve. Primary-source web fetching succeeded instead; nothing depended on the failed call.

## Validation

- `corepack pnpm check`: 9/9 tasks passed. Tests: 36 passed, 9 skipped because RLS credentials were unavailable.
- `git diff --check`: passed.
- `python3 -m json.tool skills/lock.json`: passed.
- `skills/doc-standards/scripts/check_docs.py` on the new and affected documentation: zero errors. Remaining warnings were reviewed; most are legacy prose, table-cell length heuristics, passive research wording or false-positive terminology grouping.
- Link integrity passed inside the documentation checker.
- No app UI or native build validation was run because this change contains documentation only.

## Remaining work

- Juraj must supply the exact three demographic items, final Croatian instrument versions and the Karolinska frequency decision.
- Verify Apple Developer/App Store Connect access, bundle identifier, EAS configuration, privacy/support pages and synthetic reviewer access before day 1 can close.
- Implement the mapped flows and release gates in later atomic changes. No onboarding, usage-event or native submission implementation exists yet.
- Evaluate Jev on synthetic labelled examples before deciding whether any offline integration is useful.
