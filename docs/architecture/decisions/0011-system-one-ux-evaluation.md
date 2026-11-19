# 0011. System One for bounded offline UX/CX evaluation

- Status: Proposed
- Date: 2026-11-19

## Context

Juraj wants TypeSafe's System One model, Jev, used where it can make ionie's UX/CX process measurably smoother. Jev provides typed Choice, Score, Noul and Box decisions rather than generated text. That fits classification and triage, but it does not fit ionie's deterministic energy recommendation or verbatim research instruments.

ADR 0008 keeps the app rule-based and forbids adding a model during the pilot without a new decision, consent review and Juraj's approval. TypeSafe processes services in the United States. Its DPA includes international-transfer clauses but marks sensitive-data transfers N/A. Its image and Box support is explicitly not production-ready. Confidence describes a model output distribution, not guaranteed correctness.

## Decision (proposed)

Evaluate Jev only for bounded, offline UX/CX decisions:

1. semantic review of synthetic English UX copy;
2. classification of synthetic or legally cleared, redacted usability issues;
3. after a separate post-pilot review, support-request routing with human fallback.

The app and pilot collect no Jev output. Jev does not change research flows, recommendations or copy autonomously. No participant or health data is sent to TypeSafe. Screenshot-based accessibility evaluation is excluded. Deterministic checks remain in code, and people approve all UX changes and critical classifications.

Adoption requires a synthetic, human-labelled evaluation against the current manual baseline, probability thresholds chosen from ionie's results, and evidence that reviewer time falls without lower detection quality. Any production integration or real personal-data processing requires a new accepted ADR, privacy/consent review and updates to the developer guide and tech stack.

## Consequences

- ADR 0008 remains unchanged: there is no model in the participant runtime or recommendation engine.
- The seven-day release does not depend on Jev access, API keys, latency or cost.
- A small synthetic evaluation can proceed without changing participant consent.
- Raw pilot answers, WHO-5 content, e-mail addresses, task text and identifiable usability notes remain prohibited inputs.
- The detailed allowed uses and adoption gate are mapped in [onboarding-research-flow.md](../../product/onboarding-research-flow.md).
