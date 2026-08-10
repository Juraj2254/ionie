/**
 * Single source of truth for anything brand-shaped.
 *
 * Nothing anywhere else in the codebase may hardcode the product name
 * (CONTEXT.md §9).
 */
export const config = {
  /**
   * Decided August 2026, from the Napon / Ritam / Zenit shortlist in
   * research/audience-research.md §7. Domain is still open — zenit.hr resolved
   * to an existing registration when checked.
   */
  productName: 'Zenit',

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
