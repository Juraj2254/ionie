import {
  AdherenceRequest,
  CheckInRequest,
  CheckInResponse,
  DailyTaskRequest,
  RecommendationResponse,
  TodayStateResponse,
  type ClientErrorCode,
} from '@ionie/contracts';

export interface DailyApiConfig {
  apiUrl: string;
  token: string;
}

export type DailyApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ClientErrorCode };

function statusToErrorCode(status: number): ClientErrorCode {
  if (status === 401 || status === 403) return 'unauthorized';
  if (status === 400 || status === 413 || status === 422) return 'invalid';
  if (status === 429) return 'rate_limited';
  if (status >= 500) return 'unavailable';
  return 'unknown';
}

async function requestJson<T>(
  url: string,
  token: string,
  options: { method: 'GET' | 'POST'; body?: unknown },
  parse: (data: unknown) => T | null,
): Promise<DailyApiResult<T>> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: options.method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    return { ok: false, error: 'network' };
  }

  if (!res.ok) {
    return { ok: false, error: statusToErrorCode(res.status) };
  }

  let json: unknown;
  try {
    json = await res.json();
  } catch {
    return { ok: false, error: 'unknown' };
  }

  const parsed = parse(json);
  if (parsed === null) return { ok: false, error: 'unknown' };
  return { ok: true, data: parsed };
}

export function fetchTodayState(config: DailyApiConfig, localDate: string): Promise<DailyApiResult<TodayStateResponse>> {
  const qs = encodeURIComponent(localDate);
  return requestJson(
    `${config.apiUrl}/api/me/today?localDate=${qs}`,
    config.token,
    { method: 'GET' },
    (raw) => {
      const parsed = TodayStateResponse.safeParse(raw);
      return parsed.success ? parsed.data : null;
    },
  );
}

export function submitCheckIn(config: DailyApiConfig, payload: CheckInRequest): Promise<DailyApiResult<CheckInResponse>> {
  const valid = CheckInRequest.safeParse(payload);
  if (!valid.success) return Promise.resolve({ ok: false, error: 'invalid' });
  return requestJson(
    `${config.apiUrl}/api/me/check-ins`,
    config.token,
    { method: 'POST', body: valid.data },
    (raw) => {
      const parsed = CheckInResponse.safeParse(raw);
      return parsed.success ? parsed.data : null;
    },
  );
}

export function submitDailyTask(
  config: DailyApiConfig,
  payload: DailyTaskRequest,
): Promise<DailyApiResult<{ ok: true; id: string }>> {
  const valid = DailyTaskRequest.safeParse(payload);
  if (!valid.success) return Promise.resolve({ ok: false, error: 'invalid' });
  return requestJson(
    `${config.apiUrl}/api/me/tasks`,
    config.token,
    { method: 'POST', body: valid.data },
    (raw) => {
      if (typeof raw === 'object' && raw !== null && 'ok' in raw && 'id' in raw) {
        const obj = raw as { ok: unknown; id: unknown };
        if (obj.ok === true && typeof obj.id === 'string') return { ok: true as const, id: obj.id };
      }
      return null;
    },
  );
}

export function requestRecommendation(
  config: DailyApiConfig,
  localDate: string,
): Promise<DailyApiResult<RecommendationResponse>> {
  return requestJson(
    `${config.apiUrl}/api/me/recommendations`,
    config.token,
    { method: 'POST', body: { localDate } },
    (raw) => {
      const parsed = RecommendationResponse.safeParse(raw);
      return parsed.success ? parsed.data : null;
    },
  );
}

export function submitAdherence(
  config: DailyApiConfig,
  payload: AdherenceRequest,
): Promise<DailyApiResult<{ ok: true; id: string }>> {
  const valid = AdherenceRequest.safeParse(payload);
  if (!valid.success) return Promise.resolve({ ok: false, error: 'invalid' });
  return requestJson(
    `${config.apiUrl}/api/me/adherence`,
    config.token,
    { method: 'POST', body: valid.data },
    (raw) => {
      if (typeof raw === 'object' && raw !== null && 'ok' in raw && 'id' in raw) {
        const obj = raw as { ok: unknown; id: unknown };
        if (obj.ok === true && typeof obj.id === 'string') return { ok: true as const, id: obj.id };
      }
      return null;
    },
  );
}
