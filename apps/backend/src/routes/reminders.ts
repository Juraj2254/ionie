import { timingSafeEqual } from 'node:crypto';
import { Hono, type Context } from 'hono';
import { createClient } from '@supabase/supabase-js';
import webpush from 'web-push';
import { PushSubscriptionRequest, type ApiErrorCode } from '@ionie/contracts';
import { STUDY_DAYS, asksKss, studyDay } from '@ionie/decisions';

/**
 * FR3 / FR9 check-in reminders (ADR 0005).
 *
 * - `POST|DELETE /api/me/push-subscriptions`: a participant adds or removes one device.
 * - `GET|POST /api/cron/reminders`: the scheduler's entry point, protected by `CRON_SECRET`.
 *   Vercel Cron calls with GET and `Authorization: Bearer $CRON_SECRET`; other schedulers may POST.
 *
 * Reminders go out only at 10:00 and 16:00 Croatian time, on study days 1–17.
 * Web Push goes to every stored device; on days that also carry the sleepiness
 * item (days 1–3 and 15–17) an e-mail with a check-in link goes out too, because
 * iPhone web push needs the app on the home screen. Any other hour sends nothing.
 *
 * The module is a self-contained Hono app: mount it with `app.route('/', createReminderRoutes(...))`.
 */

export type ReminderSlot = 'morning' | 'afternoon';

export const REMINDER_TIME_ZONE = 'Europe/Zagreb';
export const REMINDER_HOURS: Record<ReminderSlot, number> = { morning: 10, afternoon: 16 };
export const DEFAULT_APP_URL = 'https://app.ionie.io';
export const REMINDER_SENDER = { name: 'ionie', email: 'hello@ionie.io' } as const;

// ---------------------------------------------------------------------------
// Copy. Warm, plain product language only: never research or study terms.

export type ReminderMessage = { title: string; body: string; url: string; slot: ReminderSlot; tag: string };
export type ReminderEmail = { subject: string; text: string; html: string };

const COPY: Record<ReminderSlot, { title: string; body: string }> = {
  morning: { title: "How's your energy?", body: '15-second check-in. Tap to start.' },
  afternoon: { title: 'Afternoon check-in', body: "How's your energy right now? It takes 15 seconds." },
};

export function checkInUrl(appUrl: string, slot: ReminderSlot): string {
  const url = new URL('/', appUrl);
  url.searchParams.set('source', 'notification');
  url.searchParams.set('slot', slot);
  return url.toString();
}

/** Web Push payload. The service worker reads `title`, `body`, `url` and `tag`. */
export function reminderMessage(slot: ReminderSlot, appUrl = DEFAULT_APP_URL): ReminderMessage {
  return { ...COPY[slot], url: checkInUrl(appUrl, slot), slot, tag: `ionie-check-in-${slot}` };
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export function reminderEmail(slot: ReminderSlot, appUrl = DEFAULT_APP_URL): ReminderEmail {
  const { title, body } = COPY[slot];
  const url = checkInUrl(appUrl, slot);
  const footer = "You get this because you use ionie. It comes at 10:00 and 16:00 on a few days only.";
  return {
    subject: title,
    text: `${body}\n\nCheck in: ${url}\n\n${footer}\n`,
    html:
      `<p style="font-family:Nunito,Arial,sans-serif;font-size:16px">${escapeHtml(body)}</p>` +
      `<p><a href="${escapeHtml(url)}" style="font-family:Nunito,Arial,sans-serif;font-size:16px">Check in now</a></p>` +
      `<p style="font-family:Nunito,Arial,sans-serif;font-size:12px;color:#666">${escapeHtml(footer)}</p>`,
  };
}

// ---------------------------------------------------------------------------
// Schedule (pure).

/** Calendar date and hour in Croatia for an instant. */
export function zagrebClock(now: Date): { date: string; hour: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: REMINDER_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
    }).formatToParts(now).map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}

/** The slot whose reminder hour this is, otherwise null. A run anywhere in 10:00–10:59 counts as 10:00. */
export function slotForHour(hour: number): ReminderSlot | null {
  if (hour === REMINDER_HOURS.morning) return 'morning';
  if (hour === REMINDER_HOURS.afternoon) return 'afternoon';
  return null;
}

const localDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y!, m! - 1, d!);
};

export type ReminderRecipient = {
  userId: string;
  /** Sign-in address; null when unknown. Used only for the check-in link fallback. */
  email: string | null;
  /** profiles.cohort_start_date (YYYY-MM-DD): day 1 of the study for this participant. */
  cohortStartDate: string;
  subscriptions: PushSubscriptionRequest[];
};

export type ReminderPlan = { userId: string; day: number; push: PushSubscriptionRequest[]; email: string | null };

/** Who gets what for one slot on one Croatian calendar date. Days outside 1–17 get nothing. */
export function planReminders(recipients: readonly ReminderRecipient[], todayIso: string): ReminderPlan[] {
  const today = localDate(todayIso);
  const plans: ReminderPlan[] = [];
  for (const r of recipients) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.cohortStartDate)) continue;
    const day = studyDay(localDate(r.cohortStartDate), today);
    if (day < 1 || day > STUDY_DAYS) continue;
    const email = asksKss(day) && r.email ? r.email : null;
    if (r.subscriptions.length === 0 && !email) continue;
    plans.push({ userId: r.userId, day, push: r.subscriptions, email });
  }
  return plans;
}

// ---------------------------------------------------------------------------
// Ports. Tests pass fakes; production adapters are below.

/** Participant-scoped writes. Each call carries the participant's token, so RLS applies. */
export interface SubscriptionStore {
  save(token: string, userId: string, subscription: PushSubscriptionRequest): Promise<void>;
  remove(token: string, userId: string, endpoint: string): Promise<void>;
}

/**
 * Cross-participant read for the scheduler. RLS with the publishable key cannot
 * provide this (one participant may never read another's rows), so it needs a
 * dedicated server-side path; see the session record for the proposal.
 */
export interface RecipientSource {
  list(): Promise<ReminderRecipient[]>;
  /** Drops a device the push service reported as gone (404/410). */
  forget(userId: string, endpoint: string): Promise<void>;
}

export type PushResult = 'sent' | 'gone' | 'failed';
export interface PushSender {
  send(subscription: PushSubscriptionRequest, message: ReminderMessage): Promise<PushResult>;
}
export interface MailSender {
  send(to: string, email: ReminderEmail): Promise<boolean>;
}

export type ReminderDeps = {
  verify: ((token: string) => Promise<string | null>) | null;
  subscriptions: SubscriptionStore | null;
  recipients: RecipientSource | null;
  push: PushSender | null;
  mail: MailSender | null;
  cronSecret: string | undefined;
  appUrl?: string;
  now?: () => Date;
};

export type ReminderRunResult = {
  ok: true;
  slot: ReminderSlot | null;
  date: string;
  sentAt: string;
  recipients: number;
  push: { sent: number; gone: number; failed: number };
  email: { sent: number; failed: number };
};

const fail = (reason: ApiErrorCode) => ({ ok: false as const, reason });

/** Constant-time check of `Authorization: Bearer <CRON_SECRET>`. */
export function cronAuthorized(header: string | undefined, secret: string | undefined): boolean {
  if (!secret || !header) return false;
  const given = Buffer.from(header);
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function runReminders(deps: ReminderDeps, now: Date): Promise<ReminderRunResult> {
  const { date, hour } = zagrebClock(now);
  const slot = slotForHour(hour);
  const result: ReminderRunResult = {
    ok: true, slot, date, sentAt: now.toISOString(), recipients: 0,
    push: { sent: 0, gone: 0, failed: 0 }, email: { sent: 0, failed: 0 },
  };
  if (!slot || !deps.recipients) return result;

  const plans = planReminders(await deps.recipients.list(), date);
  result.recipients = plans.length;
  const message = reminderMessage(slot, deps.appUrl);
  const email = reminderEmail(slot, deps.appUrl);

  await Promise.all(plans.map(async (plan) => {
    if (deps.push) {
      for (const sub of plan.push) {
        const outcome = await deps.push.send(sub, message).catch((): PushResult => 'failed');
        result.push[outcome] += 1;
        if (outcome === 'gone') await deps.recipients!.forget(plan.userId, sub.endpoint).catch(() => undefined);
      }
    }
    if (deps.mail && plan.email) {
      const ok = await deps.mail.send(plan.email, email).catch(() => false);
      result.email[ok ? 'sent' : 'failed'] += 1;
    }
  }));
  return result;
}

// ---------------------------------------------------------------------------
// Routes.

type Env = { Variables: { userId: string; token: string } };

const RemoveSubscriptionRequest = PushSubscriptionRequest.pick({ endpoint: true });

export function createReminderRoutes(deps: ReminderDeps) {
  const app = new Hono<Env>();

  // Reuses the identity set by the parent app's /api/me/* middleware; verifies itself when mounted alone.
  app.use('/api/me/push-subscriptions', async (c, next) => {
    if (!deps.verify || !deps.subscriptions) return c.json(fail('unavailable'), 503);
    if (!c.get('userId')) {
      const token = c.req.header('Authorization')?.match(/^Bearer (.+)$/)?.[1];
      const userId = token ? await deps.verify(token) : null;
      if (!token || !userId) return c.json(fail('unauthorized'), 401);
      c.set('userId', userId);
      c.set('token', token);
    }
    await next();
  });

  const readJson = async (c: Context<Env>) => {
    try { return { ok: true as const, value: (await c.req.json()) as unknown }; } catch { return { ok: false as const }; }
  };

  app.post('/api/me/push-subscriptions', async (c) => {
    const raw = await readJson(c);
    const parsed = raw.ok ? PushSubscriptionRequest.safeParse(raw.value) : null;
    if (!parsed?.success) return c.json(fail('invalid'), 400);
    if (!parsed.data.endpoint.startsWith('https://')) return c.json(fail('invalid'), 400);
    await deps.subscriptions!.save(c.get('token'), c.get('userId'), parsed.data);
    return c.json({ ok: true as const }, 201);
  });

  app.delete('/api/me/push-subscriptions', async (c) => {
    const raw = await readJson(c);
    const parsed = raw.ok ? RemoveSubscriptionRequest.safeParse(raw.value) : null;
    if (!parsed?.success) return c.json(fail('invalid'), 400);
    await deps.subscriptions!.remove(c.get('token'), c.get('userId'), parsed.data.endpoint);
    return c.json({ ok: true as const }, 200);
  });

  const cron = async (c: Context<Env>) => {
    if (!deps.cronSecret) return c.json(fail('unavailable'), 503);
    if (!cronAuthorized(c.req.header('Authorization'), deps.cronSecret)) return c.json(fail('unauthorized'), 401);
    if (!deps.recipients || (!deps.push && !deps.mail)) return c.json(fail('unavailable'), 503);
    const result = await runReminders(deps, (deps.now ?? (() => new Date()))());
    // Actual send time and counts only; never addresses or endpoints (ADR 0005: log the send time).
    console.info('reminders', JSON.stringify({ ...result }));
    return c.json(result, 200);
  };
  app.get('/api/cron/reminders', cron);
  app.post('/api/cron/reminders', cron);

  return app;
}

// ---------------------------------------------------------------------------
// Production adapters.

export function createSupabaseSubscriptionStore(url: string, anonKey: string): SubscriptionStore {
  if (anonKey.startsWith('sb_secret_')) throw new Error('SUPABASE_ANON_KEY holds a secret key; use the publishable key so RLS applies.');
  const asUser = (token: string) =>
    createClient(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
  return {
    async save(token, userId, s) {
      // Insert-only policy (no update): a re-sent device is a duplicate and is ignored.
      const { error } = await asUser(token)
        .from('push_subscriptions')
        .upsert({ user_id: userId, endpoint: s.endpoint, p256dh: s.p256dh, auth: s.auth }, { onConflict: 'user_id,endpoint', ignoreDuplicates: true });
      if (error) throw new Error(`push subscription insert failed: ${error.message}`);
    },
    async remove(token, userId, endpoint) {
      const { error } = await asUser(token).from('push_subscriptions').delete().eq('user_id', userId).eq('endpoint', endpoint);
      if (error) throw new Error(`push subscription delete failed: ${error.message}`);
    },
  };
}

export function createWebPushSender(vapid: { publicKey: string; privateKey: string; subject: string }): PushSender {
  return {
    async send(s, message) {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify(message),
          { vapidDetails: vapid, TTL: 60 * 60, urgency: 'normal', topic: message.tag.slice(0, 32) },
        );
        return 'sent';
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        return status === 404 || status === 410 ? 'gone' : 'failed';
      }
    },
  };
}

/** Brevo transactional e-mail API. The key stays server-side (ADR 0009). */
export function createBrevoMailer(apiKey: string, fetchImpl: typeof fetch = fetch): MailSender {
  return {
    async send(to, email) {
      const response = await fetchImpl('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        signal: AbortSignal.timeout(10_000),
        headers: { 'api-key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          sender: REMINDER_SENDER,
          to: [{ email: to }],
          subject: email.subject,
          textContent: email.text,
          htmlContent: email.html,
          tags: ['check-in-reminder'],
        }),
      });
      return response.ok;
    },
  };
}

/**
 * Builds the dependencies from server-only environment variables. Anything
 * missing disables only its part: no VAPID keys → no push, no Brevo key → no
 * e-mail, no CRON_SECRET → the cron route answers 503.
 */
export function remindersFromEnv(
  env: Record<string, string | undefined>,
  options: { verify: ReminderDeps['verify']; recipients?: RecipientSource | null },
): ReminderDeps {
  const { SUPABASE_URL, SUPABASE_ANON_KEY, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, BREVO_API_KEY } = env;
  return {
    verify: options.verify,
    subscriptions: SUPABASE_URL && SUPABASE_ANON_KEY ? createSupabaseSubscriptionStore(SUPABASE_URL, SUPABASE_ANON_KEY) : null,
    recipients: options.recipients ?? null,
    push: VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY && VAPID_SUBJECT
      ? createWebPushSender({ publicKey: VAPID_PUBLIC_KEY, privateKey: VAPID_PRIVATE_KEY, subject: VAPID_SUBJECT })
      : null,
    mail: BREVO_API_KEY ? createBrevoMailer(BREVO_API_KEY) : null,
    cronSecret: env.CRON_SECRET || undefined,
    appUrl: env.APP_URL || DEFAULT_APP_URL,
  };
}
