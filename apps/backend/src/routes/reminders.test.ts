import { describe, expect, it, vi } from 'vitest';
import type { PushSubscriptionRequest } from '@ionie/contracts';
import {
  createBrevoMailer, createReminderRoutes, cronAuthorized, planReminders, reminderEmail, reminderMessage,
  slotForHour, zagrebClock,
  type MailSender, type PushSender, type RecipientSource, type ReminderDeps, type ReminderRecipient, type SubscriptionStore,
} from './reminders';

const SECRET = 'test-cron-secret';
const sub = (n: number): PushSubscriptionRequest => ({ endpoint: `https://push.example.test/${n}`, p256dh: 'p', auth: 'a' });

// 2026-12-01 is winter time in Croatia (UTC+1); 2027-06-01 is summer time (UTC+2).
const WINTER_10 = new Date('2026-12-01T09:20:00Z');
const WINTER_16 = new Date('2026-12-01T15:05:00Z');
const SUMMER_10 = new Date('2027-06-01T08:30:00Z');
const WINTER_11 = new Date('2026-12-01T10:00:00Z');

function harness(options: { recipients?: ReminderRecipient[]; now?: Date; pushResult?: 'sent' | 'gone' | 'failed'; secret?: string } = {}) {
  const saved: { userId: string; s: PushSubscriptionRequest }[] = [];
  const removed: { userId: string; endpoint: string }[] = [];
  const forgotten: string[] = [];
  const pushed: { endpoint: string; title: string }[] = [];
  const mailed: { to: string; subject: string }[] = [];
  const subscriptions: SubscriptionStore = {
    save: async (_t, userId, s) => { saved.push({ userId, s }); },
    remove: async (_t, userId, endpoint) => { removed.push({ userId, endpoint }); },
  };
  const recipients: RecipientSource = {
    list: async () => options.recipients ?? [],
    forget: async (_u, endpoint) => { forgotten.push(endpoint); },
  };
  const push: PushSender = { send: async (s, m) => { pushed.push({ endpoint: s.endpoint, title: m.title }); return options.pushResult ?? 'sent'; } };
  const mail: MailSender = { send: async (to, e) => { mailed.push({ to, subject: e.subject }); return true; } };
  const deps: ReminderDeps = {
    verify: async (token) => (token === 'valid' ? 'user-a' : null),
    subscriptions, recipients, push, mail,
    cronSecret: 'secret' in options ? options.secret : SECRET,
    now: () => options.now ?? WINTER_10,
  };
  return { app: createReminderRoutes(deps), saved, removed, forgotten, pushed, mailed };
}

const call = (app: ReturnType<typeof createReminderRoutes>, method: string, path: string, body?: unknown, auth?: string) =>
  app.request(path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: auth } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

describe('push subscriptions', () => {
  it('requires a valid participant token', async () => {
    const { app, saved } = harness();
    expect((await call(app, 'POST', '/api/me/push-subscriptions', sub(1))).status).toBe(401);
    expect((await call(app, 'POST', '/api/me/push-subscriptions', sub(1), 'Bearer forged')).status).toBe(401);
    expect(saved).toHaveLength(0);
  });

  it('stores a device under the token owner, never a user id from the body', async () => {
    const { app, saved } = harness();
    const res = await call(app, 'POST', '/api/me/push-subscriptions', { ...sub(1), userId: 'someone-else' }, 'Bearer valid');
    expect(res.status).toBe(201);
    expect(saved).toEqual([{ userId: 'user-a', s: sub(1) }]);
  });

  it('rejects malformed or non-https subscriptions', async () => {
    const { app, saved } = harness();
    for (const body of [{}, { endpoint: 'not a url', p256dh: 'p', auth: 'a' }, { ...sub(1), auth: '' }, { ...sub(1), endpoint: 'http://push.example.test/1' }]) {
      expect((await call(app, 'POST', '/api/me/push-subscriptions', body, 'Bearer valid')).status).toBe(400);
    }
    const raw = await app.request('/api/me/push-subscriptions', { method: 'POST', headers: { Authorization: 'Bearer valid' }, body: '{' });
    expect(raw.status).toBe(400);
    expect(saved).toHaveLength(0);
  });

  it('removes a device by endpoint', async () => {
    const { app, removed } = harness();
    expect((await call(app, 'DELETE', '/api/me/push-subscriptions', { endpoint: sub(2).endpoint }, 'Bearer valid')).status).toBe(200);
    expect((await call(app, 'DELETE', '/api/me/push-subscriptions', {}, 'Bearer valid')).status).toBe(400);
    expect(removed).toEqual([{ userId: 'user-a', endpoint: sub(2).endpoint }]);
  });

  it('answers 503 when storage is not configured', async () => {
    const app = createReminderRoutes({ verify: null, subscriptions: null, recipients: null, push: null, mail: null, cronSecret: undefined });
    expect((await call(app, 'POST', '/api/me/push-subscriptions', sub(1), 'Bearer valid')).status).toBe(503);
  });
});

describe('cron authorisation', () => {
  it('accepts only the exact bearer secret', () => {
    expect(cronAuthorized(`Bearer ${SECRET}`, SECRET)).toBe(true);
    expect(cronAuthorized(`Bearer ${SECRET}x`, SECRET)).toBe(false);
    expect(cronAuthorized(SECRET, SECRET)).toBe(false);
    expect(cronAuthorized(undefined, SECRET)).toBe(false);
    expect(cronAuthorized('Bearer ', '')).toBe(false);
  });

  it('rejects calls without the secret and is unavailable without one configured', async () => {
    const { app, pushed } = harness({ recipients: [{ userId: 'u', email: 'u@x.test', cohortStartDate: '2026-12-01', subscriptions: [sub(1)] }] });
    expect((await call(app, 'POST', '/api/cron/reminders')).status).toBe(401);
    expect((await call(app, 'GET', '/api/cron/reminders', undefined, 'Bearer wrong')).status).toBe(401);
    expect(pushed).toHaveLength(0);
    expect((await call(harness({ secret: undefined }).app, 'GET', '/api/cron/reminders', undefined, `Bearer ${SECRET}`)).status).toBe(503);
  });
});

describe('schedule', () => {
  it('reads the Croatian clock across daylight saving time', () => {
    expect(zagrebClock(WINTER_10)).toEqual({ date: '2026-12-01', hour: 10 });
    expect(zagrebClock(SUMMER_10)).toEqual({ date: '2027-06-01', hour: 10 });
    expect(zagrebClock(new Date('2026-12-01T23:30:00Z'))).toEqual({ date: '2026-12-02', hour: 0 });
  });

  it('only 10:00 and 16:00 are reminder hours', () => {
    expect(slotForHour(10)).toBe('morning');
    expect(slotForHour(16)).toBe('afternoon');
    for (const h of [0, 7, 9, 11, 12, 15, 17, 20, 23]) expect(slotForHour(h)).toBeNull();
  });

  it('pushes on days 1–17 and e-mails only on days 1–3 and 15–17', () => {
    const today = '2026-12-20';
    const startFor = (day: number) => {
      const d = new Date(2026, 11, 20 - (day - 1));
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    const recipients = [0, 1, 3, 4, 14, 15, 17, 18].map((day) => ({
      userId: `day-${day}`, email: `d${day}@x.test`, cohortStartDate: startFor(day), subscriptions: [sub(day)],
    }));
    const plans = planReminders(recipients, today);
    expect(plans.map((p) => p.day)).toEqual([1, 3, 4, 14, 15, 17]);
    expect(plans.filter((p) => p.email).map((p) => p.day)).toEqual([1, 3, 15, 17]);
  });

  it('skips participants with nothing to send and bad dates', () => {
    expect(planReminders([
      { userId: 'a', email: null, cohortStartDate: '2026-12-01', subscriptions: [] },
      { userId: 'b', email: 'b@x.test', cohortStartDate: 'garbage', subscriptions: [sub(1)] },
    ], '2026-12-01')).toEqual([]);
  });
});

describe('cron run', () => {
  const recipients: ReminderRecipient[] = [
    { userId: 'day1', email: 'one@x.test', cohortStartDate: '2026-12-01', subscriptions: [sub(1), sub(2)] },
    { userId: 'day5', email: 'five@x.test', cohortStartDate: '2026-11-27', subscriptions: [sub(3)] },
    { userId: 'iphone-day1', email: 'ip@x.test', cohortStartDate: '2026-12-01', subscriptions: [] },
  ];

  it('sends push to every device and e-mail only on measurement days at 10:00', async () => {
    const { app, pushed, mailed } = harness({ recipients, now: WINTER_10 });
    const res = await call(app, 'GET', '/api/cron/reminders', undefined, `Bearer ${SECRET}`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ ok: true, slot: 'morning', date: '2026-12-01', recipients: 3, push: { sent: 3 }, email: { sent: 2 } });
    expect(pushed.map((p) => p.endpoint).sort()).toEqual([sub(1), sub(2), sub(3)].map((s) => s.endpoint));
    expect(mailed.map((m) => m.to).sort()).toEqual(['ip@x.test', 'one@x.test']);
  });

  it('uses the afternoon copy at 16:00 and accepts POST', async () => {
    const { app, pushed } = harness({ recipients, now: WINTER_16 });
    const body = await (await call(app, 'POST', '/api/cron/reminders', undefined, `Bearer ${SECRET}`)).json();
    expect(body.slot).toBe('afternoon');
    expect(pushed[0]?.title).toBe(reminderMessage('afternoon').title);
  });

  it('sends nothing outside 10:00 and 16:00', async () => {
    const { app, pushed, mailed } = harness({ recipients, now: WINTER_11 });
    const body = await (await call(app, 'GET', '/api/cron/reminders', undefined, `Bearer ${SECRET}`)).json();
    expect(body).toMatchObject({ ok: true, slot: null, recipients: 0 });
    expect(pushed).toHaveLength(0);
    expect(mailed).toHaveLength(0);
  });

  it('forgets devices the push service reports as gone', async () => {
    const { app, forgotten } = harness({ recipients: recipients.slice(0, 1), pushResult: 'gone' });
    const body = await (await call(app, 'GET', '/api/cron/reminders', undefined, `Bearer ${SECRET}`)).json();
    expect(body.push).toEqual({ sent: 0, gone: 2, failed: 0 });
    expect(forgotten).toEqual([sub(1).endpoint, sub(2).endpoint]);
  });

  it('never logs addresses or endpoints', async () => {
    const spy = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const { app } = harness({ recipients });
    await call(app, 'GET', '/api/cron/reminders', undefined, `Bearer ${SECRET}`);
    const logged = spy.mock.calls.flat().join(' ');
    spy.mockRestore();
    expect(logged).not.toMatch(/@x\.test|push\.example/);
  });
});

describe('copy', () => {
  const JARGON = /kss|karolinska|pilot|measurement|study|research|survey|sleepiness|participant|baseline/i;

  it('uses plain product language in every notification and e-mail', () => {
    for (const slot of ['morning', 'afternoon'] as const) {
      const m = reminderMessage(slot);
      const e = reminderEmail(slot);
      for (const text of [m.title, m.body, e.subject, e.text, e.html]) expect(text).not.toMatch(JARGON);
      expect(m.url).toBe(`https://app.ionie.io/?source=notification&slot=${slot}`);
      expect(e.text).toContain(m.url);
    }
    expect(reminderMessage('morning').body).toMatch(/15-second check-in/);
  });

  it('builds a Brevo transactional request with the key in a header only', async () => {
    const fetchImpl = vi.fn(async () => new Response('{}', { status: 201 })) as unknown as typeof fetch;
    const ok = await createBrevoMailer('brevo-test-key', fetchImpl).send('one@x.test', reminderEmail('morning'));
    expect(ok).toBe(true);
    const [url, init] = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0]! as [string, RequestInit];
    expect(url).toBe('https://api.brevo.com/v3/smtp/email');
    expect((init.headers as Record<string, string>)['api-key']).toBe('brevo-test-key');
    const body = JSON.parse(init.body as string);
    expect(body.to).toEqual([{ email: 'one@x.test' }]);
    expect(body.sender.email).toBe('hello@ionie.io');
    expect(JSON.stringify(body)).not.toContain('brevo-test-key');
  });
});
