/**
 * Row-level security, tested through the same path the app uses.
 *
 * This is the check that matters most in the whole project. If it fails, one
 * participant can read another participant's check-ins, which is a data breach
 * involving self-reported wellbeing data.
 *
 * It deliberately uses the anon key and two real accounts rather than an admin
 * connection. An elevated connection bypasses RLS and would therefore prove
 * nothing about what an ordinary participant can actually see.
 *
 * Skips when credentials are absent, so `npm test` stays green before setup.
 * Run it explicitly once app/.env.local exists:
 *
 *     npx vitest run src/lib/rls.integration.test.ts
 *
 * It creates two throwaway accounts. Delete them from the Supabase dashboard
 * afterwards, or point it at a branch database.
 */

import { createClient } from '@supabase/supabase-js'
import { beforeAll, describe, expect, it } from 'vitest'

// Vitest loads .env files through Vite and exposes them on import.meta.env.
// process.env is checked too, so `VITE_SUPABASE_URL=... npx vitest` also works.
const readEnv = (key: string): string | undefined =>
  (import.meta.env as Record<string, string | undefined>)[key] ?? process.env[key]

const url = readEnv('VITE_SUPABASE_URL')
const anonKey = readEnv('VITE_SUPABASE_ANON_KEY')
const configured = Boolean(url && anonKey)

// A run-scoped suffix keeps repeat runs from colliding on the email unique index.
const stamp = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`

/*
 * Supabase validates the domain has MX records, so invented domains and RFC 2606
 * reserved ones (example.com) are both rejected. Plus-addressing on a real
 * mailbox passes that check and keeps the throwaway accounts under an address
 * that actually belongs to us.
 *
 * Nothing is ever delivered: with "Confirm email" off, signUp sends no mail.
 */
const TEST_MAILBOX = readEnv('VITE_RLS_TEST_MAILBOX') ?? 'juraj.vesligaj@gmail.com'
const [mailboxUser, mailboxDomain] = TEST_MAILBOX.split('@')
const addressFor = (tag: string) => `${mailboxUser}+zenit-rls-${tag}-${stamp}@${mailboxDomain}`

const userA = { email: addressFor('a'), password: 'test-password-A1!' }
const userB = { email: addressFor('b'), password: 'test-password-B1!' }

const clientFor = () => createClient(url!, anonKey!)

// Every test here makes a real network round trip to a free-tier database, and
// an unfiltered select under RLS can be slow on a cold connection. The default
// 5s is too tight; a timeout would otherwise read as a security result.
describe.skipIf(!configured)('row-level security', { timeout: 30_000 }, () => {
  let clientA: ReturnType<typeof createClient>
  let clientB: ReturnType<typeof createClient>
  let userAId: string
  let checkInAId: string

  beforeAll(async () => {
    clientA = clientFor()
    clientB = clientFor()

    // Both failure modes below trace back to one setting, so name it explicitly
    // rather than surfacing Supabase's message on its own.
    const explain = (msg: string) =>
      /rate limit/i.test(msg)
        ? `${msg} — Supabase is sending confirmation mail and the built-in SMTP caps at ~2/hour. ` +
          'Turn off Authentication → Providers → Email → "Confirm email".'
        : /invalid/i.test(msg)
          ? `${msg} — the address must sit on a domain with real MX records. ` +
            'Override with VITE_RLS_TEST_MAILBOX in .env.local.'
          : msg

    const a = await clientA.auth.signUp(userA)
    if (a.error) throw new Error(`signUp A failed: ${explain(a.error.message)}`)
    const b = await clientB.auth.signUp(userB)
    if (b.error) throw new Error(`signUp B failed: ${explain(b.error.message)}`)

    if (!a.data.session || !b.data.session) {
      throw new Error(
        'No session after signUp, so "Confirm email" is still on. Turn it off under ' +
          'Authentication → Providers → Email. Participants should not face a confirmation ' +
          'step either — it is friction on the one behaviour the study measures.',
      )
    }

    userAId = a.data.user!.id

    const insert = await clientA
      .from('check_ins')
      .insert({ user_id: userAId, kss: 4, sleep_quality: 3, local_hour: 10 })
      .select()
      .single()
    if (insert.error) throw new Error(`insert as A failed: ${insert.error.message}`)
    checkInAId = (insert.data as { id: string }).id
  }, 60_000)

  it('creates a profile row automatically on signup', async () => {
    const { data, error } = await clientA.from('profiles').select('id').eq('id', userAId).single()
    expect(error).toBeNull()
    expect(data).toMatchObject({ id: userAId })
  })

  it('lets a participant read their own check-in', async () => {
    const { data, error } = await clientA.from('check_ins').select('*').eq('id', checkInAId)
    expect(error).toBeNull()
    expect(data).toHaveLength(1)
  })

  it('does NOT let another participant read it', async () => {
    const { data, error } = await clientB.from('check_ins').select('*').eq('id', checkInAId)
    // RLS filters rather than errors: B gets an empty set, not a 403.
    expect(error).toBeNull()
    expect(data).toEqual([])
  })

  it('does NOT let another participant read the whole table', async () => {
    const { data, error } = await clientB.from('check_ins').select('*')
    expect(error).toBeNull()
    expect(data).toEqual([])
  })

  it('does NOT let a participant write a row owned by someone else', async () => {
    const { error } = await clientB
      .from('check_ins')
      .insert({ user_id: userAId, kss: 9, sleep_quality: 1, local_hour: 3 })
    expect(error).not.toBeNull()
  })

  it('does NOT let a participant edit their own past check-in', async () => {
    // No UPDATE policy exists on measurement tables by design — an edited
    // answer would silently corrupt the research record.
    const { data, error } = await clientA
      .from('check_ins')
      .update({ kss: 1 })
      .eq('id', checkInAId)
      .select()
    expect(error === null ? data : []).toEqual([])
  })

  it('does NOT let a participant delete a check-in', async () => {
    const { data, error } = await clientA
      .from('check_ins')
      .delete()
      .eq('id', checkInAId)
      .select()
    expect(error === null ? data : []).toEqual([])

    const after = await clientA.from('check_ins').select('id').eq('id', checkInAId)
    expect(after.data).toHaveLength(1)
  })

  it('does NOT let an unauthenticated visitor read anything', async () => {
    const anon = clientFor()
    const { data } = await anon.from('check_ins').select('*')
    expect(data ?? []).toEqual([])
  })

  it('rejects an out-of-range Karolinska value at the database level', async () => {
    // The engine validates too, but the constraint is the backstop that keeps
    // impossible values out of the study data whatever the client does.
    const { error } = await clientA
      .from('check_ins')
      .insert({ user_id: userAId, kss: 12, sleep_quality: 3, local_hour: 10 })
    expect(error).not.toBeNull()
  })
})

describe.skipIf(configured)('row-level security (skipped)', () => {
  it('needs credentials — see the file header', () => {
    expect(configured).toBe(false)
  })
})
