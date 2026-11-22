import { describe, expect, it } from 'vitest';
import type { CheckInRequest, UsageEvent } from '@ionie/contracts';
import { createApp } from './app';
import type { OnboardingStore } from './routes/onboarding';
import type { Store } from './store';

function fakeStore() {
  const rows: { userId: string; input: CheckInRequest }[] = [];
  const events: { userId: string; event: UsageEvent }[] = [];
  const store: Store = {
    verify: async (token) => (token === 'valid' ? 'user-a' : null),
    insertCheckIn: async (_token, userId, input) => {
      rows.push({ userId, input });
      return '00000000-0000-4000-8000-000000000001';
    },
    insertUsageEvents: async (_token, userId, batch) => {
      for (const event of batch) events.push({ userId, event });
    },
  };
  return { store, rows, events };
}

const checkIn = { cognitive: 5, physical: 3, localHour: 10, source: 'notification' };
const post = (app: ReturnType<typeof createApp>, body: unknown, token?: string, path = '/api/me/check-ins') =>
  app.request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });

describe('API', () => {
  it('reports readiness', async () => {
    expect(await (await createApp({ store: null }).request('/api/health')).json()).toEqual({ ready: false });
    expect(await (await createApp({ store: fakeStore().store }).request('/api/health')).json()).toEqual({ ready: true });
  });

  it('rejects check-ins without a valid token', async () => {
    const { store, rows } = fakeStore();
    const app = createApp({ store });
    expect((await post(app, checkIn)).status).toBe(401);
    expect((await post(app, checkIn, 'forged')).status).toBe(401);
    expect(rows).toHaveLength(0);
  });

  it('stores a valid check-in as the token owner', async () => {
    const { store, rows } = fakeStore();
    const res = await post(createApp({ store }), checkIn, 'valid');
    expect(res.status).toBe(201);
    expect(rows).toEqual([{ userId: 'user-a', input: checkIn }]);
  });

  it('refuses a check-in before consent is granted', async () => {
    const { store, rows } = fakeStore();
    const onboarding: OnboardingStore = {
      verify: async (token) => (token === 'valid' ? 'user-a' : null),
      sendAuthCode: async () => ({ ok: true }),
      verifyAuthCode: async () => ({ ok: false, reason: 'unauthorized' }),
      refreshSession: async () => ({ ok: false, reason: 'unauthorized' }),
      getOnboardingCounts: async () => ({ consentSaved: false, demographicsCount: 0, who5Count: 0 }),
      saveConsent: async () => ({ created: true }),
      saveDemographics: async () => ({ created: true }),
      saveWho5: async () => ({ created: true }),
    };
    const app = createApp({ store, onboarding });
    expect((await post(app, checkIn, 'valid')).status).toBe(400);
    expect(rows).toHaveLength(0);
  });

  it('rejects out-of-range values instead of clamping them', async () => {
    const { store, rows } = fakeStore();
    expect((await post(createApp({ store }), { ...checkIn, cognitive: 8 }, 'valid')).status).toBe(400);
    expect(rows).toHaveLength(0);
  });

  it('answers 503 when the database is not configured', async () => {
    expect((await post(createApp({ store: null }), checkIn, 'valid')).status).toBe(503);
  });

  it('allows only configured origins', async () => {
    const app = createApp({ store: null, origins: ['http://localhost:8081'] });
    const ok = await app.request('/api/health', { headers: { Origin: 'http://localhost:8081' } });
    const other = await app.request('/api/health', { headers: { Origin: 'https://evil.example' } });
    expect(ok.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:8081');
    expect(other.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });

  describe('usage events', () => {
    const ID = '00000000-0000-4000-8000-000000000001';
    const usage = (name: string, props: object) => ({
      id: ID, occurredAt: '2026-11-23T09:00:00.000+01:00', sessionId: ID, platform: 'web', appVersion: '0.1.0', event: { name, v: 1, props },
    });
    const send = (app: ReturnType<typeof createApp>, body: unknown, token?: string) => post(app, body, token, '/api/me/usage-events');

    it('stores a valid batch as the token owner', async () => {
      const { store, events } = fakeStore();
      const res = await send(createApp({ store }), { events: [usage('app_open', {}), usage('onboarding_step_viewed', { step: 'consent' })] }, 'valid');
      expect(res.status).toBe(202);
      expect(await res.json()).toEqual({ ok: true, accepted: 2 });
      expect(events.map((e) => [e.userId, e.event.event.name])).toEqual([['user-a', 'app_open'], ['user-a', 'onboarding_step_viewed']]);
    });

    it('rejects the whole batch when one event is invalid or carries extra data', async () => {
      const { store, events } = fakeStore();
      const app = createApp({ store });
      expect((await send(app, { events: [usage('app_open', {}), usage('task_entered', { title: 'secret' })] }, 'valid')).status).toBe(400);
      expect((await send(app, { events: [{ ...usage('app_open', {}), userId: 'user-b' }] }, 'valid')).status).toBe(400);
      expect(events).toHaveLength(0);
    });

    it('needs a valid token', async () => {
      const { store, events } = fakeStore();
      expect((await send(createApp({ store }), { events: [usage('app_open', {})] })).status).toBe(401);
      expect(events).toHaveLength(0);
    });

    it('accepts a full batch of 50 within the body limit', async () => {
      const { store, events } = fakeStore();
      const big = usage('save_failed', { section: 'calendar_event', error: 'permission_denied' });
      const res = await send(createApp({ store }), { events: Array(50).fill(big) }, 'valid');
      expect(res.status).toBe(202);
      expect(events).toHaveLength(50);
    });
  });
});
