import { createApp } from './app.js';
import { remindersFromEnv } from './routes/reminders.js';
import { createSupabaseStore } from './supabase.js';

// Server-only environment. Locally from the root .env, on Vercel from project variables.
export function configuredApp() {
  const { SUPABASE_URL: url, SUPABASE_ANON_KEY: key } = process.env;
  const store = url && key ? createSupabaseStore(url, key) : null;
  return createApp({
    store,
    origins: (process.env.ALLOWED_ORIGINS ?? 'http://localhost:8081').split(',').map((s) => s.trim()).filter(Boolean),
    reminders: store ? remindersFromEnv(process.env, { verify: store.verify }) : undefined,
  });
}
