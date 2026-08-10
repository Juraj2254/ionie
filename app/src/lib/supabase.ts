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

/*
 * Guard against shipping an admin key to the browser.
 *
 * Anything VITE_-prefixed is inlined into the built bundle and served to every
 * visitor. A secret key (sb_secret_, or a legacy service_role JWT) bypasses
 * row-level security completely, so publishing one would hand every visitor
 * read and delete access to all participant data and make every policy in
 * supabase/schema.sql irrelevant.
 *
 * This nearly happened once during setup. Failing loudly at startup is cheaper
 * than discovering it after deployment.
 */
if (anonKey.startsWith('sb_secret_')) {
  throw new Error(
    'VITE_SUPABASE_ANON_KEY holds a SECRET key (sb_secret_…). That key bypasses row-level ' +
      'security and must never reach the browser. Use the publishable key (sb_publishable_…) instead.',
  )
}

if (anonKey.split('.').length === 3) {
  try {
    const payload = JSON.parse(atob(anonKey.split('.')[1])) as { role?: string }
    if (payload.role === 'service_role') {
      throw new Error(
        'VITE_SUPABASE_ANON_KEY holds a service_role key. That key bypasses row-level security ' +
          'and must never reach the browser. Use the anon key instead.',
      )
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('service_role')) throw err
    // Undecodable payload is not itself a problem; the request will fail on its own.
  }
}

if (/^[<"']|[>"']$/.test(anonKey)) {
  throw new Error(
    'VITE_SUPABASE_ANON_KEY is wrapped in brackets or quotes. Paste the raw value with no delimiters.',
  )
}

export const supabase = createClient(url, anonKey)
