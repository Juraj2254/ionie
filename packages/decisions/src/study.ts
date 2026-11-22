/**
 * FR12: pilot-study phase per participant (docs/product/pilot-study.md).
 *
 * Day 1 is the enrolment date (profiles.cohort_start_date), never the first
 * check-in, so a late first entry cannot shift the schedule.
 */
export const STUDY_DAYS = 17;
export const BASELINE_DAYS = 3;
/** Karolinska is asked on measurement days: 1–3 (T0) and 15–17 (T1). */
export const KSS_T1_FROM_DAY = 15;

export type StudyPhase = 'before' | 'baseline' | 'active' | 'finished';

const MS_PER_DAY = 86_400_000;
const utcDay = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());

/** 1-based study day in local calendar days. Before enrolment returns 0. */
export function studyDay(cohortStart: Date, today: Date): number {
  const diff = Math.round((utcDay(today) - utcDay(cohortStart)) / MS_PER_DAY);
  return diff < 0 ? 0 : diff + 1;
}

export function studyPhase(day: number): StudyPhase {
  if (day < 1) return 'before';
  if (day > STUDY_DAYS) return 'finished';
  return day <= BASELINE_DAYS ? 'baseline' : 'active';
}

/** Recommendations are hidden during the baseline (days 1–3) and before enrolment. */
export const showsRecommendations = (day: number) => studyPhase(day) === 'active';

/** Karolinska item appears with the check-in on days 1–3 and 15–17. */
export const asksKss = (day: number) =>
  (day >= 1 && day <= BASELINE_DAYS) || (day >= KSS_T1_FROM_DAY && day <= STUDY_DAYS);
