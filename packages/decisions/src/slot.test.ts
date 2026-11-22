import { describe, expect, it } from 'vitest';
import { recommendSlot, windowForHour, type SlotCheckIn } from './slot';

const entry = (localDate: string, localHour: number, cognitive: number, createdAt?: string): SlotCheckIn => ({
  localDate,
  localHour,
  cognitive,
  createdAt: createdAt ?? `${localDate}T${String(localHour).padStart(2, '0')}:00:00Z`,
});

describe('windowForHour', () => {
  it('classifies morning (08-12), afternoon (13-19) and outside hours', () => {
    expect(windowForHour(7)).toBeNull();
    expect(windowForHour(8)).toBe('morning');
    expect(windowForHour(12)).toBe('morning');
    expect(windowForHour(13)).toBe('afternoon');
    expect(windowForHour(19)).toBe('afternoon');
    expect(windowForHour(20)).toBeNull();
  });

  it('throws on out-of-range hours', () => {
    expect(() => windowForHour(-1)).toThrow(RangeError);
    expect(() => windowForHour(24)).toThrow(RangeError);
    expect(() => windowForHour(10.5)).toThrow(RangeError);
  });
});

describe('recommendSlot (rules v1)', () => {
  it('returns not_enough_data when either window has fewer than 2 entries', () => {
    const res = recommendSlot([entry('2026-11-23', 10, 6), entry('2026-11-23', 16, 3)], '2026-11-26');
    expect(res.slot).toBe('morning');
    expect(res.block).toBe('09:00-12:00');
    expect(res.ruleId).toBe('not_enough_data');
    expect(res.morningCount).toBe(1);
    expect(res.afternoonCount).toBe(1);
  });

  it('recommends afternoon when afternoon average is at least 0.5 higher', () => {
    const res = recommendSlot(
      [
        entry('2026-11-23', 10, 4),
        entry('2026-11-24', 10, 4),
        entry('2026-11-23', 16, 5),
        entry('2026-11-24', 16, 4),
      ],
      '2026-11-26',
    );
    expect(res.slot).toBe('afternoon');
    expect(res.block).toBe('14:00-17:00');
    expect(res.ruleId).toBe('higher_average');
    expect(res.morningAvg).toBe(4);
    expect(res.afternoonAvg).toBe(4.5);
  });

  it('recommends morning on a tie (difference < 0.5)', () => {
    const res = recommendSlot(
      [
        entry('2026-11-23', 10, 4),
        entry('2026-11-24', 10, 5),
        entry('2026-11-25', 10, 5),
        entry('2026-11-23', 16, 5),
        entry('2026-11-24', 16, 5),
        entry('2026-11-25', 16, 5),
      ],
      '2026-11-26',
    );
    expect(res.slot).toBe('morning');
    expect(res.block).toBe('09:00-12:00');
    expect(res.ruleId).toBe('tie');
  });

  it('counts only the first check-in per window per day, ignores outside windows and today', () => {
    const res = recommendSlot(
      [
        entry('2026-11-23', 10, 2, '2026-11-23T10:00:00Z'),
        entry('2026-11-23', 11, 7, '2026-11-23T11:00:00Z'), // 2nd morning -> ignored
        entry('2026-11-24', 10, 2, '2026-11-24T10:00:00Z'),
        entry('2026-11-23', 16, 6, '2026-11-23T16:00:00Z'),
        entry('2026-11-24', 16, 6, '2026-11-24T16:00:00Z'),
        entry('2026-11-24', 22, 7, '2026-11-24T22:00:00Z'), // outside -> ignored
        entry('2026-11-26', 10, 7, '2026-11-26T10:00:00Z'), // today -> ignored
      ],
      '2026-11-26',
    );
    expect(res.slot).toBe('afternoon');
    expect(res.morningCount).toBe(2);
    expect(res.morningAvg).toBe(2);
    expect(res.afternoonAvg).toBe(6);
  });

  it('rejects out-of-range cognitive energy instead of clamping', () => {
    expect(() => recommendSlot([entry('2026-11-23', 10, 0)], '2026-11-26')).toThrow(RangeError);
    expect(() => recommendSlot([entry('2026-11-23', 10, 8)], '2026-11-26')).toThrow(RangeError);
  });
});
