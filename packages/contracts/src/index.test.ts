import { describe, expect, it } from 'vitest';
import { CheckInRequest, Who5Request, who5Percent } from './index';

describe('CheckInRequest', () => {
  it('accepts a check-in on the 1–7 scale without KSS', () => {
    expect(CheckInRequest.safeParse({ cognitive: 1, physical: 7, localHour: 10, source: 'notification' }).success).toBe(true);
  });
  it('rejects values outside the scale instead of clamping them', () => {
    expect(CheckInRequest.safeParse({ cognitive: 0, physical: 4, localHour: 10, source: 'manual' }).success).toBe(false);
    expect(CheckInRequest.safeParse({ cognitive: 4, physical: 8, localHour: 10, source: 'manual' }).success).toBe(false);
    expect(CheckInRequest.safeParse({ cognitive: 4, physical: 4, kss: 10, localHour: 10, source: 'manual' }).success).toBe(false);
    expect(CheckInRequest.safeParse({ cognitive: 4.5, physical: 4, localHour: 10, source: 'manual' }).success).toBe(false);
  });
});

describe('WHO-5', () => {
  it('needs exactly five items scored 0–5', () => {
    expect(Who5Request.safeParse({ measurement: 'T0', items: [5, 5, 5, 5, 5] }).success).toBe(true);
    expect(Who5Request.safeParse({ measurement: 'T0', items: [5, 5, 5, 5] }).success).toBe(false);
    expect(Who5Request.safeParse({ measurement: 'T1', items: [6, 0, 0, 0, 0] }).success).toBe(false);
  });
  it('converts the raw sum to a percentage', () => {
    expect(who5Percent([0, 0, 0, 0, 0])).toBe(0);
    expect(who5Percent([5, 5, 5, 5, 5])).toBe(100);
    expect(who5Percent([3, 3, 2, 2, 3])).toBe(52);
  });
});
