import { describe, expect, it } from 'vitest';
import type { ConsentRequest, DemographicsRequest, Who5Request } from '@ionie/contracts';
import {
  createOnboardingRoutes,
  createSupabaseOnboardingStore,
  deriveOnboardingStatus,
  type OnboardingStore,
} from './onboarding';

function createFakeOnboardingStore() {
  const sentEmails: string[] = [];
  const consents = new Map<string, Set<string>>();
  const demographics = new Map<string, Map<string, DemographicsRequest['answers'][number]>>();
  const who5 = new Map<string, Map<string, Who5Request>>();

  let sendBehavior: 'ok' | 'rate_limited' | 'unavailable' = 'ok';

  const store: OnboardingStore = {
    verify: async (token) => (token === 'valid-token' ? 'user-1' : null),

    sendAuthCode: async (email) => {
      if (sendBehavior !== 'ok') return { ok: false, reason: sendBehavior };
      sentEmails.push(email);
      return { ok: true };
    },

    verifyAuthCode: async (email, code) => {
      if (code === '999999') return { ok: false, reason: 'rate_limited' };
      if (email === 'ana@example.com' && code === '123456') {
        return {
          ok: true,
          session: {
            accessToken: 'valid-token',
            refreshToken: 'valid-refresh',
            expiresAt: 1_900_000_000,
          },
        };
      }
      return { ok: false, reason: 'unauthorized' };
    },

    refreshSession: async (refreshToken) => {
      if (refreshToken === 'valid-refresh') {
        return {
          ok: true,
          session: {
            accessToken: 'refreshed-token',
            refreshToken: 'refreshed-refresh',
            expiresAt: 1_900_003_600,
          },
        };
      }
      return { ok: false, reason: 'unauthorized' };
    },

    getOnboardingCounts: async (_token, userId) => ({
      consentSaved: (consents.get(userId)?.size ?? 0) > 0,
      demographicsCount: demographics.get(userId)?.size ?? 0,
      who5Count: who5.get(userId)?.has('T0') ? 5 : 0,
    }),

    saveConsent: async (_token, userId, input: ConsentRequest) => {
      let versions = consents.get(userId);
      if (!versions) {
        versions = new Set();
        consents.set(userId, versions);
      }
      if (versions.has(input.textVersion)) return { created: false };
      versions.add(input.textVersion);
      return { created: true };
    },

    saveDemographics: async (_token, userId, input: DemographicsRequest) => {
      let rows = demographics.get(userId);
      if (!rows) {
        rows = new Map();
        demographics.set(userId, rows);
      }
      const hadAll = input.answers.every((a) => rows!.has(a.itemId));
      for (const answer of input.answers) {
        if (!rows.has(answer.itemId)) rows.set(answer.itemId, answer);
      }
      return { created: !hadAll };
    },

    saveWho5: async (_token, userId, input: Who5Request) => {
      let phases = who5.get(userId);
      if (!phases) {
        phases = new Map();
        who5.set(userId, phases);
      }
      if (phases.has(input.measurement)) return { created: false };
      phases.set(input.measurement, input);
      return { created: true };
    },
  };

  return {
    store,
    sentEmails,
    consents,
    demographics,
    who5,
    setSendBehavior: (mode: typeof sendBehavior) => {
      sendBehavior = mode;
    },
  };
}

const post = (
  app: ReturnType<typeof createOnboardingRoutes>,
  path: string,
  body: unknown,
  token?: string,
) =>
  app.request(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

const validDemographics: DemographicsRequest = {
  answers: [
    { itemId: 'demo_age', itemCode: 'DEMO_AGE', textVersion: 'draft-v1', value: '22_25' },
    { itemId: 'demo_role', itemCode: 'DEMO_ROLE', textVersion: 'draft-v1', value: 'student' },
    { itemId: 'demo_schedule', itemCode: 'DEMO_SCHEDULE', textVersion: 'draft-v1', value: 'flexible' },
  ],
};

const validWho5T0: Who5Request = {
  measurement: 'T0',
  textVersion: 'draft-v1',
  items: [4, 3, 4, 3, 5],
};

describe('onboarding routes', () => {
  it('refuses a secret key in createSupabaseOnboardingStore', () => {
    expect(() => createSupabaseOnboardingStore('https://example.supabase.co', 'sb_secret_nope')).toThrow();
  });

  it('derives onboarding status purely from counts', () => {
    expect(deriveOnboardingStatus({ consentSaved: false, demographicsCount: 0, who5Count: 0 }).nextSection).toBe('consent');
    expect(deriveOnboardingStatus({ consentSaved: true, demographicsCount: 2, who5Count: 0 }).nextSection).toBe('demographics');
    expect(deriveOnboardingStatus({ consentSaved: true, demographicsCount: 3, who5Count: 0 }).nextSection).toBe('who5');
    expect(deriveOnboardingStatus({ consentSaved: true, demographicsCount: 3, who5Count: 5 }).nextSection).toBe('complete');
  });

  describe('auth routes (ADR 0004)', () => {
    it('sends a one-time code for a valid e-mail and rejects invalid input', async () => {
      const { store, sentEmails } = createFakeOnboardingStore();
      const app = createOnboardingRoutes({ store });

      const ok = await post(app, '/api/auth/code', { email: '  ana@example.com  ' });
      expect(ok.status).toBe(200);
      expect(await ok.json()).toEqual({ ok: true });
      expect(sentEmails).toEqual(['ana@example.com']);

      expect((await post(app, '/api/auth/code', { email: 'not-an-email' })).status).toBe(400);
    });

    it('propagates rate limits and unavailable store on /api/auth/code', async () => {
      const fake = createFakeOnboardingStore();
      fake.setSendBehavior('rate_limited');
      const app = createOnboardingRoutes({ store: fake.store });
      const limited = await post(app, '/api/auth/code', { email: 'ana@example.com' });
      expect(limited.status).toBe(429);
      expect(await limited.json()).toEqual({ ok: false, reason: 'rate_limited' });

      const down = createOnboardingRoutes({ store: null });
      expect((await post(down, '/api/auth/code', { email: 'ana@example.com' })).status).toBe(503);
    });

    it('verifies a 6-digit code and returns session tokens', async () => {
      const { store } = createFakeOnboardingStore();
      const app = createOnboardingRoutes({ store });

      const ok = await post(app, '/api/auth/verify', { email: 'ana@example.com', code: '123456' });
      expect(ok.status).toBe(200);
      expect(await ok.json()).toEqual({
        ok: true,
        accessToken: 'valid-token',
        refreshToken: 'valid-refresh',
        expiresAt: 1_900_000_000,
      });

      expect((await post(app, '/api/auth/verify', { email: 'ana@example.com', code: '000000' })).status).toBe(401);
      expect((await post(app, '/api/auth/verify', { email: 'ana@example.com', code: '12345' })).status).toBe(400);
      expect((await post(app, '/api/auth/verify', { email: 'ana@example.com', code: '999999' })).status).toBe(429);
    });

    it('refreshes an active session and rejects invalid refresh tokens', async () => {
      const { store } = createFakeOnboardingStore();
      const app = createOnboardingRoutes({ store });

      const ok = await post(app, '/api/auth/refresh', { refreshToken: 'valid-refresh' });
      expect(ok.status).toBe(200);
      expect(await ok.json()).toEqual({
        ok: true,
        accessToken: 'refreshed-token',
        refreshToken: 'refreshed-refresh',
        expiresAt: 1_900_003_600,
      });

      expect((await post(app, '/api/auth/refresh', { refreshToken: 'bad' })).status).toBe(401);
      expect((await post(app, '/api/auth/refresh', { refreshToken: '' })).status).toBe(400);
    });
  });

  describe('protected onboarding flow (A3–A5)', () => {
    it('rejects unauthenticated requests to /api/me/onboarding', async () => {
      const { store } = createFakeOnboardingStore();
      const app = createOnboardingRoutes({ store });
      expect((await app.request('/api/me/onboarding')).status).toBe(401);
      expect((await app.request('/api/me/onboarding', { headers: { Authorization: 'Bearer wrong' } })).status).toBe(401);
    });

    it('requires consent before demographics or who5 can be saved', async () => {
      const { store } = createFakeOnboardingStore();
      const app = createOnboardingRoutes({ store });

      expect((await post(app, '/api/me/demographics', validDemographics, 'valid-token')).status).toBe(400);
      expect((await post(app, '/api/me/who5', validWho5T0, 'valid-token')).status).toBe(400);
    });

    it('walks through consent -> demographics -> who5 transactionally and idempotently', async () => {
      const { store } = createFakeOnboardingStore();
      const app = createOnboardingRoutes({ store });

      // Step 1: status starts at consent (ignoring any client query flags).
      const s0 = await app.request('/api/me/onboarding?onboarding_complete=true', {
        headers: { Authorization: 'Bearer valid-token' },
      });
      expect(s0.status).toBe(200);
      expect(await s0.json()).toEqual({
        nextSection: 'consent',
        emailVerified: true,
        consentSaved: false,
        demographicsCount: 0,
        who5Count: 0,
      });

      // Step 2: consent must explicitly confirm 18+ and granted.
      expect((await post(app, '/api/me/consent', { textVersion: 'draft-v1', granted: true, isAdult: false }, 'valid-token')).status).toBe(400);
      expect((await post(app, '/api/me/consent', { textVersion: 'draft-v1', granted: true, isAdult: true }, 'valid-token')).status).toBe(201);
      // Idempotent retry
      expect((await post(app, '/api/me/consent', { textVersion: 'draft-v1', granted: true, isAdult: true }, 'valid-token')).status).toBe(200);

      const s1 = await (await app.request('/api/me/onboarding', { headers: { Authorization: 'Bearer valid-token' } })).json();
      expect(s1.nextSection).toBe('demographics');

      // Step 3: demographics rejects duplicate itemIds and saves all 3 atomically.
      const dupDemo = {
        answers: [validDemographics.answers[0], validDemographics.answers[0], validDemographics.answers[2]],
      };
      expect((await post(app, '/api/me/demographics', dupDemo, 'valid-token')).status).toBe(400);
      expect((await post(app, '/api/me/demographics', validDemographics, 'valid-token')).status).toBe(201);
      // Idempotent retry
      expect((await post(app, '/api/me/demographics', validDemographics, 'valid-token')).status).toBe(200);

      const s2 = await (await app.request('/api/me/onboarding', { headers: { Authorization: 'Bearer valid-token' } })).json();
      expect(s2).toEqual({
        nextSection: 'who5',
        emailVerified: true,
        consentSaved: true,
        demographicsCount: 3,
        who5Count: 0,
      });

      // Step 4: who5 rejects out-of-range values and saves idempotently.
      expect((await post(app, '/api/me/who5', { ...validWho5T0, items: [6, 3, 4, 3, 5] }, 'valid-token')).status).toBe(400);
      expect((await post(app, '/api/me/who5', validWho5T0, 'valid-token')).status).toBe(201);
      // Idempotent retry
      expect((await post(app, '/api/me/who5', validWho5T0, 'valid-token')).status).toBe(200);

      const s3 = await (await app.request('/api/me/onboarding', { headers: { Authorization: 'Bearer valid-token' } })).json();
      expect(s3).toEqual({
        nextSection: 'complete',
        emailVerified: true,
        consentSaved: true,
        demographicsCount: 3,
        who5Count: 5,
      });
    });
  });
});
