import { describe, expect, it } from 'vitest';
import { asksKss, showsRecommendations, studyDay, studyPhase } from './study';

const d = (day: number) => new Date(2026, 10, day, 9, 30);

describe('study schedule', () => {
  it('counts the enrolment date as day 1', () => {
    expect(studyDay(d(16), d(16))).toBe(1);
    expect(studyDay(d(16), d(29))).toBe(14);
    expect(studyDay(d(16), d(15))).toBe(0);
  });
  it('splits baseline, active use and the end of the study', () => {
    expect([1, 3, 4, 14, 15].map(studyPhase)).toEqual(['baseline', 'baseline', 'active', 'active', 'finished']);
    expect(showsRecommendations(3)).toBe(false);
    expect(showsRecommendations(4)).toBe(true);
  });
  it('asks Karolinska on days 1–3 and 12–14 only', () => {
    expect([1, 2, 3, 4, 11, 12, 14, 15].map(asksKss)).toEqual([true, true, true, false, false, true, true, false]);
  });
});
