import { USAGE_BATCH_MAX, UsageEvent, type UsageEventName, type UsageEventProps } from './usage';

/**
 * Client-side queue for FR11 usage events. Pure: the transport, clock and id
 * generator are injected, so the app and the tests use the same code.
 *
 * - `track` is typed per event name: wrong or missing props fail the type check,
 *   and anything that slips past it is dropped at runtime instead of sent.
 * - `flush` sends batches of at most USAGE_BATCH_MAX. A retryable failure keeps
 *   the batch queued; a rejected batch (400) is dropped so it cannot loop.
 * - The queue is capped; the oldest events go first when it overflows.
 */
export type SendResult = 'ok' | 'retry' | 'rejected';

export interface UsageTrackerOptions {
  send: (events: UsageEvent[]) => Promise<SendResult>;
  context: Pick<UsageEvent, 'sessionId' | 'platform' | 'appVersion'>;
  newId: () => string;
  now?: () => Date;
  maxQueue?: number;
}

export function createUsageTracker({ send, context, newId, now = () => new Date(), maxQueue = 500 }: UsageTrackerOptions) {
  let queue: UsageEvent[] = [];
  let flushing: Promise<void> | null = null;

  function track<N extends UsageEventName>(name: N, props: UsageEventProps<N>): boolean {
    const parsed = UsageEvent.safeParse({ ...context, id: newId(), occurredAt: now().toISOString(), event: { name, v: 1, props } });
    if (!parsed.success) return false;
    queue.push(parsed.data);
    if (queue.length > maxQueue) queue = queue.slice(queue.length - maxQueue);
    return true;
  }

  async function drain() {
    while (queue.length > 0) {
      const batch = queue.slice(0, USAGE_BATCH_MAX);
      let result: SendResult;
      try { result = await send(batch); } catch { result = 'retry'; }
      if (result === 'retry') return;
      const sent = new Set(batch.map((e) => e.id));
      queue = queue.filter((e) => !sent.has(e.id));
    }
  }

  /** Sends everything queued. Concurrent calls share one in-flight flush. */
  function flush(): Promise<void> {
    flushing ??= drain().finally(() => { flushing = null; });
    return flushing;
  }

  return { track, flush, pending: () => queue.length };
}
export type UsageTracker = ReturnType<typeof createUsageTracker>;
