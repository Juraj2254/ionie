/**
 * Truthful onboarding progress (docs/product/onboarding-research-flow.md §3).
 *
 * The setup has ten real units: verified e-mail (1), consent (1), demographic
 * answers (3) and WHO-5 answers (5). A unit is earned only by a completed
 * action; no unit is endowed, so the indicator never starts artificially and
 * never resets mid-flow. Near completion the text switches to what is left.
 */
export const ONBOARDING_TOTAL_UNITS = 10;

export const DEMOGRAPHIC_UNITS = 3;
export const WHO5_UNITS = 5;

export type OnboardingProgressInput = {
  /** E-mail verified with a one-time code. */
  emailVerified: boolean;
  /** Consent to the pilot study granted after the 18+ confirmation. */
  consentGranted: boolean;
  /** Demographic items answered, 0 to DEMOGRAPHIC_UNITS. */
  demographicsAnswered: number;
  /** WHO-5 items answered, 0 to WHO5_UNITS. */
  who5Answered: number;
};

export type OnboardingProgress = {
  /** Completed units, 0 to ONBOARDING_TOTAL_UNITS. */
  done: number;
  /** Total real units, never changed mid-flow. */
  total: number;
  /** Units still to earn. */
  remaining: number;
  /** Visible text: "Setup: 2 of 10 complete" early, "2 answers left" near the end. */
  text: string;
  /** Full sentence for the accessibility label: current value and what is left. */
  label: string;
};

/** Near the end (3 or fewer units left) the text counts what is left. */
const NEAR_END_UNITS = 3;

/** Rejects out-of-range and fractional input instead of clamping it. */
function unitCount(name: string, value: number, max: number): number {
  if (!Number.isInteger(value) || value < 0 || value > max) {
    throw new RangeError(`${name}: expected an integer from 0 to ${max}, got ${value}`);
  }
  return value;
}

/**
 * Progress from real completed actions only. Pass saved counts for the
 * authoritative value; a caller may pass draft counts for the visible draft
 * position, but "Saved" is announced only after the server confirms a section.
 */
export function setupProgress(input: OnboardingProgressInput): OnboardingProgress {
  const demographicsAnswered = unitCount('demographicsAnswered', input.demographicsAnswered, DEMOGRAPHIC_UNITS);
  const who5Answered = unitCount('who5Answered', input.who5Answered, WHO5_UNITS);
  const done = (input.emailVerified ? 1 : 0) + (input.consentGranted ? 1 : 0) + demographicsAnswered + who5Answered;
  const remaining = ONBOARDING_TOTAL_UNITS - done;
  const text =
    remaining === 0
      ? 'Setup complete'
      : remaining <= NEAR_END_UNITS
        ? `${remaining} answer${remaining === 1 ? '' : 's'} left`
        : `Setup: ${done} of ${ONBOARDING_TOTAL_UNITS} complete`;
  const label = `Setup progress: ${done} of ${ONBOARDING_TOTAL_UNITS} complete, ${remaining} left`;
  return { done, total: ONBOARDING_TOTAL_UNITS, remaining, text, label };
}
