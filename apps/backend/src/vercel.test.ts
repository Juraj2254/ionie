import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { createVercelHandler } from './vercel.js';

function makeMockRes() {
  let body = '';
  const headers: Record<string, string> = {};
  const res = {
    statusCode: 200,
    setHeader(k: string, v: string) {
      headers[k.toLowerCase()] = v;
    },
    end(chunk?: Buffer | string) {
      if (chunk) body += chunk.toString();
    },
  } as unknown as ServerResponse;
  return { res, headers, getBody: () => body };
}

describe('createVercelHandler (edge cases & security)', () => {
  it('handles Vercel pre-parsed req.body without hanging on a drained stream', async () => {
    const app = createApp({ store: null, onboarding: null });
    const handler = createVercelHandler(app.fetch.bind(app));

    const req = Object.assign(new EventEmitter(), {
      method: 'POST',
      url: '/api/auth/code',
      headers: { host: 'app.ionie.io', 'content-type': 'application/json' },
      body: { email: 'not-an-email' },
    }) as unknown as IncomingMessage & { body?: unknown };

    const mock = makeMockRes();
    await handler(req, mock.res);

    expect(mock.res.statusCode).toBe(503);
    expect(JSON.parse(mock.getBody())).toEqual({ ok: false, reason: 'unavailable' });
  });

  it('rejects a malformed Host header with 400 invalid instead of throwing 500', async () => {
    const app = createApp({ store: null });
    const handler = createVercelHandler(app.fetch.bind(app));

    const req = Object.assign(new EventEmitter(), {
      method: 'GET',
      url: '/api/health',
      headers: { host: 'bad host :///invalid' },
    }) as unknown as IncomingMessage & { body?: unknown };

    const mock = makeMockRes();
    await handler(req, mock.res);

    expect(mock.res.statusCode).toBe(400);
    expect(JSON.parse(mock.getBody())).toEqual({ ok: false, reason: 'invalid' });
  });

  it('rejects a deleted-account token with 401 unauthorized on subsequent /api/me requests', async () => {
    let accountDeleted = false;
    const app = createApp({
      store: {
        verify: async () => (accountDeleted ? null : 'user-1'),
        insertCheckIn: async () => '00000000-0000-4000-8000-000000000001',
        insertUsageEvents: async () => undefined,
      },
      summary: {
        verify: async () => (accountDeleted ? null : 'user-1'),
        listCheckIns: async () => [],
        getCohortStartDate: async () => '2026-11-23',
        insertFinalFeedback: async () => ({ id: '00000000-0000-4000-8000-000000000002', alreadySubmitted: false }),
        deleteAccount: async () => {
          accountDeleted = true;
          return { deleted: true };
        },
      },
    });
    const handler = createVercelHandler(app.fetch.bind(app));

    const delReq = Object.assign(new EventEmitter(), {
      method: 'DELETE',
      url: '/api/me/account',
      headers: { host: 'app.ionie.io', authorization: 'Bearer tok', 'content-type': 'application/json' },
      body: { confirm: 'DELETE' },
    }) as unknown as IncomingMessage & { body?: unknown };
    const delRes = makeMockRes();
    await handler(delReq, delRes.res);
    expect(delRes.res.statusCode).toBe(200);

    const afterReq = Object.assign(new EventEmitter(), {
      method: 'GET',
      url: '/api/me/profile',
      headers: { host: 'app.ionie.io', authorization: 'Bearer tok' },
    }) as unknown as IncomingMessage & { body?: unknown };
    const afterRes = makeMockRes();
    await handler(afterReq, afterRes.res);
    expect(afterRes.res.statusCode).toBe(401);
  });
});
