import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PLATFORMS, USAGE_EVENT_NAMES } from '@ionie/contracts';

/**
 * The database check constraints must allow exactly what the Zod contract
 * allows. A name missing in SQL fails every insert of that event; a name
 * missing in Zod is dead weight. This test keeps both in step.
 */
const sql = readFileSync(new URL('../../../supabase/migrations/20261122100000_usage_events.sql', import.meta.url), 'utf8');
const listIn = (column: string) => {
  const body = sql.match(new RegExp(`${column}\\s+in\\s*\\(([^)]*)\\)`))?.[1] ?? '';
  return [...body.matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
};

describe('usage_events schema', () => {
  it('allows exactly the contract event names', () => {
    expect(listIn('event_name')).toEqual([...USAGE_EVENT_NAMES].sort());
  });
  it('allows exactly the contract platforms', () => {
    expect(listIn('platform')).toEqual([...PLATFORMS].sort());
  });
});
