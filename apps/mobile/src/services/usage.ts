import { createUsageTracker, PLATFORMS, type SendResult, type UsageEvent, type UsageTracker } from '@ionie/contracts';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * FR11 usage events from the app to POST /api/me/usage-events.
 *
 * Create one tracker per signed-in session (sign-in, ADR 0004, is not built
 * yet, so nothing mounts this today). Call `tracker.track(name, props)` after
 * the action succeeds and `tracker.flush()` when the app goes to the
 * background or a batch is due. Props are typed per event name.
 */
export function createApiUsageTracker(options: { apiUrl: string; getToken: () => string | null }): UsageTracker | null {
  const platform = PLATFORMS.find((p) => p === Platform.OS);
  const appVersion = Constants.expoConfig?.version;
  if (!platform || !appVersion) return null;

  const send = async (events: UsageEvent[]): Promise<SendResult> => {
    const token = options.getToken();
    if (!token) return 'retry';
    const res = await fetch(`${options.apiUrl}/api/me/usage-events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ events }),
    });
    if (res.ok) return 'ok';
    // 400/413: the batch itself is wrong; resending it would fail forever.
    return res.status === 400 || res.status === 413 ? 'rejected' : 'retry';
  };

  return createUsageTracker({ send, newId, context: { sessionId: newId(), platform, appVersion } });
}

/** RFC 4122 v4 id. Web has crypto.randomUUID; the fallback only needs uniqueness, not secrecy. */
function newId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r % 4) + 8).toString(16);
  });
}
