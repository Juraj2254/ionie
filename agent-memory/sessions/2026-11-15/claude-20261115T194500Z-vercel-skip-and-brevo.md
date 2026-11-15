---
date: 2026-11-15T18:21:30Z
agent: claude-code (claude-opus-5-5), thread thr_amhqtu77tg
base_ref: fcb3c26
request: Do not rebuild the landing when its folder is unchanged; explain listmonk and the simplest Brevo/Pardot connection
---

# Request

Juraj approved skipping unneeded Vercel builds and asked how the newsletter tool works and how to connect it to Pardot or Brevo as simply as possible.

# Changes

- Commit 4c39e1f: `apps/landing/package.json` + `pnpm-workspace.yaml` (landing joins the workspace), `ignoreCommand` in `apps/landing/vercel.json` and `apps/mobile/vercel.json`.
- `docs/architecture/decisions/0006-deployment.md`, `docs/developer-guide.md` — skip rules, how to force a build, how to add app paths.
- `research/newsletter-tooling.md` — how listmonk works; options Brevo only / listmonk + Brevo SMTP / listmonk + SES / Pardot; Brevo DNS steps for ionie.io. → 4.3–4.6
- `thesis/grada/04-digitalni-plan.md` — Brevo and Pardot bullet. `thesis/zapis-ui.md` — AI-use row.

# Decisions

- Vercel: affected-project skipping (not counted) + ignoreCommand (counted, no build) for changes outside the workspace.
- Newsletter recommendation: Brevo only for the pilot; listmonk + Brevo SMTP if open-source list ownership matters; Pardot rejected (enterprise cost). Not decided by Juraj yet.

# Skills used

- None.

# Validation

- `corepack pnpm install --frozen-lockfile` and `corepack pnpm check` pass. Config commit deployed READY on both projects. This docs-only commit is the test: both projects should cancel (ignoreCommand).

# Remaining work

- Confirm public DNS / HTTPS for ionie.io once the .io delegation is live.
- Persona interview round 1 still unanswered; survey sheet shows zero responses.
