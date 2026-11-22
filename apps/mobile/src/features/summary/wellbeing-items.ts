/**
 * Approved Croatian well-being instrument items for C3.
 *
 * Status: draft-v1 until Juraj's instrument freeze (docs/product/pilot-study.md).
 * Kept in Croatian for instrument validity; surrounding app UI remains English
 * with zero internal research jargon.
 */

export const WELLBEING_TEXT_VERSION = 'draft-v1';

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
  { index: 0, promptHr: 'Osjećao/la sam se vedro i dobro raspoloženo' },
  { index: 1, promptHr: 'Osjećao/la sam se smireno i opušteno' },
  { index: 2, promptHr: 'Osjećao/la sam se aktivno i puno energije' },
  { index: 3, promptHr: 'Budio/la sam se svjež(a) i odmoran/odmorna' },
  { index: 4, promptHr: 'Moj svakodnevni život bio je ispunjen stvarima koje me zanimaju' },
];

export interface WellbeingOption {
  readonly score: 0 | 1 | 2 | 3 | 4 | 5;
  readonly labelHr: string;
}

/** 0–5 response scale in descending frequency order, matching standard administration. */
export const WELLBEING_OPTIONS: readonly WellbeingOption[] = [
  { score: 5, labelHr: 'Cijelo vrijeme' },
  { score: 4, labelHr: 'Većinu vremena' },
  { score: 3, labelHr: 'Više od polovice vremena' },
  { score: 2, labelHr: 'Manje od polovice vremena' },
  { score: 1, labelHr: 'Povremeno' },
  { score: 0, labelHr: 'Nikad' },
];
