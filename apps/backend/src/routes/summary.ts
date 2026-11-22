import { createClient } from '@supabase/supabase-js';
import { Hono } from 'hono';
import { z } from 'zod';
import {
  EnergyProfileResponse,
  FinalFeedbackRequest,
  WeeklySummaryResponse,
  type ApiErrorCode,
  type WeeklySummaryDay,
} from '@ionie/contracts';

export type SummaryEnv = { Variables: { userId: string; token: string } };

/** Raw check-in row needed to compute FR6 profile and FR8 weekly summary. */
export interface SummaryCheckInRow {
  cognitiveEnergy: number;
  localHour: number;
  /** ISO 8601 timestamp from Supabase `created_at`. */
  createdAt: string;
}

export interface DeleteAccountResult {
  deleted: boolean;
  /** Present when deletion could not run because server admin credentials are missing. */
  reason?: 'admin_key_missing';
}

/**
 * Data access required by Lane C routes (C1 profile, C2 weekly summary,
 * C4 final feedback, and account deletion).
 *
 * All reads and writes forward the participant's JWT so Supabase RLS applies.
 * Account deletion is the single exception: deleting a row from `auth.users`
 * requires `SUPABASE_SERVICE_ROLE_KEY` (or a dedicated SECURITY DEFINER RPC)
 * after the participant's JWT has already been verified.
 */
export interface SummaryStore {
  verify(token: string): Promise<string | null>;
  listCheckIns(token: string, userId: string): Promise<SummaryCheckInRow[]>;
  getCohortStartDate(token: string, userId: string): Promise<string | null>;
  insertFinalFeedback(token: string, userId: string, input: FinalFeedbackRequest): Promise<{ id: string; alreadySubmitted: boolean }>;
  deleteAccount(token: string, userId: string): Promise<DeleteAccountResult>;
}

/** Explicit confirmation body required for DELETE /api/me/account. */
export const AccountDeletionRequest = z.object({
  confirm: z.literal('DELETE'),
});
export type AccountDeletionRequest = z.infer<typeof AccountDeletionRequest>;

const MORNING_START = 8;
const MORNING_END = 12;
const AFTERNOON_START = 13;
const AFTERNOON_END = 19;
const PILOT_TIMEZONE = 'Europe/Zagreb';
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const fail = (reason: ApiErrorCode) => ({ ok: false as const, reason });
const round2 = (n: number) => Math.round(n * 100) / 100;

function windowForHour(localHour: number): 'morning' | 'afternoon' | null {
  if (localHour >= MORNING_START && localHour <= MORNING_END) return 'morning';
  if (localHour >= AFTERNOON_START && localHour <= AFTERNOON_END) return 'afternoon';
  return null;
}

/** Formats an ISO timestamp as YYYY-MM-DD in the pilot timezone (Europe/Zagreb). */
export function toLocalDate(isoTimestamp: string, timeZone = PILOT_TIMEZONE): string {
  if (ISO_DATE_RE.test(isoTimestamp)) return isoTimestamp;
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return isoTimestamp.slice(0, 10);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** Adds `offsetDays` calendar days to a YYYY-MM-DD string in UTC (no DST drift). */
function addIsoDays(isoDate: string, offsetDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offsetDays));
  return dt.toISOString().slice(0, 10);
}

/**
 * Keeps only the first valid check-in per (localDate, window), matching
 * packages/decisions/src/slot.ts and docs/product/pilot-study.md.
 */
function selectFirstPerDayWindow(
  rows: readonly SummaryCheckInRow[],
  timeZone = PILOT_TIMEZONE,
): Map<string, { date: string; window: 'morning' | 'afternoon'; cognitiveEnergy: number; createdAt: string }> {
  const first = new Map<string, { date: string; window: 'morning' | 'afternoon'; cognitiveEnergy: number; createdAt: string }>();
  for (const row of rows) {
    const win = windowForHour(row.localHour);
    if (!win) continue;
    const date = toLocalDate(row.createdAt, timeZone);
    const key = `${date}:${win}`;
    const existing = first.get(key);
    if (!existing || row.createdAt < existing.createdAt) {
      first.set(key, { date, window: win, cognitiveEnergy: row.cognitiveEnergy, createdAt: row.createdAt });
    }
  }
  return first;
}

/** FR6: individual energy profile averages per day part from the user's own check-ins. */
export function computeEnergyProfile(
  rows: readonly SummaryCheckInRow[],
  timeZone = PILOT_TIMEZONE,
): EnergyProfileResponse {
  const first = selectFirstPerDayWindow(rows, timeZone);
  let morningSum = 0;
  let morningCount = 0;
  let afternoonSum = 0;
  let afternoonCount = 0;

  for (const entry of first.values()) {
    if (entry.window === 'morning') {
      morningSum += entry.cognitiveEnergy;
      morningCount += 1;
    } else {
      afternoonSum += entry.cognitiveEnergy;
      afternoonCount += 1;
    }
  }

  return EnergyProfileResponse.parse({
    morningAvg: morningCount > 0 ? round2(morningSum / morningCount) : null,
    afternoonAvg: afternoonCount > 0 ? round2(afternoonSum / afternoonCount) : null,
    morningCount,
    afternoonCount,
  });
}

/** FR8: 7-day weekly energy-pattern summary (morning/afternoon averages + lowest-energy dates). */
export function computeWeeklySummary(
  rows: readonly SummaryCheckInRow[],
  cohortStartDate: string,
  week: 1 | 2,
  timeZone = PILOT_TIMEZONE,
): WeeklySummaryResponse {
  const first = selectFirstPerDayWindow(rows, timeZone);
  const startOffset = week === 1 ? 0 : 7;

  const days: WeeklySummaryDay[] = [];
  const scoredDays: { date: string; mean: number }[] = [];

  for (let i = 0; i < 7; i += 1) {
    const date = addIsoDays(cohortStartDate, startOffset + i);
    const morning = first.get(`${date}:morning`)?.cognitiveEnergy ?? null;
    const afternoon = first.get(`${date}:afternoon`)?.cognitiveEnergy ?? null;
    const morningAvg = morning === null ? null : round2(morning);
    const afternoonAvg = afternoon === null ? null : round2(afternoon);

    days.push({ date, morningAvg, afternoonAvg });

    const present = [morningAvg, afternoonAvg].filter((v): v is number => v !== null);
    if (present.length > 0) {
      const mean = present.reduce((sum, v) => sum + v, 0) / present.length;
      scoredDays.push({ date, mean });
    }
  }

  let lowestEnergyDates: string[] = [];
  if (scoredDays.length > 0) {
    const minMean = Math.min(...scoredDays.map((d) => d.mean));
    lowestEnergyDates = scoredDays
      .filter((d) => Math.abs(d.mean - minMean) < 0.001)
      .map((d) => d.date);
  }

  return WeeklySummaryResponse.parse({
    week,
    days,
    lowestEnergyDates,
  });
}

function defaultWeekForCohort(cohortStartDate: string, todayIsoDate: string): 1 | 2 {
  const startMs = Date.parse(`${cohortStartDate}T00:00:00Z`);
  const todayMs = Date.parse(`${todayIsoDate}T00:00:00Z`);
  const dayNumber = Math.floor((todayMs - startMs) / 86_400_000) + 1;
  return dayNumber >= 8 ? 2 : 1;
}

/**
 * Registers Lane C routes onto an existing Hono app whose `/api/me/*` middleware
 * already verifies the Bearer token and sets `userId` and `token`.
 */
export function registerSummaryRoutes(app: Hono<SummaryEnv>, store: SummaryStore, options?: { now?: () => Date }) {
  const now = options?.now ?? (() => new Date());

  // FR6: individual energy profile.
  app.get('/api/me/profile', async (c) => {
    const rows = await store.listCheckIns(c.get('token'), c.get('userId'));
    return c.json(computeEnergyProfile(rows), 200);
  });

  // FR8: weekly energy-pattern summary (week 1 or week 2).
  app.get('/api/me/weekly-summary', async (c) => {
    const rawWeek = c.req.query('week');
    let week: 1 | 2 | null = null;
    if (rawWeek !== undefined) {
      if (rawWeek === '1') week = 1;
      else if (rawWeek === '2') week = 2;
      else return c.json(fail('invalid'), 400);
    }

    const token = c.get('token');
    const userId = c.get('userId');
    const [rows, cohortStart] = await Promise.all([
      store.listCheckIns(token, userId),
      store.getCohortStartDate(token, userId),
    ]);

    const todayIso = toLocalDate(now().toISOString());
    const startDate = cohortStart && ISO_DATE_RE.test(cohortStart) ? cohortStart : addIsoDays(todayIso, -6);
    const resolvedWeek = week ?? defaultWeekForCohort(startDate, todayIso);

    return c.json(computeWeeklySummary(rows, startDate, resolvedWeek), 200);
  });

  // C4: Day 17 final feedback (3 acceptance ratings 1-7 + optional open note).
  app.post('/api/me/final-feedback', async (c) => {
    let raw: unknown;
    try { raw = await c.req.json(); } catch { return c.json(fail('invalid'), 400); }
    const parsed = FinalFeedbackRequest.safeParse(raw);
    if (!parsed.success) return c.json(fail('invalid'), 400);

    const result = await store.insertFinalFeedback(c.get('token'), c.get('userId'), parsed.data);
    return c.json({ ok: true as const, id: result.id }, result.alreadySubmitted ? 200 : 201);
  });

  // C5 / Privacy: explicit permanent account deletion.
  // Requires `{ confirm: "DELETE" }` and server-side Supabase admin credentials
  // (`SUPABASE_SERVICE_ROLE_KEY`) because `auth.users` deletion cannot run with
  // the publishable anon key.
  app.delete('/api/me/account', async (c) => {
    let raw: unknown;
    try { raw = await c.req.json(); } catch { return c.json(fail('invalid'), 400); }
    const parsed = AccountDeletionRequest.safeParse(raw);
    if (!parsed.success) return c.json(fail('invalid'), 400);

    const result = await store.deleteAccount(c.get('token'), c.get('userId'));
    if (!result.deleted) return c.json(fail('unavailable'), 503);
    return c.json({ ok: true as const }, 200);
  });
}

/** Standalone Hono app for Lane C routes (used in tests or sub-router mounting). */
export function createSummaryApp(options: { store: SummaryStore | null; now?: () => Date }) {
  const app = new Hono<SummaryEnv>();

  app.use('/api/me/*', async (c, next) => {
    if (!options.store) return c.json(fail('unavailable'), 503);
    const token = c.req.header('Authorization')?.match(/^Bearer (.+)$/)?.[1];
    const userId = token ? await options.store.verify(token) : null;
    if (!token || !userId) return c.json(fail('unauthorized'), 401);
    c.set('userId', userId);
    c.set('token', token);
    await next();
  });

  if (options.store) {
    registerSummaryRoutes(app, options.store, { now: options.now });
  }

  app.onError((_error, c) => c.json(fail('unavailable'), 500));
  return app;
}

/**
 * Production Supabase implementation for Lane C routes.
 *
 * - Normal queries use `anonKey` + participant JWT so RLS applies.
 * - `deleteAccount` requires `serviceRoleKey` (`SUPABASE_SERVICE_ROLE_KEY` on Vercel)
 *   to delete the verified user from `auth.users` (which cascades to all tables).
 *   If `serviceRoleKey` is omitted, `deleteAccount` returns `{ deleted: false, reason: 'admin_key_missing' }`
 *   so the route responds 503 instead of failing silently.
 */
export function createSupabaseSummaryStore(
  url: string,
  anonKey: string,
  serviceRoleKey?: string,
): SummaryStore {
  if (anonKey.startsWith('sb_secret_')) {
    throw new Error('SUPABASE_ANON_KEY holds a secret key; use the publishable key so RLS applies.');
  }

  const asUser = (token: string) =>
    createClient(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

  return {
    async verify(token) {
      const { data, error } = await asUser(token).auth.getUser(token);
      return error || !data.user ? null : data.user.id;
    },

    async listCheckIns(token, userId) {
      const { data, error } = await asUser(token)
        .from('check_ins')
        .select('cognitive_energy, local_hour, created_at')
        .eq('user_id', userId)
        .not('cognitive_energy', 'is', null)
        .order('created_at', { ascending: true });
      if (error) throw new Error(`check-ins query failed: ${error.message}`);
      return (data ?? []).map((row) => ({
        cognitiveEnergy: Number(row.cognitive_energy),
        localHour: Number(row.local_hour),
        createdAt: String(row.created_at),
      }));
    },

    async getCohortStartDate(token, userId) {
      const { data, error } = await asUser(token)
        .from('profiles')
        .select('cohort_start_date')
        .eq('id', userId)
        .maybeSingle();
      if (error) throw new Error(`profile query failed: ${error.message}`);
      return data?.cohort_start_date ? String(data.cohort_start_date) : null;
    },

    async insertFinalFeedback(token, userId, input) {
      const client = asUser(token);
      const { data, error } = await client
        .from('final_feedback')
        .insert({
          user_id: userId,
          usefulness: input.usefulness,
          ease_of_use: input.easeOfUse,
          keep_using: input.keepUsing,
          open_note: input.openNote && input.openNote.length > 0 ? input.openNote : null,
        })
        .select('id')
        .single();

      if (!error && data) {
        return { id: String(data.id), alreadySubmitted: false };
      }

      // Idempotent retry: unique (user_id) already exists.
      if (error?.code === '23505') {
        const existing = await client
          .from('final_feedback')
          .select('id')
          .eq('user_id', userId)
          .single();
        if (existing.data) {
          return { id: String(existing.data.id), alreadySubmitted: true };
        }
      }

      throw new Error(`final feedback insert failed: ${error?.message ?? 'unknown'}`);
    },

    async deleteAccount(_token, userId) {
      if (!serviceRoleKey) {
        return { deleted: false, reason: 'admin_key_missing' };
      }
      const admin = createClient(url, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error } = await admin.auth.admin.deleteUser(userId);
      if (error) throw new Error(`account deletion failed: ${error.message}`);
      return { deleted: true };
    },
  };
}
