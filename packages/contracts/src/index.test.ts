import { describe, expect, it } from 'vitest';
import {
  AuthVerifyRequest,
  CheckInRequest,
  ConsentRequest,
  DailyTaskRequest,
  DemographicsRequest,
  FinalFeedbackRequest,
  Who5Request,
  who5Percent,
} from './index';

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
  it('needs exactly five items scored 0–5 and a textVersion', () => {
    expect(Who5Request.safeParse({ measurement: 'T0', textVersion: 'hr-v1', items: [5, 5, 5, 5, 5] }).success).toBe(true);
    expect(Who5Request.safeParse({ measurement: 'T0', items: [5, 5, 5, 5, 5] }).success).toBe(false);
    expect(Who5Request.safeParse({ measurement: 'T0', textVersion: 'hr-v1', items: [5, 5, 5, 5] }).success).toBe(false);
    expect(Who5Request.safeParse({ measurement: 'T1', textVersion: 'hr-v1', items: [6, 0, 0, 0, 0] }).success).toBe(false);
  });
  it('converts the raw sum to a percentage', () => {
    expect(who5Percent([0, 0, 0, 0, 0])).toBe(0);
    expect(who5Percent([5, 5, 5, 5, 5])).toBe(100);
    expect(who5Percent([3, 3, 2, 2, 3])).toBe(52);
  });
});

describe('Auth, onboarding and daily contracts', () => {
  it('validates 6-digit OTP codes', () => {
    expect(AuthVerifyRequest.safeParse({ email: 'a@ionie.io', code: '123456' }).success).toBe(true);
    expect(AuthVerifyRequest.safeParse({ email: 'a@ionie.io', code: '12345' }).success).toBe(false);
  });
  it('requires explicit consent and 18+ confirmation', () => {
    expect(ConsentRequest.safeParse({ textVersion: 'hr-v1', granted: true, isAdult: true }).success).toBe(true);
    expect(ConsentRequest.safeParse({ textVersion: 'hr-v1', granted: false, isAdult: true }).success).toBe(false);
  });
  it('requires exactly three demographic answers', () => {
    const item = { itemId: 'd1', itemCode: 'AGE_GROUP', textVersion: 'hr-v1', value: '20-24' };
    expect(DemographicsRequest.safeParse({ answers: [item, item, item] }).success).toBe(true);
    expect(DemographicsRequest.safeParse({ answers: [item, item] }).success).toBe(false);
  });
  it('accepts either a task title or skipped', () => {
    expect(DailyTaskRequest.safeParse({ title: 'Finish campaign deck' }).success).toBe(true);
    expect(DailyTaskRequest.safeParse({ skipped: true }).success).toBe(true);
    expect(DailyTaskRequest.safeParse({}).success).toBe(false);
  });
  it('validates final feedback ratings 1–7', () => {
    expect(FinalFeedbackRequest.safeParse({ usefulness: 6, easeOfUse: 7, keepUsing: 5 }).success).toBe(true);
    expect(FinalFeedbackRequest.safeParse({ usefulness: 8, easeOfUse: 7, keepUsing: 5 }).success).toBe(false);
  });
});
