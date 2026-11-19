import { describe, expect, it } from 'vitest';
import { setupProgress } from './progress';

const none = { emailVerified: false, consentGranted: false, demographicsAnswered: 0, who5Answered: 0 };

describe('setup progress', () => {
  it('starts truthful and empty before any completed action', () => {
    const p = setupProgress(none);
    expect(p.done).toBe(0);
    expect(p.text).toBe('Setup: 0 of 10 complete');
  });
  it('is non-empty at the first demographic question from real e-mail and consent only', () => {
    const p = setupProgress({ ...none, emailVerified: true, consentGranted: true });
    expect(p.done).toBe(2);
    expect(p.remaining).toBe(8);
    expect(p.text).toBe('Setup: 2 of 10 complete');
  });
  it('continues from demographics into WHO-5 without resetting', () => {
    const p = setupProgress({ emailVerified: true, consentGranted: true, demographicsAnswered: 3, who5Answered: 1 });
    expect(p.done).toBe(6);
    expect(p.text).toBe('Setup: 6 of 10 complete');
  });
  it('counts what is left near the end', () => {
    const base = { emailVerified: true, consentGranted: true, demographicsAnswered: 3 };
    expect(setupProgress({ ...base, who5Answered: 1 }).text).toBe('Setup: 6 of 10 complete');
    expect(setupProgress({ ...base, who5Answered: 2 }).text).toBe('3 answers left');
    expect(setupProgress({ ...base, who5Answered: 3 }).text).toBe('2 answers left');
    expect(setupProgress({ ...base, who5Answered: 4 }).text).toBe('1 answer left');
  });
  it('completes and states it, with no unit ever endowed', () => {
    const p = setupProgress({ emailVerified: true, consentGranted: true, demographicsAnswered: 3, who5Answered: 5 });
    expect(p.done).toBe(10);
    expect(p.remaining).toBe(0);
    expect(p.text).toBe('Setup complete');
    expect(p.label).toBe('Setup progress: 10 of 10 complete, 0 left');
  });
  it('exposes the programmatic value for assistive technology', () => {
    const p = setupProgress({ ...none, emailVerified: true });
    expect(p.label).toBe('Setup progress: 1 of 10 complete, 9 left');
  });
  it('rejects out-of-range and fractional counts instead of clamping', () => {
    expect(() => setupProgress({ ...none, demographicsAnswered: 4 })).toThrow(RangeError);
    expect(() => setupProgress({ ...none, who5Answered: 6 })).toThrow(RangeError);
    expect(() => setupProgress({ ...none, who5Answered: -1 })).toThrow(RangeError);
    expect(() => setupProgress({ ...none, demographicsAnswered: 1.5 })).toThrow(RangeError);
  });
});
