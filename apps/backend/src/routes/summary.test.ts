import { describe, expect, it } from 'vitest';
import type { FinalFeedbackRequest } from '@ionie/contracts';
import {
  computeEnergyProfile,
  computeWeeklySummary,
  createSummaryApp,
  type SummaryCheckInRow,
  type SummaryStore,
} from './summary';

function fakeSummaryStore(options?: {
  checkIns?: SummaryCheckInRow[];
  cohortStartDate?: string | null;
  hasDeleteRpc?: boolean;
}) {
  const feedback: { userId: string; input: FinalFeedbackRequest; id: string }[] = [];
  const deletedUsers: string[] = [];

  const store: SummaryStore = {
    verify: async (token) => (token === 'valid' ? 'user-a' : null),
    listCheckIns: async () => options?.checkIns ?? [],
    getCohortStartDate: async () => options?.cohortStartDate ?? '2026-11-23',
    insertFinalFeedback: async (_token, userId, input) => {
      const existing = feedback.find((f) => f.userId === userId);
      if (existing) return { id: existing.id, alreadySubmitted: true };
      const id = '00000000-0000-4000-8000-000000000010';
      feedback.push({ userId, input, id });
      return { id, alreadySubmitted: false };
    },
    deleteAccount: async (_token, userId) => {
      if (options?.hasDeleteRpc === false) {
        return { deleted: false, reason: 'rpc_not_deployed' };
      }
      deletedUsers.push(userId);
      return { deleted: true };
    },
  };

  return { store, feedback, deletedUsers };
}

const sampleCheckIns: SummaryCheckInRow[] = [
  // Day 1 (2026-11-23): morning 6 (first) + morning 2 (second, ignored), afternoon 4
  { cognitiveEnergy: 6, localHour: 10, createdAt: '2026-11-23T09:00:00Z' },
  { cognitiveEnergy: 2, localHour: 11, createdAt: '2026-11-23T10:30:00Z' },
  { cognitiveEnergy: 4, localHour: 16, createdAt: '2026-11-23T15:00:00Z' },
  // Outside window (22:00): ignored
  { cognitiveEnergy: 1, localHour: 22, createdAt: '2026-11-23T21:00:00Z' },
  // Day 2 (2026-11-24): morning 3, afternoon 3 -> daily mean 3 (lowest)
  { cognitiveEnergy: 3, localHour: 9, createdAt: '2026-11-24T08:15:00Z' },
  { cognitiveEnergy: 3, localHour: 15, createdAt: '2026-11-24T14:15:00Z' },
  // Day 3 (2026-11-25): morning 5, no afternoon
  { cognitiveEnergy: 5, localHour: 10, createdAt: '2026-11-25T09:00:00Z' },
  // Day 8 (2026-11-30, week 2): morning 7, afternoon 5
  { cognitiveEnergy: 7, localHour: 10, createdAt: '2026-11-30T09:00:00Z' },
  { cognitiveEnergy: 5, localHour: 16, createdAt: '2026-11-30T15:00:00Z' },
];

describe('summary pure helpers', () => {
  it('computes FR6 profile keeping only the first valid check-in per day window', () => {
    const profile = computeEnergyProfile(sampleCheckIns);
    // Morning firsts: 6, 3, 5, 7 -> avg 5.25 (count 4)
    // Afternoon firsts: 4, 3, 5 -> avg 4 (count 3)
    expect(profile).toEqual({
      morningAvg: 5.25,
      afternoonAvg: 4,
      morningCount: 4,
      afternoonCount: 3,
    });
  });

  it('returns null averages and zero counts when no valid check-ins exist', () => {
    expect(computeEnergyProfile([{ cognitiveEnergy: 5, localHour: 23, createdAt: '2026-11-23T22:00:00Z' }])).toEqual({
      morningAvg: null,
      afternoonAvg: null,
      morningCount: 0,
      afternoonCount: 0,
    });
  });

  it('computes FR8 weekly summary with 7 days and lowest-energy dates', () => {
    const w1 = computeWeeklySummary(sampleCheckIns, '2026-11-23', 1);
    expect(w1.week).toBe(1);
    expect(w1.days).toHaveLength(7);
    expect(w1.days[0]).toEqual({ date: '2026-11-23', morningAvg: 6, afternoonAvg: 4 });
    expect(w1.days[1]).toEqual({ date: '2026-11-24', morningAvg: 3, afternoonAvg: 3 });
    expect(w1.days[2]).toEqual({ date: '2026-11-25', morningAvg: 5, afternoonAvg: null });
    expect(w1.days[6]).toEqual({ date: '2026-11-29', morningAvg: null, afternoonAvg: null });
    expect(w1.lowestEnergyDates).toEqual(['2026-11-24']);

    const w2 = computeWeeklySummary(sampleCheckIns, '2026-11-23', 2);
    expect(w2.week).toBe(2);
    expect(w2.days[0]).toEqual({ date: '2026-11-30', morningAvg: 7, afternoonAvg: 5 });
    expect(w2.lowestEnergyDates).toEqual(['2026-11-30']);
  });

  it('includes tied lowest-energy dates and returns empty array when week has no entries', () => {
    const tied: SummaryCheckInRow[] = [
      { cognitiveEnergy: 2, localHour: 10, createdAt: '2026-11-23T09:00:00Z' },
      { cognitiveEnergy: 2, localHour: 16, createdAt: '2026-11-25T15:00:00Z' },
      { cognitiveEnergy: 6, localHour: 10, createdAt: '2026-11-24T09:00:00Z' },
    ];
    expect(computeWeeklySummary(tied, '2026-11-23', 1).lowestEnergyDates).toEqual(['2026-11-23', '2026-11-25']);
    expect(computeWeeklySummary([], '2026-11-23', 1).lowestEnergyDates).toEqual([]);
  });
});

describe('Lane C routes', () => {
  it('GET /api/me/profile requires auth and returns EnergyProfileResponse', async () => {
    const { store } = fakeSummaryStore({ checkIns: sampleCheckIns });
    const app = createSummaryApp({ store });

    expect((await app.request('/api/me/profile')).status).toBe(401);

    const res = await app.request('/api/me/profile', {
      headers: { Authorization: 'Bearer valid' },
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      morningAvg: 5.25,
      afternoonAvg: 4,
      morningCount: 4,
      afternoonCount: 3,
    });
  });

  it('GET /api/me/weekly-summary returns requested week and rejects invalid week params', async () => {
    const { store } = fakeSummaryStore({ checkIns: sampleCheckIns, cohortStartDate: '2026-11-23' });
    const app = createSummaryApp({ store, now: () => new Date('2026-11-29T12:00:00Z') });

    const bad = await app.request('/api/me/weekly-summary?week=3', {
      headers: { Authorization: 'Bearer valid' },
    });
    expect(bad.status).toBe(400);

    const w1 = await app.request('/api/me/weekly-summary', {
      headers: { Authorization: 'Bearer valid' },
    });
    expect(w1.status).toBe(200);
    const body = await w1.json();
    expect(body.week).toBe(1);
    expect(body.days).toHaveLength(7);
    expect(body.lowestEnergyDates).toEqual(['2026-11-24']);

    const w2 = await app.request('/api/me/weekly-summary?week=2', {
      headers: { Authorization: 'Bearer valid' },
    });
    expect(w2.status).toBe(200);
    expect((await w2.json()).week).toBe(2);
  });

  it('POST /api/me/final-feedback validates 1-7 bounds and stores feedback idempotently', async () => {
    const { store, feedback } = fakeSummaryStore();
    const app = createSummaryApp({ store });
    const post = (body: unknown, token = 'valid') =>
      app.request('/api/me/final-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });

    // Out-of-range rejected, never clamped
    expect((await post({ usefulness: 8, easeOfUse: 5, keepUsing: 5 })).status).toBe(400);
    expect((await post({ usefulness: 0, easeOfUse: 5, keepUsing: 5 })).status).toBe(400);
    expect(feedback).toHaveLength(0);

    const ok = await post({ usefulness: 6, easeOfUse: 7, keepUsing: 5, openNote: 'Helpful daily rhythm.' });
    expect(ok.status).toBe(201);
    expect(feedback).toHaveLength(1);

    // Retry returns 200 idempotently
    const retry = await post({ usefulness: 6, easeOfUse: 7, keepUsing: 5 });
    expect(retry.status).toBe(200);
    expect(feedback).toHaveLength(1);
  });

  it('DELETE /api/me/account requires explicit confirmation and handles missing delete_my_account RPC', async () => {
    const { store, deletedUsers } = fakeSummaryStore({ hasDeleteRpc: true });
    const app = createSummaryApp({ store });

    const del = (targetApp: ReturnType<typeof createSummaryApp>, body: unknown, token?: string) =>
      targetApp.request('/api/me/account', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(body),
      });

    expect((await del(app, { confirm: 'DELETE' })).status).toBe(401);
    expect((await del(app, { confirm: 'yes' }, 'valid')).status).toBe(400);
    expect((await del(app, {}, 'valid')).status).toBe(400);
    expect(deletedUsers).toHaveLength(0);

    const ok = await del(app, { confirm: 'DELETE' }, 'valid');
    expect(ok.status).toBe(200);
    expect(deletedUsers).toEqual(['user-a']);

    // When delete_my_account RPC is not yet deployed, responds 503 unavailable
    const noRpcApp = createSummaryApp({ store: fakeSummaryStore({ hasDeleteRpc: false }).store });
    const missing = await del(noRpcApp, { confirm: 'DELETE' }, 'valid');
    expect(missing.status).toBe(503);
    expect(await missing.json()).toEqual({ ok: false, reason: 'unavailable' });
  });

  it('returns 503 when store is not configured', async () => {
    const app = createSummaryApp({ store: null });
    expect((await app.request('/api/me/profile', { headers: { Authorization: 'Bearer valid' } })).status).toBe(503);
  });
});
