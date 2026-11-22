import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { CheckInRequest, UsageEventBatch, type ApiErrorCode } from '@ionie/contracts';
import { createDailyRoutes, type DailyStore } from './routes/daily.js';
import { createOnboardingRoutes, type OnboardingStore } from './routes/onboarding.js';
import { createReminderRoutes, type ReminderDeps } from './routes/reminders.js';
import { createSummaryApp, type SummaryStore } from './routes/summary.js';
import type { Store } from './store.js';

type Env = { Variables: { userId: string; token: string } };

const fail = (reason: ApiErrorCode) => ({ ok: false as const, reason });

export interface CreateAppOptions {
  store: Store | null;
  origins?: string[];
  onboarding?: OnboardingStore | null;
  daily?: DailyStore | null;
  summary?: SummaryStore | null;
  reminders?: ReminderDeps;
}

/** API for the app. The app never talks to Supabase directly (ADR 0003). */
export function createApp(options: CreateAppOptions) {
  const app = new Hono<Env>();

  app.use('*', async (c, next) => {
    c.header('Cache-Control', 'no-store');
    c.header('X-Content-Type-Options', 'nosniff');
    await next();
  });
  app.use('/api/*', cors({
    origin: (origin) => (options.origins?.includes(origin) ? origin : undefined),
    allowMethods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  }));
  app.use('/api/*', bodyLimit({ maxSize: 16 * 1024, onError: (c) => c.json(fail('invalid'), 413) }));

  app.get('/api/health', (c) => c.json({ ready: !!options.store }));

  // Consent must precede every research/health write (onboarding-research-flow.md §1).
  // Fail open only when no onboarding store is wired (test-only configs); production always wires it.
  const consentSaved = async (token: string, userId: string): Promise<boolean> => {
    if (!options.onboarding) return true;
    const counts = await options.onboarding.getOnboardingCounts(token, userId);
    return counts.consentSaved;
  };

  // Public auth + onboarding routes (/api/auth/* and /api/me/onboarding|consent|demographics|who5).
  if (options.onboarding !== undefined) {
    app.route('/', createOnboardingRoutes({ store: options.onboarding }));
  }

  // Everything below needs a signed-in participant.
  app.use('/api/me/*', async (c, next) => {
    if (!options.store) return c.json(fail('unavailable'), 503);
    const token = c.req.header('Authorization')?.match(/^Bearer (.+)$/)?.[1];
    const userId = token ? await options.store.verify(token) : null;
    if (!token || !userId) return c.json(fail('unauthorized'), 401);
    c.set('userId', userId);
    c.set('token', token);
    await next();
  });

  // FR2: energy check-in.
  app.post('/api/me/check-ins', async (c) => {
    let raw: unknown;
    try { raw = await c.req.json(); } catch { return c.json(fail('invalid'), 400); }
    const parsed = CheckInRequest.safeParse(raw);
    if (!parsed.success) return c.json(fail('invalid'), 400);
    if (!(await consentSaved(c.get('token'), c.get('userId')))) return c.json(fail('invalid'), 400);
    const id = await options.store!.insertCheckIn(c.get('token'), c.get('userId'), parsed.data);
    return c.json({ ok: true as const, id }, 201);
  });

  // FR11: a batch of usage events. Identity comes from the token, receipt time from the database.
  app.post('/api/me/usage-events', async (c) => {
    let raw: unknown;
    try { raw = await c.req.json(); } catch { return c.json(fail('invalid'), 400); }
    const parsed = UsageEventBatch.safeParse(raw);
    if (!parsed.success) return c.json(fail('invalid'), 400);
    await options.store!.insertUsageEvents(c.get('token'), c.get('userId'), parsed.data.events);
    return c.json({ ok: true as const, accepted: parsed.data.events.length }, 202);
  });

  if (options.daily !== undefined) {
    app.route('/', createDailyRoutes({ store: options.daily, consentSaved }));
  }
  if (options.summary !== undefined) {
    app.route('/', createSummaryApp({ store: options.summary, consentSaved }));
  }
  if (options.reminders) {
    app.route('/', createReminderRoutes(options.reminders));
  }

  app.onError((_error, c) => c.json(fail('unavailable'), 500));
  return app;
}
