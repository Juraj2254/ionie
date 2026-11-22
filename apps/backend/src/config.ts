import { createApp } from './app.js';
import { createSupabaseStore } from './supabase.js';

// Server-only environment. Locally from the root .env, on Vercel from project variables.
export function configuredApp() {
  const { SUPABASE_URL: url, SUPABASE_ANON_KEY: key } = process.env;
  return createApp({
    store: url && key ? createSupabaseStore(url, key) : null,
    origins: (process.env.ALLOWED_ORIGINS ?? 'http://localhost:8081').split(',').map((s) => s.trim()).filter(Boolean),
  });
}
