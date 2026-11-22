import { createApp } from './app.js';
import { createSupabaseDailyStore } from './routes/daily.js';
import { createSupabaseOnboardingStore } from './routes/onboarding.js';
import { remindersFromEnv } from './routes/reminders.js';
import { createSupabaseSummaryStore } from './routes/summary.js';
import { createSupabaseStore } from './supabase.js';

// Server-only environment. Locally from the root .env, on Vercel from project variables.
export function configuredApp() {
  const { SUPABASE_URL: url, SUPABASE_ANON_KEY: key } = process.env;
  const hasSupabase = Boolean(url && key);
  const store = hasSupabase ? createSupabaseStore(url!, key!) : null;
  return createApp({
    store,
    origins: (process.env.ALLOWED_ORIGINS ?? 'http://localhost:8081').split(',').map((s) => s.trim()).filter(Boolean),
    onboarding: hasSupabase ? createSupabaseOnboardingStore(url!, key!) : null,
    daily: hasSupabase ? createSupabaseDailyStore(url!, key!) : null,
    summary: hasSupabase ? createSupabaseSummaryStore(url!, key!) : null,
    reminders: store ? remindersFromEnv(process.env, { verify: store.verify }) : undefined,
  });
}
