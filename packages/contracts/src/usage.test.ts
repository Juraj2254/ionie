import { describe, expect, expectTypeOf, it } from 'vitest';
import { USAGE_EVENT_NAMES, UsageEvent, UsageEventBatch, type UsageEventProps } from './usage';
import { createUsageTracker, type SendResult } from './usage-tracker';

const ID = '00000000-0000-4000-8000-000000000001';
const base = { id: ID, occurredAt: '2026-11-23T09:00:00.000Z', sessionId: ID, platform: 'web', appVersion: '0.1.0' } as const;

describe('UsageEvent', () => {
  it('accepts a known event with its own props', () => {
    expect(UsageEvent.safeParse({ ...base, event: { name: 'onboarding_step_viewed', v: 1, props: { step: 'consent' } } }).success).toBe(true);
    expect(UsageEvent.safeParse({ ...base, event: { name: 'slot_added_to_calendar', v: 1, props: { recommendationId: ID } } }).success).toBe(true);
  });

  it('rejects unknown names, versions and steps', () => {
    expect(UsageEvent.safeParse({ ...base, event: { name: 'button_clicked', v: 1, props: {} } }).success).toBe(false);
    expect(UsageEvent.safeParse({ ...base, event: { name: 'app_open', v: 2, props: {} } }).success).toBe(false);
    expect(UsageEvent.safeParse({ ...base, event: { name: 'onboarding_step_viewed', v: 1, props: { step: 'tour' } } }).success).toBe(false);
  });

  it('rejects extra props so free text or answers cannot leak in', () => {
    expect(UsageEvent.safeParse({ ...base, event: { name: 'task_entered', v: 1, props: { title: 'Write thesis' } } }).success).toBe(false);
    expect(UsageEvent.safeParse({ ...base, event: { name: 'check_in', v: 1, props: { checkInId: ID, source: 'manual', cognitive: 5 } } }).success).toBe(false);
    expect(UsageEvent.safeParse({ ...base, userId: ID, event: { name: 'app_open', v: 1, props: {} } }).success).toBe(false);
  });

  it('caps a batch at 50 events', () => {
    const one = { ...base, event: { name: 'app_open', v: 1, props: {} } };
    expect(UsageEventBatch.safeParse({ events: [] }).success).toBe(false);
    expect(UsageEventBatch.safeParse({ events: Array(50).fill(one) }).success).toBe(true);
    expect(UsageEventBatch.safeParse({ events: Array(51).fill(one) }).success).toBe(false);
  });

  it('derives the name list from the union', () => {
    expect(USAGE_EVENT_NAMES).toContain('app_open');
    expect(USAGE_EVENT_NAMES).toContain('slot_added_to_calendar');
    expect(new Set(USAGE_EVENT_NAMES).size).toBe(USAGE_EVENT_NAMES.length);
    expectTypeOf<UsageEventProps<'save_failed'>>().toEqualTypeOf<{ section: 'consent' | 'demographics' | 'who5' | 'check_in' | 'task' | 'adherence' | 'calendar_event'; error: 'network' | 'timeout' | 'unauthorized' | 'invalid' | 'unavailable' | 'rate_limited' | 'permission_denied' | 'unknown' }>();
  });
});

describe('createUsageTracker', () => {
  function setup(results: SendResult[]) {
    let n = 0;
    const sent: number[] = [];
    const tracker = createUsageTracker({
      context: { sessionId: ID, platform: 'web', appVersion: '0.1.0' },
      newId: () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`,
      now: () => new Date('2026-11-23T09:00:00Z'),
      send: async (events) => { sent.push(events.length); return results.shift() ?? 'ok'; },
    });
    return { tracker, sent };
  }

  it('queues typed events and sends them in batches of 50', async () => {
    const { tracker, sent } = setup([]);
    for (let i = 0; i < 120; i++) tracker.track('app_open', {});
    await tracker.flush();
    expect(sent).toEqual([50, 50, 20]);
    expect(tracker.pending()).toBe(0);
  });

  it('keeps events after a retryable failure and drops a rejected batch', async () => {
    const { tracker } = setup(['retry', 'rejected']);
    tracker.track('notification_opened', { slot: 'morning' });
    await tracker.flush();
    expect(tracker.pending()).toBe(1);
    await tracker.flush();
    expect(tracker.pending()).toBe(0);
  });

  it('drops an event whose props fail validation instead of sending it', () => {
    const { tracker } = setup([]);
    // @ts-expect-error: wrong prop type is a compile error
    expect(tracker.track('recommendation_shown', { recommendationId: 42 })).toBe(false);
    expect(tracker.track('recommendation_shown', { recommendationId: 'not-a-uuid' })).toBe(false);
    expect(tracker.pending()).toBe(0);
  });
});
