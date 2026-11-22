import { describe, expect, it } from 'vitest';
import { asksKss, showsRecommendations, studyDay, studyPhase } from './study';

const d = (day: number) => new Date(2026, 10, day, 9, 30);

describe('study schedule (17-day pilot)', () => {
  it('counts the enrolment date as day 1 and days before enrolment as 0', () => {
    expect(studyDay(d(23), d(23))).toBe(1);
    expect(studyDay(d(23), new Date(2026, 11, 9, 9, 30))).toBe(17);
    expect(studyDay(d(23), d(22))).toBe(0);
  });

  it('splits before, baseline, active use and finished', () => {
    expect([0, 1, 3, 4, 17, 18].map(studyPhase)).toEqual([
      'before',
      'baseline',
      'baseline',
      'active',
      'active',
      'finished',
    ]);
    expect(showsRecommendations(0)).toBe(false);
    expect(showsRecommendations(3)).toBe(false);
    expect(showsRecommendations(4)).toBe(true);
    expect(showsRecommendations(17)).toBe(true);
    expect(showsRecommendations(18)).toBe(false);
  });

  it('asks Karolinska on days 1–3 and 15–17 only', () => {
    expect([0, 1, 2, 3, 4, 14, 15, 16, 17, 18].map(asksKss)).toEqual([
      false,
      true,
      true,
      true,
      false,
      false,
      true,
      true,
      true,
      false,
    ]);
  });
});
