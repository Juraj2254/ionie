---
date: 2026-11-15T18:05:21Z
agent: claude-code (claude-opus-5-5), thread thr_amhqtu77tg
base_ref: f1ed4077a3121550695c4f86c538c92141ee94df
request: Open-source newsletter tooling for later, so chapter 4 can plan around creative animated newsletters
---

# Request

Juraj wants newsletters only as part of the future plan (chapter 4), creative and animated, not through Gmail, using open-source tools where possible. Nothing is to be set up now.

# Changes

- `research/newsletter-tooling.md` — recommended stack (listmonk + Amazon SES + Forward Email + React Email + Remotion→gifski + Mailpit), alternatives with licences, rules for animated and accessible e-mail, GDPR and study-protection rules, metrics, setup order.
- `thesis/grada/04-digitalni-plan.md` — Croatian material for 4.3–4.6 (e-bilten): rules, tools, cost, metrics; budget and metrics table rows. → 4.3, 4.4, 4.5, 4.6
- `thesis/grada/README.md` — map row for 4.5–4.7 now points to the new material.
- `thesis/zapis-ui.md` — AI-use row.
- `docs/README.md` — one index row (own hunk only; another agent's uncommitted edits in that file were left untouched).

# Decisions

- None taken. Recommendation only; Juraj decides when the plan is written. Term in thesis text: "e-bilten".

# Skills used

- None.

# Validation

- Licences and activity checked through the GitHub API on 15 Nov 2026; listmonk features from listmonk.app; useSend from its README; SES price from aws.amazon.com/ses/pricing. VPS price is marked as an assumption.

# Remaining work

- Domain purchase pending (Juraj); then domains, and later the newsletter setup in the order listed in the research note.
- Persona interview (round 1 questions still unanswered); survey response sheet shows zero responses — Juraj to check the form's Responses tab.
