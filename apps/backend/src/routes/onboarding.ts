import { createClient } from '@supabase/supabase-js';
import { Hono } from 'hono';
import {
  AuthCodeRequest,
  AuthRefreshRequest,
  AuthVerifyRequest,
  ConsentRequest,
  DemographicsRequest,
  Who5Request,
  type ApiErrorCode,
  type AuthSessionResponse,
  type OnboardingSection,
  type OnboardingStatusResponse,
} from '@ionie/contracts';

export type OnboardingEnv = {
  Variables: {
    userId: string;
    token: string;
  };
};

export type AuthSendResult = { ok: true } | { ok: false; reason: 'rate_limited' | 'unavailable' };

export type AuthVerifyResult =
  | { ok: true; session: Omit<AuthSessionResponse, 'ok'> }
  | { ok: false; reason: 'unauthorized' | 'rate_limited' | 'unavailable' };

export type SaveResult = { created: boolean };

export type OnboardingCounts = {
  consentSaved: boolean;
  demographicsCount: number;
  who5Count: number;
};

/**
 * Data access for auth and onboarding routes (ADR 0003 & ADR 0004).
 * Auth routes use the publishable anon key; /api/me/* routes forward the
 * participant's Bearer token so Postgres RLS applies on every query.
 */
export interface OnboardingStore {
  verify(token: string): Promise<string | null>;
  sendAuthCode(email: string): Promise<AuthSendResult>;
  verifyAuthCode(email: string, code: string): Promise<AuthVerifyResult>;
  refreshSession(refreshToken: string): Promise<AuthVerifyResult>;
  getOnboardingCounts(token: string, userId: string): Promise<OnboardingCounts>;
  saveConsent(token: string, userId: string, input: ConsentRequest): Promise<SaveResult>;
  saveDemographics(token: string, userId: string, input: DemographicsRequest): Promise<SaveResult>;
  saveWho5(token: string, userId: string, input: Who5Request): Promise<SaveResult>;
}

const fail = (reason: ApiErrorCode) => ({ ok: false as const, reason });

/** Derives the next onboarding section strictly from verified database records. */
export function deriveOnboardingStatus(counts: OnboardingCounts): OnboardingStatusResponse {
  const demographicsCount = Math.max(0, Math.min(3, counts.demographicsCount));
  const who5Count = counts.who5Count >= 5 ? 5 : 0;
  let nextSection: OnboardingSection = 'complete';
  if (!counts.consentSaved) {
    nextSection = 'consent';
  } else if (demographicsCount < 3) {
    nextSection = 'demographics';
  } else if (who5Count < 5) {
    nextSection = 'who5';
  }
  return {
    nextSection,
    emailVerified: true,
    consentSaved: counts.consentSaved,
    demographicsCount,
    who5Count,
  };
}

function isRateLimitError(error: { status?: number; code?: string } | null): boolean {
  if (!error) return false;
  return error.status === 429 || error.code === 'over_email_send_rate_limit' || error.code === 'over_request_rate_limit';
}

/**
 * Supabase implementation of OnboardingStore (ADR 0003 & ADR 0004).
 * Never accepts a secret/service_role key.
 */
export function createSupabaseOnboardingStore(url: string, anonKey: string): OnboardingStore {
  if (anonKey.startsWith('sb_secret_')) {
    throw new Error('SUPABASE_ANON_KEY holds a secret key; use the publishable key so RLS applies.');
  }

  const anonClient = () =>
    createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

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

    async sendAuthCode(email) {
      const { error } = await anonClient().auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true },
      });
      if (!error) return { ok: true };
      if (isRateLimitError(error)) return { ok: false, reason: 'rate_limited' };
      return { ok: false, reason: 'unavailable' };
    },

    async verifyAuthCode(email, code) {
      const { data, error } = await anonClient().auth.verifyOtp({
        email,
        token: code,
        type: 'email',
      });
      if (error) {
        if (isRateLimitError(error)) return { ok: false, reason: 'rate_limited' };
        return { ok: false, reason: 'unauthorized' };
      }
      const session = data.session;
      if (!session?.access_token || !session.refresh_token || !session.expires_at) {
        return { ok: false, reason: 'unauthorized' };
      }
      return {
        ok: true,
        session: {
          accessToken: session.access_token,
          refreshToken: session.refresh_token,
          expiresAt: session.expires_at,
        },
      };
    },

    async refreshSession(refreshToken) {
      const { data, error } = await anonClient().auth.refreshSession({
        refresh_token: refreshToken,
      });
      if (error) {
        if (isRateLimitError(error)) return { ok: false, reason: 'rate_limited' };
        return { ok: false, reason: 'unauthorized' };
      }
      const session = data.session;
      if (!session?.access_token || !session.refresh_token || !session.expires_at) {
        return { ok: false, reason: 'unauthorized' };
      }
      return {
        ok: true,
        session: {
          accessToken: session.access_token,
          refreshToken: session.refresh_token,
          expiresAt: session.expires_at,
        },
      };
    },

    async getOnboardingCounts(token, userId) {
      const client = asUser(token);
      const [consentRes, demoRes, who5Res] = await Promise.all([
        client
          .from('consents')
          .select('id')
          .eq('user_id', userId)
          .eq('granted', true)
          .limit(1),
        client
          .from('demographic_responses')
          .select('item_id')
          .eq('user_id', userId),
        client
          .from('who5_responses')
          .select('id')
          .eq('user_id', userId)
          .eq('phase', 'baseline')
          .limit(1),
      ]);

      if (consentRes.error) throw new Error(`consent read failed: ${consentRes.error.message}`);
      if (demoRes.error) throw new Error(`demographics read failed: ${demoRes.error.message}`);
      if (who5Res.error) throw new Error(`who5 read failed: ${who5Res.error.message}`);

      const distinctItems = new Set((demoRes.data ?? []).map((row) => row.item_id as string));
      return {
        consentSaved: (consentRes.data?.length ?? 0) > 0,
        demographicsCount: Math.min(3, distinctItems.size),
        who5Count: (who5Res.data?.length ?? 0) > 0 ? 5 : 0,
      };
    },

    async saveConsent(token, userId, input) {
      const client = asUser(token);
      const existing = await client
        .from('consents')
        .select('id')
        .eq('user_id', userId)
        .eq('text_version', input.textVersion)
        .eq('granted', true)
        .limit(1);
      if (existing.error) throw new Error(`consent check failed: ${existing.error.message}`);
      if ((existing.data?.length ?? 0) > 0) return { created: false };

      const { error } = await client.from('consents').insert({
        user_id: userId,
        text_version: input.textVersion,
        granted: input.granted,
      });
      if (error) throw new Error(`consent insert failed: ${error.message}`);
      return { created: true };
    },

    async saveDemographics(token, userId, input) {
      const client = asUser(token);
      const existing = await client
        .from('demographic_responses')
        .select('item_id')
        .eq('user_id', userId);
      if (existing.error) throw new Error(`demographics check failed: ${existing.error.message}`);
      const existingIds = new Set((existing.data ?? []).map((r) => r.item_id as string));

      const rows = input.answers.map((a) => ({
        user_id: userId,
        item_id: a.itemId,
        item_code: a.itemCode,
        text_version: a.textVersion,
        answer_value: a.value,
      }));

      // Single atomic multi-row INSERT ... ON CONFLICT DO NOTHING (insert-only RLS safe).
      const { error } = await client
        .from('demographic_responses')
        .upsert(rows, { onConflict: 'user_id,item_id', ignoreDuplicates: true });
      if (error) throw new Error(`demographics insert failed: ${error.message}`);

      const hadAll = input.answers.every((a) => existingIds.has(a.itemId));
      return { created: !hadAll };
    },

    async saveWho5(token, userId, input) {
      const client = asUser(token);
      const phase = input.measurement === 'T0' ? 'baseline' : 'post';

      const existing = await client
        .from('who5_responses')
        .select('id')
        .eq('user_id', userId)
        .eq('phase', phase)
        .limit(1);
      if (existing.error) throw new Error(`who5 check failed: ${existing.error.message}`);
      if ((existing.data?.length ?? 0) > 0) return { created: false };

      const [item1, item2, item3, item4, item5] = input.items;
      const { error } = await client
        .from('who5_responses')
        .upsert(
          {
            user_id: userId,
            phase,
            text_version: input.textVersion,
            item_1: item1,
            item_2: item2,
            item_3: item3,
            item_4: item4,
            item_5: item5,
          },
          { onConflict: 'user_id,phase', ignoreDuplicates: true },
        );
      if (error) throw new Error(`who5 insert failed: ${error.message}`);
      return { created: true };
    },
  };
}

/**
 * Auth and onboarding route module (Lane A: A1–A6).
 * Mount into the main Hono app with `app.route('/', createOnboardingRoutes({ store }))`.
 */
export function createOnboardingRoutes(options: { store: OnboardingStore | null }) {
  const app = new Hono<OnboardingEnv>();

  // Public auth routes (FR1, ADR 0004).
  app.post('/api/auth/code', async (c) => {
    if (!options.store) return c.json(fail('unavailable'), 503);
    let raw: unknown;
    try { raw = await c.req.json(); } catch { return c.json(fail('invalid'), 400); }
    const parsed = AuthCodeRequest.safeParse(raw);
    if (!parsed.success) return c.json(fail('invalid'), 400);

    const result = await options.store.sendAuthCode(parsed.data.email);
    if (!result.ok) {
      const status = result.reason === 'rate_limited' ? 429 : 503;
      return c.json(fail(result.reason), status);
    }
    return c.json({ ok: true as const }, 200);
  });

  app.post('/api/auth/verify', async (c) => {
    if (!options.store) return c.json(fail('unavailable'), 503);
    let raw: unknown;
    try { raw = await c.req.json(); } catch { return c.json(fail('invalid'), 400); }
    const parsed = AuthVerifyRequest.safeParse(raw);
    if (!parsed.success) return c.json(fail('invalid'), 400);

    const result = await options.store.verifyAuthCode(parsed.data.email, parsed.data.code);
    if (!result.ok) {
      const status = result.reason === 'rate_limited' ? 429 : result.reason === 'unauthorized' ? 401 : 503;
      return c.json(fail(result.reason), status);
    }
    return c.json({ ok: true as const, ...result.session }, 200);
  });

  app.post('/api/auth/refresh', async (c) => {
    if (!options.store) return c.json(fail('unavailable'), 503);
    let raw: unknown;
    try { raw = await c.req.json(); } catch { return c.json(fail('invalid'), 400); }
    const parsed = AuthRefreshRequest.safeParse(raw);
    if (!parsed.success) return c.json(fail('invalid'), 400);

    const result = await options.store.refreshSession(parsed.data.refreshToken);
    if (!result.ok) {
      const status = result.reason === 'rate_limited' ? 429 : result.reason === 'unauthorized' ? 401 : 503;
      return c.json(fail(result.reason), status);
    }
    return c.json({ ok: true as const, ...result.session }, 200);
  });

  // Protected onboarding routes. Reuses userId/token if parent middleware already verified them.
  app.use('/api/me/*', async (c, next) => {
    if (!options.store) return c.json(fail('unavailable'), 503);
    if (!c.get('userId') || !c.get('token')) {
      const token = c.req.header('Authorization')?.match(/^Bearer (.+)$/)?.[1];
      const userId = token ? await options.store.verify(token) : null;
      if (!token || !userId) return c.json(fail('unauthorized'), 401);
      c.set('userId', userId);
      c.set('token', token);
    }
    await next();
  });

  app.get('/api/me/onboarding', async (c) => {
    const counts = await options.store!.getOnboardingCounts(c.get('token'), c.get('userId'));
    return c.json(deriveOnboardingStatus(counts), 200);
  });

  app.post('/api/me/consent', async (c) => {
    let raw: unknown;
    try { raw = await c.req.json(); } catch { return c.json(fail('invalid'), 400); }
    const parsed = ConsentRequest.safeParse(raw);
    if (!parsed.success) return c.json(fail('invalid'), 400);

    const { created } = await options.store!.saveConsent(c.get('token'), c.get('userId'), parsed.data);
    return c.json({ ok: true as const }, created ? 201 : 200);
  });

  app.post('/api/me/demographics', async (c) => {
    let raw: unknown;
    try { raw = await c.req.json(); } catch { return c.json(fail('invalid'), 400); }
    const parsed = DemographicsRequest.safeParse(raw);
    if (!parsed.success) return c.json(fail('invalid'), 400);

    const itemIds = new Set(parsed.data.answers.map((a) => a.itemId));
    if (itemIds.size !== 3) return c.json(fail('invalid'), 400);

    // Consent must precede every research answer (onboarding-research-flow.md §1).
    const counts = await options.store!.getOnboardingCounts(c.get('token'), c.get('userId'));
    if (!counts.consentSaved) return c.json(fail('invalid'), 400);

    const { created } = await options.store!.saveDemographics(c.get('token'), c.get('userId'), parsed.data);
    return c.json({ ok: true as const }, created ? 201 : 200);
  });

  app.post('/api/me/who5', async (c) => {
    let raw: unknown;
    try { raw = await c.req.json(); } catch { return c.json(fail('invalid'), 400); }
    const parsed = Who5Request.safeParse(raw);
    if (!parsed.success) return c.json(fail('invalid'), 400);

    // Consent must precede health data (onboarding-research-flow.md §1).
    const counts = await options.store!.getOnboardingCounts(c.get('token'), c.get('userId'));
    if (!counts.consentSaved) return c.json(fail('invalid'), 400);

    const { created } = await options.store!.saveWho5(c.get('token'), c.get('userId'), parsed.data);
    return c.json({ ok: true as const }, created ? 201 : 200);
  });

  app.onError((_error, c) => c.json(fail('unavailable'), 500));
  return app;
}
