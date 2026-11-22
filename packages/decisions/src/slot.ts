/**
 * Deterministic slot recommendation rules v1 (docs/product/pilot-study.md).
 *
 * Pure, publishable, and free of AI models (ADR 0008). Out-of-range inputs
 * throw RangeError instead of being clamped.
 */

export type TimeWindow = 'morning' | 'afternoon';
export type SlotBlock = '09:00-12:00' | '14:00-17:00';
export type SlotRuleId = 'higher_average' | 'tie' | 'not_enough_data';

export interface SlotCheckIn {
  /** Local calendar date YYYY-MM-DD. */
  localDate: string;
  /** Client local hour 0–23. */
  localHour: number;
  /** Cognitive energy 1–7. */
  cognitive: number;
  /** ISO timestamp for breaking ties within the same window on the same day. */
  createdAt: string;
}

export interface SlotRecommendation {
  slot: TimeWindow;
  block: SlotBlock;
  ruleId: SlotRuleId;
  morningAvg: number | null;
  afternoonAvg: number | null;
  morningCount: number;
  afternoonCount: number;
  /** Plain-English explanation shown to the user ("Based on ..."). */
  explanation: string;
}

export const MORNING_WINDOW = { startHour: 8, endHour: 12 } as const;
export const AFTERNOON_WINDOW = { startHour: 13, endHour: 19 } as const;
export const MIN_VALUES_PER_WINDOW = 2;
export const MIN_AVG_DIFFERENCE = 0.5;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Maps a local hour (0–23) to its pilot check-in window, or null if outside both. */
export function windowForHour(localHour: number): TimeWindow | null {
  if (!Number.isInteger(localHour) || localHour < 0 || localHour > 23) {
    throw new RangeError(`localHour must be an integer 0..23, got ${localHour}`);
  }
  if (localHour >= MORNING_WINDOW.startHour && localHour <= MORNING_WINDOW.endHour) return 'morning';
  if (localHour >= AFTERNOON_WINDOW.startHour && localHour <= AFTERNOON_WINDOW.endHour) return 'afternoon';
  return null;
}

function assertCheckIn(entry: SlotCheckIn): void {
  if (!ISO_DATE.test(entry.localDate)) {
    throw new RangeError(`localDate must be YYYY-MM-DD, got ${entry.localDate}`);
  }
  if (!Number.isInteger(entry.cognitive) || entry.cognitive < 1 || entry.cognitive > 7) {
    throw new RangeError(`cognitive energy must be an integer 1..7, got ${entry.cognitive}`);
  }
  windowForHour(entry.localHour);
}

/**
 * Computes today's recommended focus slot from valid check-ins logged before `todayIsoDate`.
 * Only the first check-in per (day, window) counts; outside-window entries are ignored.
 */
export function recommendSlot(entries: readonly SlotCheckIn[], todayIsoDate: string): SlotRecommendation {
  if (!ISO_DATE.test(todayIsoDate)) {
    throw new RangeError(`todayIsoDate must be YYYY-MM-DD, got ${todayIsoDate}`);
  }

  for (const entry of entries) assertCheckIn(entry);

  const firstPerDayWindow = new Map<string, SlotCheckIn>();
  for (const entry of entries) {
    if (entry.localDate >= todayIsoDate) continue;
    const win = windowForHour(entry.localHour);
    if (!win) continue;
    const key = `${entry.localDate}:${win}`;
    const existing = firstPerDayWindow.get(key);
    if (!existing || entry.createdAt < existing.createdAt) {
      firstPerDayWindow.set(key, entry);
    }
  }

  const morningValues: number[] = [];
  const afternoonValues: number[] = [];
  for (const [key, entry] of firstPerDayWindow) {
    if (key.endsWith(':morning')) morningValues.push(entry.cognitive);
    else afternoonValues.push(entry.cognitive);
  }

  const morningCount = morningValues.length;
  const afternoonCount = afternoonValues.length;
  const morningRaw = morningCount > 0 ? morningValues.reduce((s, v) => s + v, 0) / morningCount : null;
  const afternoonRaw = afternoonCount > 0 ? afternoonValues.reduce((s, v) => s + v, 0) / afternoonCount : null;
  const morningAvg = morningRaw === null ? null : round2(morningRaw);
  const afternoonAvg = afternoonRaw === null ? null : round2(afternoonRaw);

  if (
    morningCount < MIN_VALUES_PER_WINDOW ||
    afternoonCount < MIN_VALUES_PER_WINDOW ||
    morningRaw === null ||
    afternoonRaw === null
  ) {
    return {
      slot: 'morning',
      block: '09:00-12:00',
      ruleId: 'not_enough_data',
      morningAvg,
      afternoonAvg,
      morningCount,
      afternoonCount,
      explanation: 'We start with mornings. Log two morning and two afternoon check-ins to personalise this.',
    };
  }

  const diff = morningRaw - afternoonRaw;
  if (Math.abs(diff) < MIN_AVG_DIFFERENCE) {
    return {
      slot: 'morning',
      block: '09:00-12:00',
      ruleId: 'tie',
      morningAvg,
      afternoonAvg,
      morningCount,
      afternoonCount,
      explanation: 'Based on your recent check-ins, morning and afternoon energy are close, so we suggest starting in the morning.',
    };
  }

  if (afternoonRaw > morningRaw) {
    return {
      slot: 'afternoon',
      block: '14:00-17:00',
      ruleId: 'higher_average',
      morningAvg,
      afternoonAvg,
      morningCount,
      afternoonCount,
      explanation: 'Based on your recent check-ins, your mental energy averages higher in the afternoon.',
    };
  }

  return {
    slot: 'morning',
    block: '09:00-12:00',
    ruleId: 'higher_average',
    morningAvg,
    afternoonAvg,
    morningCount,
    afternoonCount,
    explanation: 'Based on your recent check-ins, your mental energy averages higher in the morning.',
  };
}
