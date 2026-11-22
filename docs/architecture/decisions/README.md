# Architecture decision records

One file per decision. Each record states the context, the decision, the consequences and the date. The process is copied from the Healthcare Hackathon project (Dozy), where it was first used. On 16 Nov 2026 the wording of records 0001–0009 was adjusted when the repository became product-only (references now point to `docs/product/`); no decision changed.

## Rules

- Record a decision before adding a framework, a service, a model or a dependency that other code relies on.
- Number records in order: `NNNN-short-name.md`. Never reuse a number.
- Do not rewrite an accepted decision. Write a new record and set the old one's status to `Superseded by NNNN`.
- Update [`../tech-stack.md`](../tech-stack.md) in the same commit.

## Template

```markdown
# NNNN. Title

- Status: Proposed | Accepted | Superseded by NNNN
- Date: YYYY-MM-DD

## Context
## Decision
## Consequences
```

## Index

| No. | Decision | Status |
|---|---|---|
| [0001](0001-mobile-framework.md) | Expo SDK 58 replaces the Vite PWA | Accepted |
| [0002](0002-monorepo-tooling.md) | pnpm + Turborepo monorepo, Zod contracts, Vitest, Expo ESLint | Accepted |
| [0003](0003-backend-and-data.md) | Hono backend on Vercel with Supabase behind it | Accepted |
| [0004](0004-authentication.md) | Supabase Auth e-mail one-time code, through the backend | Proposed |
| [0005](0005-notifications.md) | Check-in reminders at 10:00 and 16:00: Web Push plus a scheduler | Proposed |
| [0006](0006-deployment.md) | Git-driven Vercel deployment, esbuild server bundle, Frankfurt | Accepted, live since 2026-11-15 |
| [0007](0007-brand-and-motion.md) | Brand tokens package, Baloo 2 and Nunito, Reanimated | Accepted |
| [0008](0008-no-ai-model.md) | No language model: rule-based recommendation | Accepted |
| [0009](0009-brevo-email.md) | Brevo for newsletters; proposed as SMTP for sign-in codes and reminders | Accepted (newsletter) |
| [0010](0010-agent-safe-react.md) | Agent-safe React: React Compiler, strict hooks lint, agent rules | Accepted |
| [0011](0011-system-one-ux-evaluation.md) | System One only for bounded offline UX/CX evaluation, never the pilot runtime | Proposed |
| [0012](0012-google-calendar-slot-events.md) | Google Calendar: write the recommended slot as an event, server-side OAuth, after the pilot | Proposed |
| [0013](0013-glass-slab-logo.md) | Ray-traced glass logo (ReactDrops Glass Slab Logo): live on the landing, stills for every icon | Accepted |
