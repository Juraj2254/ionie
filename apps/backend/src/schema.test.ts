import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PLATFORMS, SLOT_BLOCKS, SLOT_WINDOWS, USAGE_EVENT_NAMES } from '@ionie/contracts';

/**
 * The database check constraints must allow exactly what the Zod contract
 * allows. A name missing in SQL fails every insert of that event; a name
 * missing in Zod is dead weight. This test keeps both in step.
 */
const migration = (name: string) => readFileSync(new URL(`../../../supabase/migrations/${name}`, import.meta.url), 'utf8');
const listIn = (sql: string, column: string) => {
  const body = sql.match(new RegExp(`${column}\\s+(?:text\\s+)?check\\s*\\(\\s*${column}\\s+in\\s*\\(([^)]*)\\)|${column}\\s+in\\s*\\(([^)]*)\\)`));
  return [...(body?.[1] ?? body?.[2] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
};

describe('usage_events schema', () => {
  const sql = migration('20261122100000_usage_events.sql');
  it('allows exactly the contract event names', () => {
    expect(listIn(sql, 'event_name')).toEqual([...USAGE_EVENT_NAMES].sort());
  });
  it('allows exactly the contract platforms', () => {
    expect(listIn(sql, 'platform')).toEqual([...PLATFORMS].sort());
  });
});

/**
 * Pilot core tables. Measurement tables are insert-only: a participant may read
 * and add their own rows, never change or delete them, so an answer cannot be
 * rewritten after the fact. Push subscriptions are the one exception: a
 * participant may remove their own device.
 */
describe('pilot core tables schema', () => {
  const sql = migration('20261122120000_pilot_core_tables.sql');
  const NEW_TABLES = ['demographic_responses', 'daily_tasks', 'final_feedback', 'push_subscriptions'];
  const MEASUREMENT_TABLES = ['demographic_responses', 'daily_tasks', 'final_feedback'];
  const policies = (table: string) =>
    [...sql.matchAll(new RegExp(`create policy "[^"]+" on public\\.${table}\\s+for (\\w+) to (\\w+)\\s+(using|with check) \\(\\(select auth\\.uid\\(\\)\\) = user_id\\)`, 'g'))]
      .map((m) => ({ command: m[1], role: m[2] }));

  it('creates every new table', () => {
    for (const table of NEW_TABLES) expect(sql).toMatch(new RegExp(`create table if not exists public\\.${table}\\s*\\(`));
  });

  it('enables row-level security on every new table', () => {
    for (const table of NEW_TABLES) expect(sql).toMatch(new RegExp(`alter table public\\.${table}\\s+enable row level security`));
  });

  it('keeps measurement tables insert-only for their owner', () => {
    for (const table of MEASUREMENT_TABLES) {
      expect(policies(table).map((p) => p.command).sort()).toEqual(['insert', 'select']);
      expect(policies(table).every((p) => p.role === 'authenticated')).toBe(true);
    }
  });

  it('lets a participant add, read and remove only their own push subscriptions, never update them', () => {
    expect(policies('push_subscriptions').map((p) => p.command).sort()).toEqual(['delete', 'insert', 'select']);
  });

  it('grants no update, delete-all or anon policy anywhere in the migration', () => {
    expect(sql).not.toMatch(/for update/i);
    expect(sql).not.toMatch(/for all/i);
    expect(sql).not.toMatch(/to anon/i);
    expect(sql).not.toMatch(/using \(true\)/i);
  });

  it('every policy is scoped to auth.uid() = user_id', () => {
    const total = (sql.match(/create policy/g) ?? []).length;
    expect(NEW_TABLES.reduce((n, t) => n + policies(t).length, 0)).toBe(total);
  });

  it('allows exactly the contract slot windows and blocks on recommendations', () => {
    expect(listIn(sql, 'slot_window')).toEqual([...SLOT_WINDOWS].sort());
    expect(listIn(sql, 'slot_block')).toEqual([...SLOT_BLOCKS].sort());
  });

  it('bounds final feedback items to 1–7', () => {
    for (const column of ['usefulness', 'ease_of_use', 'keep_using']) {
      expect(sql).toMatch(new RegExp(`${column}\\s+smallint not null check \\(${column} between 1 and 7\\)`));
    }
  });

  it('requires a 1–120 character task title unless the task is skipped', () => {
    expect(sql).toMatch(/check \(skipped = true or \(title is not null and char_length\(trim\(title\)\) between 1 and 120\)\)/);
  });

  it('allows one task per day, one demographic answer per item, one final feedback and one row per device', () => {
    expect(sql).toMatch(/unique \(user_id, task_date\)/);
    expect(sql).toMatch(/unique \(user_id, item_id\)/);
    expect(sql).toMatch(/user_id\s+uuid not null unique references auth\.users/);
    expect(sql).toMatch(/unique \(user_id, endpoint\)/);
  });

  it('deletes a participant’s rows with their account', () => {
    const references = sql.match(/references auth\.users[^,\n]*/g) ?? [];
    expect(references).toHaveLength(NEW_TABLES.length);
    for (const ref of references) expect(ref).toContain('on delete cascade');
  });
});
