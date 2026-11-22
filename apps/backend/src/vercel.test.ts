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

describe('createVercelHandler', () => {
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
});
