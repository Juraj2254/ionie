import type { CheckInRequest, UsageEvent } from '@ionie/contracts';

/**
 * Data access used by the API. The production implementation is Supabase
 * (supabase.ts); tests pass an in-memory fake. Every call carries the
 * participant's own access token so row-level security decides what is allowed.
 */
export interface Store {
  /** User id for a valid Supabase access token, otherwise null. */
  verify(token: string): Promise<string | null>;
  /** Inserts one check-in as that user and returns its id. */
  insertCheckIn(token: string, userId: string, input: CheckInRequest): Promise<string>;
  /** Stores FR11 usage events as that user. Re-sent ids are ignored, so a retried batch is stored once. */
  insertUsageEvents(token: string, userId: string, events: UsageEvent[]): Promise<void>;
}
