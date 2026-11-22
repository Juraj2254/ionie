import {
  ONBOARDING_TEXT_VERSIONS,
  WELLBEING_ITEMS as CANONICAL_ITEMS,
  WELLBEING_OPTIONS as CANONICAL_OPTIONS,
} from '@/constants/onboarding-copy';

/**
 * Approved Croatian well-being instrument items for C3 (T1), sourced 1:1 from
 * apps/mobile/src/constants/onboarding-copy.ts so T0 and T1 never drift.
 * Frozen by Juraj on 22 Nov 2026 (`hr-2026-11-22`).
 */
export const WELLBEING_TEXT_VERSION = ONBOARDING_TEXT_VERSIONS.wellbeing;

export interface WellbeingItem {
  readonly index: 0 | 1 | 2 | 3 | 4;
  /** Croatian statement shown verbatim to the user. */
  readonly promptHr: string;
}

export const WELLBEING_ITEMS: readonly [
  WellbeingItem,
  WellbeingItem,
  WellbeingItem,
  WellbeingItem,
  WellbeingItem,
] = [
  { index: 0, promptHr: CANONICAL_ITEMS[0].prompt },
  { index: 1, promptHr: CANONICAL_ITEMS[1].prompt },
  { index: 2, promptHr: CANONICAL_ITEMS[2].prompt },
  { index: 3, promptHr: CANONICAL_ITEMS[3].prompt },
  { index: 4, promptHr: CANONICAL_ITEMS[4].prompt },
];

export interface WellbeingOption {
  readonly score: 0 | 1 | 2 | 3 | 4 | 5;
  readonly labelHr: string;
}

export const WELLBEING_OPTIONS: readonly WellbeingOption[] = CANONICAL_OPTIONS.map((o) => ({
  score: o.value,
  labelHr: o.label,
}));
