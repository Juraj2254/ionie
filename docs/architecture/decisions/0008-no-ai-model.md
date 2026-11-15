# 0008. No language model

- Status: Accepted
- Date: 2026-11-15

## Context

The hackathon stack includes the official Anthropic TypeScript SDK (Claude Sonnet 5.5) for reading document photographs. thesis/PLAN.md §3 defines the recommendation logic as transparent rules that can be printed in full in chapter 2.4, with no AI.

## Decision

The thesis app uses no language model. `@anthropic-ai/sdk`, the `packages/ai` client and every model key are not adopted. Recommendation logic lives in `packages/decisions` as pure functions.

## Consequences

- No model costs and no participant data sent to a model provider; the consent form does not need to cover one.
- Adding a model later needs a new ADR, a consent update and a deviation entry in thesis/PLAN.md.
- Open on 15 Nov 2026: a parallel session is discussing a possible AI role (TypeSafe Jev) with Juraj. Until thesis/PLAN.md §3 changes, this record stands.
