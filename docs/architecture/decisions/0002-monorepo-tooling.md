# 0002. Monorepo, tooling and shared contracts

- Status: Accepted
- Date: 2026-11-15

## Context

The app, the backend and the analysis for chapter 3 must agree on the same data: check-ins on 1–7, Karolinska 1–9, WHO-5, adherence answers and usage events. Agents and people need one command that checks everything. The hackathon solved this with a pnpm + Turborepo workspace and shared Zod schemas.

## Decision

- **pnpm workspaces** (pnpm 12.18.0 pinned in the root `packageManager`, run through Corepack) with **Turborepo**. Apps in `apps/`, shared code in `packages/`. Packages never import from `apps/`.
- **TypeScript ~6.0** strict everywhere. **Vitest** for unit tests. **Expo ESLint** (`eslint-config-expo`) for the app. The hackathon's ADR named Biome and Maestro, but its code used Expo ESLint and no device tests; this records what is actually used. Maestro stays an option for device flows.
- `packages/contracts`: **Zod 4** schemas for every API payload and research instrument.
- `packages/decisions`: pure, tested recommendation and study-schedule logic, printable into thesis chapter 2.4.
- `packages/ui-tokens`: brand tokens for the app (ADR 0007).
- Root `pnpm check` runs typecheck, lint and tests in every workspace and must pass before every commit.

## Consequences

- A renamed field fails the type check in the app, the backend and the tests at once.
- Thesis documents, research files and design sources stay outside the workspace and need no build.
