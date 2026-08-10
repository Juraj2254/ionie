/**
 * Single source of truth for anything brand-shaped.
 *
 * The product name is still undecided — Napon / Ritam / Zenit are under test,
 * and all three .hr domains turned out to be taken. Nothing anywhere else in
 * the codebase may hardcode a name (CONTEXT.md §9).
 */
export const config = {
  /** Placeholder. Replace once the name poll resolves. */
  productName: 'ENERGO',

  /** Study design, from CLAUDE.md. Week 1 baseline, weeks 2-3 active use. */
  study: {
    baselineWeeks: 1,
    activeWeeks: 2,
    get totalWeeks() {
      return this.baselineWeeks + this.activeWeeks
    },
  },

  /**
   * Bump on every change to the consent wording. Without it there is no way to
   * tell which participants agreed to which text, and it cannot be backfilled.
   */
  consentTextVersion: '2026-08-v1',

  locale: 'hr' as const,
} as const
