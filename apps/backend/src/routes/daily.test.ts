import { describe, expect, it } from 'vitest';
import type { AdherenceRequest, RecommendationResponse } from '@ionie/contracts';
import type { SlotCheckIn, SlotRecommendation } from '@ionie/decisions';
import { createDailyRoutes, type DailyStore, type StoredDailyTask } from './daily';

const REC_ID_1 = '00000000-0000-4000-8000-000000000101';
const REC_ID_2 = '00000000-0000-4000-8000-000000000102';
const TASK_ID_1 = '00000000-0000-4000-8000-000000000201';
const ADH_ID_1 = '00000000-0000-4000-8000-000000000301';

function createFakeDailyStore(initial?: {
  cohortStartDate?: string;
  checkIns?: SlotCheckIn[];
  tasks?: Record<string, StoredDailyTask>;
  recommendations?: Record<string, RecommendationResponse>;
  adherence?: { recommendationId: string; answer: AdherenceRequest['answer'] }[];
  hasFinalWho5?: boolean;
}) {
  const cohortStartDate = initial?.cohortStartDate ?? '2026-11-23';
  const checkIns: SlotCheckIn[] = [...(initial?.checkIns ?? [])];
  const tasks: Record<string, StoredDailyTask> = { ...(initial?.tasks ?? {}) };
  const recommendations: Record<string, RecommendationResponse> = { ...(initial?.recommendations ?? {}) };
  const adherence: { recommendationId: string; answer: AdherenceRequest['answer'] }[] = [...(initial?.adherence ?? [])];
  const insertedRecommendations: { recDate: string; rec: SlotRecommendation }[] = [];

  const store: DailyStore = {
    verify: async (token) => (token === 'valid' ? 'user-a' : null),
    getCohortStartDate: async () => cohortStartDate,
    listCheckIns: async () => checkIns,
    getDailyTask: async (_t, _u, taskDate) => tasks[taskDate] ?? null,
    insertDailyTask: async (_t, _u, input) => {
      const existing = tasks[input.taskDate];
      if (existing) return existing.id;
      tasks[input.taskDate] = { id: TASK_ID_1, title: input.title, skipped: input.skipped };
      return TASK_ID_1;
    },
    getRecommendationForDate: async (_t, _u, recDate) => recommendations[recDate] ?? null,
    insertRecommendation: async (_t, _u, recDate, rec) => {
      insertedRecommendations.push({ recDate, rec });
      const stored: RecommendationResponse = {
        id: REC_ID_2,
        slot: rec.slot,
        block: rec.block,
        ruleId: rec.ruleId,
        morningAvg: rec.morningAvg,
        afternoonAvg: rec.afternoonAvg,
        morningCount: rec.morningCount,
        afternoonCount: rec.afternoonCount,
        explanation: rec.explanation,
      };
      recommendations[recDate] = stored;
      return stored;
    },
    findPendingAdherenceRecommendationId: async (_t, _u, beforeDate) => {
      const priorDates = Object.keys(recommendations)
        .filter((d) => d < beforeDate)
        .sort()
        .reverse();
      const latestDate = priorDates[0];
      if (!latestDate) return null;
      const latest = recommendations[latestDate];
      return adherence.some((a) => a.recommendationId === latest.id) ? null : latest.id;
    },
    insertAdherence: async (_t, _u, recommendationId, answer) => {
      adherence.push({ recommendationId, answer });
      return ADH_ID_1;
    },
    hasFinalWho5: async () => initial?.hasFinalWho5 ?? false,
  };

  return { store, tasks, recommendations, adherence, insertedRecommendations };
}

const jsonReq = (app: ReturnType<typeof createDailyRoutes>, path: string, options?: { method?: string; token?: string; body?: unknown }) =>
  app.request(path, {
    method: options?.method ?? 'GET',
    headers: {
      ...(options?.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(options?.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

describe('Daily loop API routes', () => {
  it('enforces auth and 503 unavailable when store is null', async () => {
    const appNoStore = createDailyRoutes({ store: null });
    expect((await jsonReq(appNoStore, '/api/me/today', { token: 'valid' })).status).toBe(503);

    const { store } = createFakeDailyStore();
    const app = createDailyRoutes({ store });
    expect((await jsonReq(app, '/api/me/today')).status).toBe(401);
    expect((await jsonReq(app, '/api/me/today', { token: 'bad' })).status).toBe(401);
  });

  describe('GET /api/me/today', () => {
    it('hides recommendations and asks KSS during baseline days 1–3', async () => {
      const { store } = createFakeDailyStore({
        cohortStartDate: '2026-11-23',
        checkIns: [
          { localDate: '2026-11-24', localHour: 10, cognitive: 5, createdAt: '2026-11-24T09:00:00Z' },
        ],
        tasks: { '2026-11-24': { id: TASK_ID_1, title: 'Draft report', skipped: false } },
      });
      const app = createDailyRoutes({ store, now: () => new Date('2026-11-24T11:00:00Z') });
      const res = await jsonReq(app, '/api/me/today?localDate=2026-11-24', { token: 'valid' });
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({
        studyDay: 2,
        showsRecommendations: false,
        asksKss: true,
        morningDone: true,
        afternoonDone: false,
        pendingAdherenceRecommendationId: null,
        taskTitle: null,
        taskSkipped: false,
        recommendation: null,
        needsFinalCheck: false,
      });
    });

    it('shows recommendations, task, and pending adherence on active days 4–17', async () => {
      const yesterdayRec: RecommendationResponse = {
        id: REC_ID_1,
        slot: 'morning',
        block: '09:00-12:00',
        ruleId: 'higher_average',
        morningAvg: 6,
        afternoonAvg: 4,
        morningCount: 2,
        afternoonCount: 2,
        explanation: 'Based on your recent check-ins, your mental energy averages higher in the morning.',
      };
      const { store } = createFakeDailyStore({
        cohortStartDate: '2026-11-23',
        checkIns: [
          { localDate: '2026-11-27', localHour: 9, cognitive: 6, createdAt: '2026-11-27T08:00:00Z' },
          { localDate: '2026-11-27', localHour: 16, cognitive: 4, createdAt: '2026-11-27T15:00:00Z' },
        ],
        tasks: { '2026-11-27': { id: TASK_ID_1, title: 'Finish slide deck', skipped: false } },
        recommendations: { '2026-11-26': yesterdayRec },
      });
      const app = createDailyRoutes({ store });
      const res = await jsonReq(app, '/api/me/today?localDate=2026-11-27', { token: 'valid' });
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({
        studyDay: 5,
        showsRecommendations: true,
        asksKss: false,
        morningDone: true,
        afternoonDone: true,
        pendingAdherenceRecommendationId: REC_ID_1,
        taskTitle: 'Finish slide deck',
        taskSkipped: false,
        recommendation: null,
        needsFinalCheck: false,
      });
    });

    it('flags asksKss and needsFinalCheck on Day 17', async () => {
      const { store } = createFakeDailyStore({ cohortStartDate: '2026-11-23', hasFinalWho5: false });
      const app = createDailyRoutes({ store });
      const res = await jsonReq(app, '/api/me/today?localDate=2026-12-09', { token: 'valid' });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.studyDay).toBe(17);
      expect(body.asksKss).toBe(true);
      expect(body.needsFinalCheck).toBe(true);
    });

    it('rejects invalid localDate query parameter', async () => {
      const { store } = createFakeDailyStore();
      const app = createDailyRoutes({ store });
      expect((await jsonReq(app, '/api/me/today?localDate=27-11-2026', { token: 'valid' })).status).toBe(400);
    });

    it('uses Europe/Zagreb date when localDate is omitted around Croatian midnight', async () => {
      // 2026-11-26T23:30:00Z is 2026-11-27 00:30 CET (Day 5 from 2026-11-23), not Day 4.
      const { store } = createFakeDailyStore({ cohortStartDate: '2026-11-23' });
      const app = createDailyRoutes({ store, now: () => new Date('2026-11-26T23:30:00Z') });
      const res = await jsonReq(app, '/api/me/today', { token: 'valid' });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.studyDay).toBe(5);
    });
  });

  describe('POST /api/me/tasks', () => {
    it('stores a task with localDate on Day 4+ and handles duplicate task_date idempotently', async () => {
      const { store, tasks } = createFakeDailyStore({ cohortStartDate: '2026-11-23' });
      const app = createDailyRoutes({ store, now: () => new Date('2026-11-26T10:00:00Z') });
      const first = await jsonReq(app, '/api/me/tasks', {
        method: 'POST',
        token: 'valid',
        body: { localDate: '2026-11-26', title: 'Write chapter 3' },
      });
      expect(first.status).toBe(201);
      expect(await first.json()).toEqual({ ok: true, id: TASK_ID_1 });

      const duplicate = await jsonReq(app, '/api/me/tasks', {
        method: 'POST',
        token: 'valid',
        body: { localDate: '2026-11-26', title: 'Attempted overwrite' },
      });
      expect(duplicate.status).toBe(201);
      expect(await duplicate.json()).toEqual({ ok: true, id: TASK_ID_1 });
      expect(tasks['2026-11-26']).toEqual({ id: TASK_ID_1, title: 'Write chapter 3', skipped: false });
    });

    it('stores a skipped task on Day 4+', async () => {
      const { store, tasks } = createFakeDailyStore({ cohortStartDate: '2026-11-23' });
      const app = createDailyRoutes({ store, now: () => new Date('2026-11-26T10:00:00Z') });
      const res = await jsonReq(app, '/api/me/tasks', {
        method: 'POST',
        token: 'valid',
        body: { localDate: '2026-11-26', skipped: true },
      });
      expect(res.status).toBe(201);
      expect(tasks['2026-11-26']).toEqual({ id: TASK_ID_1, title: null, skipped: true });
    });

    it('rejects tasks during baseline Days 1–3 and invalid payloads', async () => {
      const { store, tasks } = createFakeDailyStore({ cohortStartDate: '2026-11-23' });
      const app = createDailyRoutes({ store, now: () => new Date('2026-11-25T10:00:00Z') });
      const resBaseline = await jsonReq(app, '/api/me/tasks', {
        method: 'POST',
        token: 'valid',
        body: { localDate: '2026-11-25', title: 'Too early' },
      });
      expect(resBaseline.status).toBe(400);

      const resEmpty = await jsonReq(app, '/api/me/tasks', {
        method: 'POST',
        token: 'valid',
        body: { localDate: '2026-11-26' },
      });
      expect(resEmpty.status).toBe(400);
      expect(Object.keys(tasks)).toHaveLength(0);
    });
  });

  describe('POST /api/me/recommendations', () => {
    it('rejects recommendation requests during Days 1–3', async () => {
      const { store, insertedRecommendations } = createFakeDailyStore({ cohortStartDate: '2026-11-23' });
      const app = createDailyRoutes({ store, now: () => new Date('2026-11-25T10:00:00Z') });
      const res = await jsonReq(app, '/api/me/recommendations', {
        method: 'POST',
        token: 'valid',
        body: { localDate: '2026-11-25' },
      });
      expect(res.status).toBe(400);
      expect(insertedRecommendations).toHaveLength(0);
    });

    it('computes and persists slot recommendation v1 from prior check-ins', async () => {
      const { store, insertedRecommendations } = createFakeDailyStore({
        cohortStartDate: '2026-11-23',
        checkIns: [
          { localDate: '2026-11-23', localHour: 10, cognitive: 3, createdAt: '2026-11-23T09:00:00Z' },
          { localDate: '2026-11-23', localHour: 16, cognitive: 6, createdAt: '2026-11-23T15:00:00Z' },
          { localDate: '2026-11-24', localHour: 10, cognitive: 4, createdAt: '2026-11-24T09:00:00Z' },
          { localDate: '2026-11-24', localHour: 16, cognitive: 7, createdAt: '2026-11-24T15:00:00Z' },
        ],
      });
      const app = createDailyRoutes({ store, now: () => new Date('2026-11-26T10:00:00Z') });
      const res = await jsonReq(app, '/api/me/recommendations', {
        method: 'POST',
        token: 'valid',
        body: { localDate: '2026-11-26' },
      });
      expect(res.status).toBe(201);
      const body = await res.json();
      expect(body).toMatchObject({
        id: REC_ID_2,
        slot: 'afternoon',
        block: '14:00-17:00',
        ruleId: 'higher_average',
        morningAvg: 3.5,
        afternoonAvg: 6.5,
        morningCount: 2,
        afternoonCount: 2,
      });
      expect(insertedRecommendations).toHaveLength(1);

      // Idempotent second call returns existing 200 without re-inserting
      const second = await jsonReq(app, '/api/me/recommendations', {
        method: 'POST',
        token: 'valid',
        body: { localDate: '2026-11-26' },
      });
      expect(second.status).toBe(200);
      expect(insertedRecommendations).toHaveLength(1);
    });

    it('records not_enough_data when fewer than 2 entries exist per window', async () => {
      const { store } = createFakeDailyStore({
        cohortStartDate: '2026-11-23',
        checkIns: [
          { localDate: '2026-11-23', localHour: 10, cognitive: 6, createdAt: '2026-11-23T09:00:00Z' },
        ],
      });
      const app = createDailyRoutes({ store, now: () => new Date('2026-11-26T10:00:00Z') });
      const res = await jsonReq(app, '/api/me/recommendations', {
        method: 'POST',
        token: 'valid',
        body: { localDate: '2026-11-26' },
      });
      expect(res.status).toBe(201);
      const body = await res.json();
      expect(body.ruleId).toBe('not_enough_data');
      expect(body.block).toBe('09:00-12:00');
    });

    it('rejects a client localDate far outside the server date (study-schedule bypass)', async () => {
      const { store, insertedRecommendations } = createFakeDailyStore({ cohortStartDate: '2026-11-22' });
      const app = createDailyRoutes({ store, now: () => new Date('2026-11-22T09:00:00Z') });
      const res = await jsonReq(app, '/api/me/recommendations', {
        method: 'POST',
        token: 'valid',
        body: { localDate: '2026-12-05' },
      });
      expect(res.status).toBe(400);
      expect(insertedRecommendations).toHaveLength(0);
    });
  });

  describe('POST /api/me/adherence', () => {
    it('stores a one-tap adherence answer for a given recommendationId', async () => {
      const { store, adherence } = createFakeDailyStore();
      const app = createDailyRoutes({ store });
      const res = await jsonReq(app, '/api/me/adherence', {
        method: 'POST',
        token: 'valid',
        body: { recommendationId: REC_ID_1, answer: 'partly' },
      });
      expect(res.status).toBe(201);
      expect(await res.json()).toEqual({ ok: true, id: ADH_ID_1 });
      expect(adherence).toEqual([{ recommendationId: REC_ID_1, answer: 'partly' }]);
    });

    it('resolves pending previous recommendation when recommendationId is omitted', async () => {
      const { store, adherence } = createFakeDailyStore({
        recommendations: {
          '2026-11-26': {
            id: REC_ID_1,
            slot: 'morning',
            block: '09:00-12:00',
            ruleId: 'tie',
            morningAvg: 5,
            afternoonAvg: 5,
            morningCount: 2,
            afternoonCount: 2,
            explanation: 'Close.',
          },
        },
      });
      const app = createDailyRoutes({ store, now: () => new Date('2026-11-27T08:00:00Z') });
      const res = await jsonReq(app, '/api/me/adherence', {
        method: 'POST',
        token: 'valid',
        body: { answer: 'yes' },
      });
      expect(res.status).toBe(201);
      expect(adherence).toEqual([{ recommendationId: REC_ID_1, answer: 'yes' }]);
    });

    it('rejects invalid answer or missing pending recommendation', async () => {
      const { store } = createFakeDailyStore();
      const app = createDailyRoutes({ store });
      expect((await jsonReq(app, '/api/me/adherence', { method: 'POST', token: 'valid', body: { answer: 'maybe' } })).status).toBe(400);
      expect((await jsonReq(app, '/api/me/adherence', { method: 'POST', token: 'valid', body: { answer: 'no' } })).status).toBe(400);
    });
  });

  describe('consent gate', () => {
    const now = () => new Date('2026-11-26T10:00:00Z');
    const consented = createDailyRoutes({ store: createFakeDailyStore().store, now, consentSaved: async () => true });
    const notConsented = createDailyRoutes({ store: createFakeDailyStore().store, now, consentSaved: async () => false });

    it('accepts research writes when consent is granted', async () => {
      const res = await jsonReq(consented, '/api/me/tasks', {
        method: 'POST',
        token: 'valid',
        body: { localDate: '2026-11-26', title: 'Write chapter 3' },
      });
      expect(res.status).toBe(201);
    });

    it('refuses tasks, recommendations and adherence without consent', async () => {
      const task = await jsonReq(notConsented, '/api/me/tasks', {
        method: 'POST',
        token: 'valid',
        body: { localDate: '2026-11-26', title: 'Too early' },
      });
      expect(task.status).toBe(400);

      const rec = await jsonReq(notConsented, '/api/me/recommendations', {
        method: 'POST',
        token: 'valid',
        body: { localDate: '2026-11-26' },
      });
      expect(rec.status).toBe(400);

      const adh = await jsonReq(notConsented, '/api/me/adherence', {
        method: 'POST',
        token: 'valid',
        body: { recommendationId: REC_ID_1, answer: 'yes' },
      });
      expect(adh.status).toBe(400);
    });
  });
});
