import { createClient } from '@supabase/supabase-js'

/**
 * Supabase client.
 *
 * The anon key ships in the built bundle and is visible to anyone who looks.
 * That is expected. What protects participant data is row-level security: every
 * policy in supabase/schema.sql restricts a user to their own rows, and no
 * policy grants read access to anyone else's. See rls.integration.test.ts for
 * the test that holds that claim to account.
 *
 * The service_role key must never appear in this codebase.
 */

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy app/.env.example to app/.env.local and fill it in.',
  )
}

export const supabase = createClient(url, anonKey)
