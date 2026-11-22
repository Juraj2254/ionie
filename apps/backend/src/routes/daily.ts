import { Hono } from 'hono';
import { createClient } from '@supabase/supabase-js';
import {
  AdherenceRequest,
  DailyTaskRequest,
  type ApiErrorCode,
  type RecommendationResponse,
  type TodayStateResponse,
} from '@ionie/contracts';
import {
  asksKss,
  recommendSlot,
  showsRecommendations,
  studyDay,
  windowForHour,
  type SlotCheckIn,
  type SlotRecommendation,
} from '@ionie/decisions';
import { z } from 'zod';

type DailyEnv = { Variables: { userId: string; token: string } };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const LocalDateParam = z.string().regex(ISO_DATE);
const RecommendationRequestBody = z.object({ localDate: LocalDateParam.optional() }).strict();

const fail = (reason: ApiErrorCode) => ({ ok: false as const, reason });

function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const DAY_MS = 86_400_000;

/**
 * Accepts a client localDate only within ±1 day of the server's Europe/Zagreb
 * date, so the client cannot unlock a later study phase or write future-dated
 * research rows. Returns the resolved date, or null when the client date is out
 * of range.
 */
function acceptLocalDate(client: string | undefined, now: Date): string | null {
  const server = formatZagrebDate(now);
  if (!client) return server;
  const diff = Math.abs(Date.parse(`${client}T00:00:00Z`) - Date.parse(`${server}T00:00:00Z`));
  return diff <= DAY_MS ? client : null;
}

const ZAGREB_DATE_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Zagreb',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function formatZagrebDate(d: Date): string {
  return ZAGREB_DATE_FORMATTER.format(d);
}

export interface StoredDailyTask {
  id: string;
  title: string | null;
  skipped: boolean;
}

/**
 * Data access for the daily loop routes (GET /api/me/today, POST /api/me/tasks,
 * POST /api/me/recommendations, POST /api/me/adherence).
 * Every call forwards the participant's JWT so Supabase RLS applies (ADR 0003).
 */
export interface DailyStore {
  verify(token: string): Promise<string | null>;
  getCohortStartDate(token: string, userId: string): Promise<string | null>;
  listCheckIns(token: string, userId: string): Promise<SlotCheckIn[]>;
  getDailyTask(token: string, userId: string, taskDate: string): Promise<StoredDailyTask | null>;
  insertDailyTask(
    token: string,
    userId: string,
    input: { taskDate: string; title: string | null; skipped: boolean },
  ): Promise<string>;
  getRecommendationForDate(token: string, userId: string, recDate: string): Promise<RecommendationResponse | null>;
  insertRecommendation(
    token: string,
    userId: string,
    recDate: string,
    rec: SlotRecommendation,
  ): Promise<RecommendationResponse>;
  findPendingAdherenceRecommendationId(token: string, userId: string, beforeDate: string): Promise<string | null>;
  insertAdherence(
    token: string,
    userId: string,
    recommendationId: string,
    answer: AdherenceRequest['answer'],
  ): Promise<string>;
  hasFinalWho5(token: string, userId: string): Promise<boolean>;
}

interface RecommendationRow {
  id: string;
  slot_window: RecommendationResponse['slot'];
  slot_block: RecommendationResponse['block'];
  rule_id: RecommendationResponse['ruleId'];
  morning_avg: number | null;
  afternoon_avg: number | null;
  morning_count: number | null;
  afternoon_count: number | null;
  explanation: string | null;
}

function mapRecommendationRow(row: RecommendationRow): RecommendationResponse {
  return {
    id: row.id,
    slot: row.slot_window,
    block: row.slot_block,
    ruleId: row.rule_id,
    morningAvg: row.morning_avg === null ? null : Number(row.morning_avg),
    afternoonAvg: row.afternoon_avg === null ? null : Number(row.afternoon_avg),
    morningCount: row.morning_count ?? 0,
    afternoonCount: row.afternoon_count ?? 0,
    explanation: row.explanation ?? '',
  };
}

/** Supabase-backed DailyStore using the publishable key + participant JWT (RLS). */
export function createSupabaseDailyStore(url: string, anonKey: string): DailyStore {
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

    async getCohortStartDate(token, userId) {
      const { data, error } = await asUser(token)
        .from('profiles')
        .select('cohort_start_date')
        .eq('id', userId)
        .maybeSingle();
      if (error) throw new Error(`profile lookup failed: ${error.message}`);
      return (data as { cohort_start_date: string } | null)?.cohort_start_date ?? null;
    },

    async listCheckIns(token, userId) {
      const { data, error } = await asUser(token)
        .from('check_ins')
        .select('cognitive_energy, local_hour, created_at')
        .eq('user_id', userId)
        .not('cognitive_energy', 'is', null)
        .order('created_at', { ascending: true });
      if (error) throw new Error(`check-ins lookup failed: ${error.message}`);
      return (data as { cognitive_energy: number; local_hour: number; created_at: string }[]).map((row) => ({
        localDate: formatZagrebDate(new Date(row.created_at)),
        localHour: row.local_hour,
        cognitive: row.cognitive_energy,
        createdAt: row.created_at,
      }));
    },

    async getDailyTask(token, userId, taskDate) {
      const { data, error } = await asUser(token)
        .from('daily_tasks')
        .select('id, title, skipped')
        .eq('user_id', userId)
        .eq('task_date', taskDate)
        .maybeSingle();
      if (error) throw new Error(`daily task lookup failed: ${error.message}`);
      return (data as StoredDailyTask | null) ?? null;
    },

    async insertDailyTask(token, userId, input) {
      const client = asUser(token);
      const { data, error } = await client
        .from('daily_tasks')
        .insert({
          user_id: userId,
          task_date: input.taskDate,
          title: input.title,
          skipped: input.skipped,
        })
        .select('id')
        .single();
      if (error) {
        if (error.code === '23505') {
          const { data: existing, error: lookupError } = await client
            .from('daily_tasks')
            .select('id')
            .eq('user_id', userId)
            .eq('task_date', input.taskDate)
            .single();
          if (lookupError || !existing) {
            throw new Error(`daily task duplicate lookup failed: ${lookupError?.message ?? 'missing row'}`);
          }
          return (existing as { id: string }).id;
        }
        throw new Error(`daily task insert failed: ${error.message}`);
      }
      return (data as { id: string }).id;
    },

    async getRecommendationForDate(token, userId, recDate) {
      const { data, error } = await asUser(token)
        .from('recommendations')
        .select('id, slot_window, slot_block, rule_id, morning_avg, afternoon_avg, morning_count, afternoon_count, explanation')
        .eq('user_id', userId)
        .eq('rec_date', recDate)
        .maybeSingle();
      if (error) throw new Error(`recommendation lookup failed: ${error.message}`);
      return data ? mapRecommendationRow(data as RecommendationRow) : null;
    },

    async insertRecommendation(token, userId, recDate, rec) {
      const { data, error } = await asUser(token)
        .from('recommendations')
        .insert({
          user_id: userId,
          rec_date: recDate,
          slot_window: rec.slot,
          slot_block: rec.block,
          rule_id: rec.ruleId,
          morning_avg: rec.morningAvg,
          afternoon_avg: rec.afternoonAvg,
          morning_count: rec.morningCount,
          afternoon_count: rec.afternoonCount,
          explanation: rec.explanation,
        })
        .select('id, slot_window, slot_block, rule_id, morning_avg, afternoon_avg, morning_count, afternoon_count, explanation')
        .single();
      if (error) throw new Error(`recommendation insert failed: ${error.message}`);
      return mapRecommendationRow(data as RecommendationRow);
    },

    async findPendingAdherenceRecommendationId(token, userId, beforeDate) {
      const client = asUser(token);
      const { data: recs, error: recError } = await client
        .from('recommendations')
        .select('id')
        .eq('user_id', userId)
        .lt('rec_date', beforeDate)
        .order('rec_date', { ascending: false })
        .limit(1);
      if (recError) throw new Error(`previous recommendation lookup failed: ${recError.message}`);
      const latest = (recs as { id: string }[])[0];
      if (!latest) return null;

      const { data: existing, error: adhError } = await client
        .from('adherence')
        .select('id')
        .eq('user_id', userId)
        .eq('recommendation_id', latest.id)
        .maybeSingle();
      if (adhError) throw new Error(`adherence lookup failed: ${adhError.message}`);
      return existing ? null : latest.id;
    },

    async insertAdherence(token, userId, recommendationId, answer) {
      const { data, error } = await asUser(token)
        .from('adherence')
        .insert({
          user_id: userId,
          recommendation_id: recommendationId,
          followed: answer,
        })
        .select('id')
        .single();
      if (error) throw new Error(`adherence insert failed: ${error.message}`);
      return (data as { id: string }).id;
    },

    async hasFinalWho5(token, userId) {
      const { data, error } = await asUser(token)
        .from('who5_responses')
        .select('id')
        .eq('user_id', userId)
        .eq('phase', 'post')
        .maybeSingle();
      if (error) throw new Error(`who5 lookup failed: ${error.message}`);
      return data !== null;
    },
  };
}

/**
 * Daily loop Hono routes (Lane B):
 * - GET /api/me/today
 * - POST /api/me/tasks
 * - POST /api/me/recommendations
 * - POST /api/me/adherence
 */
export function createDailyRoutes(options: {
  store: DailyStore | null;
  now?: () => Date;
  consentSaved?: (token: string, userId: string) => Promise<boolean>;
}) {
  const app = new Hono<DailyEnv>();
  const getNow = options.now ?? (() => new Date());
  const requireConsent = async (token: string, userId: string): Promise<boolean> => {
    if (!options.consentSaved) return true;
    return options.consentSaved(token, userId);
  };

  app.use('/api/me/*', async (c, next) => {
    if (!options.store) return c.json(fail('unavailable'), 503);
    if (c.get('userId') && c.get('token')) {
      await next();
      return;
    }
    const token = c.req.header('Authorization')?.match(/^Bearer (.+)$/)?.[1];
    const userId = token ? await options.store.verify(token) : null;
    if (!token || !userId) return c.json(fail('unauthorized'), 401);
    c.set('userId', userId);
    c.set('token', token);
    await next();
  });

  // Aggregate state for Home / Today (H1, B2–B5).
  app.get('/api/me/today', async (c) => {
    const queryDate = c.req.query('localDate');
    let localDate: string;
    if (queryDate !== undefined) {
      const parsedDate = LocalDateParam.safeParse(queryDate);
      if (!parsedDate.success) return c.json(fail('invalid'), 400);
      localDate = parsedDate.data;
    } else {
      localDate = formatZagrebDate(getNow());
    }

    const store = options.store!;
    const token = c.get('token');
    const userId = c.get('userId');

    const [cohortStartDate, checkIns, task, recommendation, pendingAdherenceRecId, finalWho5] = await Promise.all([
      store.getCohortStartDate(token, userId),
      store.listCheckIns(token, userId),
      store.getDailyTask(token, userId, localDate),
      store.getRecommendationForDate(token, userId, localDate),
      store.findPendingAdherenceRecommendationId(token, userId, localDate),
      store.hasFinalWho5(token, userId),
    ]);

    const day = cohortStartDate ? studyDay(parseLocalDate(cohortStartDate), parseLocalDate(localDate)) : 1;
    const canRecommend = showsRecommendations(day);
    const todayEntries = checkIns.filter((entry) => entry.localDate === localDate);
    const morningDone = todayEntries.some((entry) => windowForHour(entry.localHour) === 'morning');
    const afternoonDone = todayEntries.some((entry) => windowForHour(entry.localHour) === 'afternoon');

    const body: TodayStateResponse = {
      studyDay: day,
      showsRecommendations: canRecommend,
      asksKss: asksKss(day),
      morningDone,
      afternoonDone,
      pendingAdherenceRecommendationId: canRecommend ? pendingAdherenceRecId : null,
      taskTitle: canRecommend ? (task?.title ?? null) : null,
      taskSkipped: canRecommend ? (task?.skipped ?? false) : false,
      recommendation: canRecommend ? recommendation : null,
      needsFinalCheck: day >= 17 && !finalWho5,
    };

    return c.json(body, 200);
  });

  // FR4: Today's single most important task (one line or skipped). Insert-only.
  app.post('/api/me/tasks', async (c) => {
    let raw: unknown;
    try {
      raw = await c.req.json();
    } catch {
      return c.json(fail('invalid'), 400);
    }
    const parsed = DailyTaskRequest.safeParse(raw);
    if (!parsed.success) return c.json(fail('invalid'), 400);

    const store = options.store!;
    const token = c.get('token');
    const userId = c.get('userId');
    const taskDate = acceptLocalDate(parsed.data.localDate, getNow());
    if (!taskDate) return c.json(fail('invalid'), 400);
    if (!(await requireConsent(token, userId))) return c.json(fail('invalid'), 400);

    const cohortStartDate = await store.getCohortStartDate(token, userId);
    const day = cohortStartDate ? studyDay(parseLocalDate(cohortStartDate), parseLocalDate(taskDate)) : 1;
    if (!showsRecommendations(day)) {
      return c.json(fail('invalid'), 400);
    }

    const skipped = parsed.data.skipped === true;
    const id = await store.insertDailyTask(token, userId, {
      taskDate,
      title: skipped ? null : (parsed.data.title ?? null),
      skipped,
    });
    return c.json({ ok: true as const, id }, 201);
  });

  // FR5: Compute and persist deterministic slot recommendation v1 (ADR 0008).
  app.post('/api/me/recommendations', async (c) => {
    let requestedDate: string | undefined;
    const text = await c.req.text();
    if (text.trim().length > 0) {
      let raw: unknown;
      try {
        raw = JSON.parse(text);
      } catch {
        return c.json(fail('invalid'), 400);
      }
      const parsed = RecommendationRequestBody.safeParse(raw);
      if (!parsed.success) return c.json(fail('invalid'), 400);
      requestedDate = parsed.data.localDate;
    }

    const store = options.store!;
    const token = c.get('token');
    const userId = c.get('userId');
    const localDate = acceptLocalDate(requestedDate, getNow());
    if (!localDate) return c.json(fail('invalid'), 400);
    if (!(await requireConsent(token, userId))) return c.json(fail('invalid'), 400);

    const cohortStartDate = await store.getCohortStartDate(token, userId);
    const day = cohortStartDate ? studyDay(parseLocalDate(cohortStartDate), parseLocalDate(localDate)) : 1;
    if (!showsRecommendations(day)) {
      return c.json(fail('invalid'), 400);
    }

    const existing = await store.getRecommendationForDate(token, userId, localDate);
    if (existing) return c.json(existing, 200);

    const checkIns = await store.listCheckIns(token, userId);
    const computed = recommendSlot(checkIns, localDate);
    const stored = await store.insertRecommendation(token, userId, localDate, computed);
    return c.json(stored, 201);
  });

  // FR7: One-tap adherence answer about yesterday's recommended slot. Insert-only.
  app.post('/api/me/adherence', async (c) => {
    let raw: unknown;
    try {
      raw = await c.req.json();
    } catch {
      return c.json(fail('invalid'), 400);
    }
    const parsed = AdherenceRequest.safeParse(raw);
    if (!parsed.success) return c.json(fail('invalid'), 400);

    const store = options.store!;
    const token = c.get('token');
    const userId = c.get('userId');
    if (!(await requireConsent(token, userId))) return c.json(fail('invalid'), 400);

    const recommendationId =
      parsed.data.recommendationId ??
      (await store.findPendingAdherenceRecommendationId(token, userId, formatZagrebDate(getNow())));
    if (!recommendationId) return c.json(fail('invalid'), 400);

    const id = await store.insertAdherence(token, userId, recommendationId, parsed.data.answer);
    return c.json({ ok: true as const, id }, 201);
  });

  app.onError((_error, c) => c.json(fail('unavailable'), 500));
  return app;
}
