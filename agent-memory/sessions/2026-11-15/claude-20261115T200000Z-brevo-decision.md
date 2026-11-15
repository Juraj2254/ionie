---
date: 2026-11-15T18:23:57Z
agent: claude-code (claude-opus-5-5), thread thr_amhqtu77tg
base_ref: 3814252
request: Juraj chose Brevo for newsletters
---

# Request

Record Juraj's choice of Brevo as the newsletter platform.

# Changes

- `docs/architecture/decisions/0009-brevo-email.md` (new) and the ADR index (also fixed the stale 0006 status).
- `docs/architecture/tech-stack.md` — newsletter row; Supabase e-mail risk now names Brevo SMTP as the proposed fix.
- `thesis/PLAN.md` — decision O13. → 4.3–4.6
- `thesis/grada/04-digitalni-plan.md` — decision bullet, budget and metrics rows now Brevo. → 4.5, 4.6
- `research/newsletter-tooling.md` — status line.
- `agent-memory/MEMORY.md` — own line only.

# Decisions

- Brevo for newsletters (Juraj). Proposed, not decided: Brevo SMTP for Supabase Auth codes and e-mail reminders.

# Skills used

- None.

# Validation

- Documentation only; no code changed. Vercel should cancel both builds (ignoreCommand).

# Remaining work

- Juraj: create the Brevo account and add domain ionie.io; an agent then copies Brevo's DNS records into Vercel DNS.
- Decide whether Brevo SMTP also sends sign-in codes and reminders (before recruiting, study starts 23 Nov).
