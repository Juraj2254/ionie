# 0008. No language model

- Status: Accepted
- Date: 2026-11-15

## Context

The hackathon stack includes the official Anthropic TypeScript SDK (Claude Sonnet 5.5) for reading document photographs. The product requirements define the recommendation logic as transparent rules that can be published in full, with no AI ([requirements](../../product/requirements.md#product-decisions)).

## Decision

The ionie app uses no language model. `@anthropic-ai/sdk`, the `packages/ai` client and every model key are not adopted. Recommendation logic lives in `packages/decisions` as pure functions.

## Consequences

- No model costs and no participant data sent to a model provider; the consent form does not need to cover one.
- Adding a model later needs a new ADR, a consent update and Juraj's approval, and never during the pilot.
- Open on 15 Nov 2026: a parallel session is discussing a possible AI role (TypeSafe Jev) with Juraj. Until the requirements change, this record stands.
