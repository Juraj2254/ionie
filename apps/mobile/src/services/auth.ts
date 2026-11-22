import {
  ApiError,
  AuthSessionResponse,
  OnboardingStatusResponse,
  type ClientErrorCode,
  type ConsentRequest,
  type DemographicsRequest,
  type PushSubscriptionRequest,
  type UsageEventName,
  type UsageEventProps,
  type UsageTracker,
  type Who5Request,
} from '@ionie/contracts';
import { Platform } from 'react-native';
import { createApiUsageTracker } from '@/services/usage';

export type StoredSession = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  email: string;
};

export class ApiCallError extends Error {
  readonly code: ClientErrorCode;
  readonly status: number | null;
  readonly blockedByNetwork: boolean;

  constructor(code: ClientErrorCode, status: number | null, blockedByNetwork = false) {
    super(code);
    this.name = 'ApiCallError';
    this.code = code;
    this.status = status;
    this.blockedByNetwork = blockedByNetwork;
  }
}

const SESSION_KEY = 'ionie.session.v1';
const PENDING_EMAIL_KEY = 'ionie.pendingEmail.v1';

let memorySession: StoredSession | null = null;
let memoryPendingEmail = '';
let trackerInstance: UsageTracker | null = null;

function webStorage(): Storage | null {
  if (Platform.OS !== 'web') return null;
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function getApiUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (Platform.OS === 'web') return '';
  return 'https://app.ionie.io';
}

export function getSession(): StoredSession | null {
  if (memorySession) return memorySession;
  const storage = webStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (
      typeof parsed.accessToken === 'string' &&
      typeof parsed.refreshToken === 'string' &&
      typeof parsed.expiresAt === 'number' &&
      typeof parsed.email === 'string'
    ) {
      memorySession = {
        accessToken: parsed.accessToken,
        refreshToken: parsed.refreshToken,
        expiresAt: parsed.expiresAt,
        email: parsed.email,
      };
      return memorySession;
    }
  } catch {
    return null;
  }
  return null;
}

export function setSession(session: StoredSession): void {
  memorySession = session;
  const storage = webStorage();
  if (storage) {
    try {
      storage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage quota or private-mode errors; memorySession still holds the token.
    }
  }
}

export function clearSession(): void {
  memorySession = null;
  trackerInstance = null;
  const storage = webStorage();
  if (storage) {
    try {
      storage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors.
    }
  }
}

export function getAccessToken(): string | null {
  return getSession()?.accessToken ?? null;
}

export function getPendingEmail(): string {
  if (memoryPendingEmail) return memoryPendingEmail;
  const storage = webStorage();
  if (!storage) return '';
  try {
    return storage.getItem(PENDING_EMAIL_KEY) ?? '';
  } catch {
    return '';
  }
}

export function setPendingEmail(email: string): void {
  memoryPendingEmail = email.trim();
  const storage = webStorage();
  if (storage) {
    try {
      storage.setItem(PENDING_EMAIL_KEY, memoryPendingEmail);
    } catch {
      // Ignore storage errors.
    }
  }
}

export function getUsageTracker(): UsageTracker | null {
  if (!trackerInstance) {
    trackerInstance = createApiUsageTracker({
      apiUrl: getApiUrl(),
      getToken: getAccessToken,
    });
  }
  return trackerInstance;
}

/** Emits a typed FR11 usage event when a signed-in session exists. Never throws. */
export function trackOnboardingEvent<N extends UsageEventName>(name: N, props: UsageEventProps<N>): void {
  const tracker = getUsageTracker();
  if (!tracker || !getAccessToken()) return;
  try {
    tracker.track(name, props);
    void tracker.flush();
  } catch {
    // Telemetry must never block onboarding.
  }
}

function mapStatusToErrorCode(status: number): ClientErrorCode {
  if (status === 401) return 'unauthorized';
  if (status === 400 || status === 413) return 'invalid';
  if (status === 429) return 'rate_limited';
  if (status >= 500) return 'unavailable';
  return 'unknown';
}

async function parseJsonOrThrow(res: Response): Promise<unknown> {
  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    // HTML interstitial (e.g. FortiGate Newly Registered Domain block) or misconfigured proxy.
    throw new ApiCallError('unavailable', res.status, true);
  }
  try {
    return await res.json();
  } catch {
    throw new ApiCallError('unavailable', res.status, true);
  }
}

async function requestJson(
  path: string,
  options: { method: 'GET' | 'POST'; body?: unknown; auth?: boolean },
): Promise<unknown> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.auth) {
    const token = getAccessToken();
    if (!token) throw new ApiCallError('unauthorized', 401);
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    res = await fetch(`${getApiUrl()}${path}`, {
      method: options.method,
      headers,
      signal: controller.signal,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    throw new ApiCallError(isTimeout ? 'timeout' : 'network', null, true);
  } finally {
    clearTimeout(timeout);
  }

  const data = await parseJsonOrThrow(res);
  if (!res.ok) {
    const parsedErr = ApiError.safeParse(data);
    const code: ClientErrorCode = parsedErr.success ? parsedErr.data.reason : mapStatusToErrorCode(res.status);
    throw new ApiCallError(code, res.status, res.status === 503);
  }
  return data;
}

async function requestAuthWithRefresh(
  path: string,
  options: { method: 'GET' | 'POST'; body?: unknown },
): Promise<unknown> {
  try {
    return await requestJson(path, { ...options, auth: true });
  } catch (err) {
    if (err instanceof ApiCallError && err.code === 'unauthorized') {
      const refreshed = await refreshAuthSession();
      if (refreshed) {
        return await requestJson(path, { ...options, auth: true });
      }
    }
    throw err;
  }
}

export async function requestAuthCode(email: string): Promise<void> {
  await requestJson('/api/auth/code', {
    method: 'POST',
    body: { email: email.trim() },
  });
}

export async function verifyAuthCode(email: string, code: string): Promise<StoredSession> {
  const data = await requestJson('/api/auth/verify', {
    method: 'POST',
    body: { email: email.trim(), code: code.trim() },
  });
  const parsed = AuthSessionResponse.safeParse(data);
  if (!parsed.success) throw new ApiCallError('unavailable', 502);
  const session: StoredSession = {
    accessToken: parsed.data.accessToken,
    refreshToken: parsed.data.refreshToken,
    expiresAt: parsed.data.expiresAt,
    email: email.trim(),
  };
  setSession(session);
  return session;
}

export async function refreshAuthSession(): Promise<StoredSession | null> {
  const current = getSession();
  if (!current?.refreshToken) return null;
  try {
    const data = await requestJson('/api/auth/refresh', {
      method: 'POST',
      body: { refreshToken: current.refreshToken },
    });
    const parsed = AuthSessionResponse.safeParse(data);
    if (!parsed.success) return null;
    const next: StoredSession = {
      accessToken: parsed.data.accessToken,
      refreshToken: parsed.data.refreshToken,
      expiresAt: parsed.data.expiresAt,
      email: current.email,
    };
    setSession(next);
    return next;
  } catch {
    clearSession();
    return null;
  }
}

export async function fetchOnboardingStatus(): Promise<OnboardingStatusResponse> {
  const data = await requestAuthWithRefresh('/api/me/onboarding', { method: 'GET' });
  const parsed = OnboardingStatusResponse.safeParse(data);
  if (!parsed.success) throw new ApiCallError('unavailable', 502);
  return parsed.data;
}

export async function submitConsent(payload: ConsentRequest): Promise<void> {
  await requestAuthWithRefresh('/api/me/consent', {
    method: 'POST',
    body: payload,
  });
}

export async function submitDemographics(payload: DemographicsRequest): Promise<void> {
  await requestAuthWithRefresh('/api/me/demographics', {
    method: 'POST',
    body: payload,
  });
}

export async function submitWellbeing(payload: Who5Request): Promise<void> {
  await requestAuthWithRefresh('/api/me/who5', {
    method: 'POST',
    body: payload,
  });
}

export async function registerPushSubscription(payload: PushSubscriptionRequest): Promise<void> {
  await requestAuthWithRefresh('/api/me/push-subscriptions', {
    method: 'POST',
    body: payload,
  });
}
