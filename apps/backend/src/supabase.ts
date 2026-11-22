import { createClient } from '@supabase/supabase-js';
import type { Store } from './store.js';

/**
 * Supabase behind Hono (ADR 0003). The backend uses the publishable (anon) key
 * and forwards the participant's JWT, so the policies in supabase/schema.sql
 * still apply. A secret or service_role key must never be configured here.
 */
export function createSupabaseStore(url: string, anonKey: string): Store {
  if (anonKey.startsWith('sb_secret_')) throw new Error('SUPABASE_ANON_KEY holds a secret key; use the publishable key so RLS applies.');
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
    async insertCheckIn(token, userId, input) {
      const { data, error } = await asUser(token)
        .from('check_ins')
        .insert({
          user_id: userId,
          cognitive_energy: input.cognitive,
          physical_energy: input.physical,
          kss: input.kss ?? null,
          local_hour: input.localHour,
          source: input.source,
        })
        .select('id')
        .single();
      if (error) throw new Error(`check-in insert failed: ${error.message}`);
      return (data as { id: string }).id;
    },
    async insertUsageEvents(token, userId, events) {
      const rows = events.map((e) => ({
        id: e.id,
        user_id: userId,
        event_name: e.event.name,
        event_version: e.event.v,
        props: e.event.props,
        occurred_at: e.occurredAt,
        session_id: e.sessionId,
        platform: e.platform,
        app_version: e.appVersion,
      }));
      const { error } = await asUser(token)
        .from('usage_events')
        .upsert(rows, { onConflict: 'id', ignoreDuplicates: true });
      if (error) throw new Error(`usage-event insert failed: ${error.message}`);
    },
  };
}
