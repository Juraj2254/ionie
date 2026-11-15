import { describe, expect, it } from 'vitest';
import type { CheckInRequest } from '@ionie/contracts';
import { createApp } from './app';
import type { Store } from './store';

function fakeStore() {
  const rows: { userId: string; input: CheckInRequest }[] = [];
  const store: Store = {
    verify: async (token) => (token === 'valid' ? 'user-a' : null),
    insertCheckIn: async (_token, userId, input) => {
      rows.push({ userId, input });
      return '00000000-0000-4000-8000-000000000001';
    },
  };
  return { store, rows };
}

const checkIn = { cognitive: 5, physical: 3, localHour: 10, source: 'notification' };
const post = (app: ReturnType<typeof createApp>, body: unknown, token?: string) =>
  app.request('/api/me/check-ins', {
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
});
