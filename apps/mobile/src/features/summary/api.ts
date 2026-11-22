import {
  EnergyProfileResponse,
  FinalFeedbackRequest,
  WeeklySummaryResponse,
  Who5Request,
} from '@ionie/contracts';

export interface SummaryApiConfig {
  apiUrl: string;
  getToken: () => string | null;
}

export type SummaryApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: 'unauthorized' | 'invalid' | 'unavailable' | 'network' };

function statusToCode(status: number): 'unauthorized' | 'invalid' | 'unavailable' {
  if (status === 401) return 'unauthorized';
  if (status === 400 || status === 413) return 'invalid';
  return 'unavailable';
}

function authHeaders(token: string | null): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchEnergyProfile(config: SummaryApiConfig): Promise<SummaryApiResult<EnergyProfileResponse>> {
  try {
    const res = await fetch(`${config.apiUrl}/api/me/profile`, {
      method: 'GET',
      headers: authHeaders(config.getToken()),
    });
    if (!res.ok) return { ok: false, code: statusToCode(res.status) };
    const parsed = EnergyProfileResponse.safeParse(await res.json());
    if (!parsed.success) return { ok: false, code: 'unavailable' };
    return { ok: true, data: parsed.data };
  } catch {
    return { ok: false, code: 'network' };
  }
}

export async function fetchWeeklySummary(
  config: SummaryApiConfig,
  week?: 1 | 2,
): Promise<SummaryApiResult<WeeklySummaryResponse>> {
  try {
    const query = week ? `?week=${week}` : '';
    const res = await fetch(`${config.apiUrl}/api/me/weekly-summary${query}`, {
      method: 'GET',
      headers: authHeaders(config.getToken()),
    });
    if (!res.ok) return { ok: false, code: statusToCode(res.status) };
    const parsed = WeeklySummaryResponse.safeParse(await res.json());
    if (!parsed.success) return { ok: false, code: 'unavailable' };
    return { ok: true, data: parsed.data };
  } catch {
    return { ok: false, code: 'network' };
  }
}

/**
 * C3: submits the 5-item final well-being check. Never optimistic — the caller
 * waits for a confirmed server response before advancing to C4.
 */
export async function submitFinalWellbeing(
  config: SummaryApiConfig,
  input: Who5Request,
): Promise<SummaryApiResult<{ id: string }>> {
  const parsed = Who5Request.safeParse(input);
  if (!parsed.success) return { ok: false, code: 'invalid' };
  try {
    const res = await fetch(`${config.apiUrl}/api/me/who5`, {
      method: 'POST',
      headers: authHeaders(config.getToken()),
      body: JSON.stringify(parsed.data),
    });
    if (!res.ok) return { ok: false, code: statusToCode(res.status) };
    const body = (await res.json()) as { id?: string };
    return { ok: true, data: { id: body.id ?? '' } };
  } catch {
    return { ok: false, code: 'network' };
  }
}

/** C4: submits the 3 acceptance ratings (1–7) and optional open note. */
export async function submitFinalFeedback(
  config: SummaryApiConfig,
  input: FinalFeedbackRequest,
): Promise<SummaryApiResult<{ id: string }>> {
  const parsed = FinalFeedbackRequest.safeParse(input);
  if (!parsed.success) return { ok: false, code: 'invalid' };
  try {
    const res = await fetch(`${config.apiUrl}/api/me/final-feedback`, {
      method: 'POST',
      headers: authHeaders(config.getToken()),
      body: JSON.stringify(parsed.data),
    });
    if (!res.ok) return { ok: false, code: statusToCode(res.status) };
    const body = (await res.json()) as { id?: string };
    return { ok: true, data: { id: body.id ?? '' } };
  } catch {
    return { ok: false, code: 'network' };
  }
}

/** C5 / Privacy: permanently deletes the signed-in user's account after explicit confirmation. */
export async function deleteAccount(config: SummaryApiConfig): Promise<SummaryApiResult<{ ok: true }>> {
  try {
    const res = await fetch(`${config.apiUrl}/api/me/account`, {
      method: 'DELETE',
      headers: authHeaders(config.getToken()),
      body: JSON.stringify({ confirm: 'DELETE' }),
    });
    if (!res.ok) return { ok: false, code: statusToCode(res.status) };
    return { ok: true, data: { ok: true } };
  } catch {
    return { ok: false, code: 'network' };
  }
}
