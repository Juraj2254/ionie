import { z } from 'zod';

/**
 * FR11 usage events: what a person did in the app, never what they answered.
 *
 * Every event is one member of a discriminated union on `name`. Each member has
 * a literal `v` (schema version) and its own `props` shape, so the app, the
 * backend and the database row agree at compile time and at runtime. Adding an
 * event means adding one member here, one name to the database check
 * constraint and one row to docs/product/onboarding-research-flow.md §6.
 *
 * Privacy rules (docs/product/pilot-study.md, data and privacy):
 * - no e-mail, IP address, free text, task text, research answer or
 *   accessibility setting in any prop;
 * - props reference other rows by id or carry a value from a closed list;
 * - unknown props are rejected (`strict`), so nothing leaks in by accident.
 */

/** Onboarding steps, in order (onboarding-research-flow.md §2). */
export const ONBOARDING_STEPS = ['email', 'code', 'consent', 'demographics', 'who5_1', 'who5_2', 'who5_3', 'who5_4', 'who5_5'] as const;
export const OnboardingStep = z.enum(ONBOARDING_STEPS);
export type OnboardingStep = z.infer<typeof OnboardingStep>;

/** Sections whose save can fail; `save_failed` names one of these. */
export const SAVE_SECTIONS = ['consent', 'demographics', 'who5', 'check_in', 'task', 'adherence', 'calendar_event'] as const;
export const SaveSection = z.enum(SAVE_SECTIONS);

/** Controlled failure codes. Never a raw error message, which may contain personal data. */
export const CLIENT_ERROR_CODES = ['network', 'timeout', 'unauthorized', 'invalid', 'unavailable', 'rate_limited', 'permission_denied', 'unknown'] as const;
export const ClientErrorCode = z.enum(CLIENT_ERROR_CODES);
export type ClientErrorCode = z.infer<typeof ClientErrorCode>;

/** Reminder slots from the pilot protocol (10:00 and 16:00). */
export const ReminderSlot = z.enum(['morning', 'afternoon']);

const Id = z.string().uuid();
const NoProps = z.object({}).strict();
const event = <N extends string, P extends z.ZodType>(name: N, props: P) =>
  z.object({ name: z.literal(name), v: z.literal(1), props }).strict();

export const UsageEventBody = z.discriminatedUnion('name', [
  // Sessions and reminders
  event('app_open', NoProps),
  event('notification_opened', z.object({ slot: ReminderSlot }).strict()),

  // Onboarding funnel (onboarding-research-flow.md §6)
  event('onboarding_started', NoProps),
  event('onboarding_step_viewed', z.object({ step: OnboardingStep }).strict()),
  event('consent_saved', NoProps),
  event('demographics_saved', NoProps),
  event('who5_baseline_saved', NoProps),
  event('onboarding_completed', NoProps),

  // Core loop. The answer itself lives in its own table; the event only marks the action.
  event('check_in', z.object({ checkInId: Id, source: z.enum(['notification', 'manual']) }).strict()),
  event('task_entered', NoProps),
  event('recommendation_shown', z.object({ recommendationId: Id }).strict()),
  event('adherence_answered', z.object({ recommendationId: Id }).strict()),
  event('weekly_summary_opened', z.object({ week: z.union([z.literal(1), z.literal(2)]) }).strict()),

  // Google Calendar (ADR 0012, proposed). Emitted only once the integration ships.
  event('calendar_connect_started', NoProps),
  event('calendar_connected', NoProps),
  event('calendar_connect_failed', z.object({ error: ClientErrorCode }).strict()),
  event('calendar_disconnected', NoProps),
  event('slot_added_to_calendar', z.object({ recommendationId: Id }).strict()),
  event('slot_calendar_dismissed', z.object({ recommendationId: Id }).strict()),

  // Failures, so abandonment and technical errors can be told apart.
  event('save_failed', z.object({ section: SaveSection, error: ClientErrorCode }).strict()),
]);
export type UsageEventBody = z.infer<typeof UsageEventBody>;
export type UsageEventName = UsageEventBody['name'];
export type UsageEventProps<N extends UsageEventName> = Extract<UsageEventBody, { name: N }>['props'];

/** Every event name, derived from the union so the list cannot drift. */
export const USAGE_EVENT_NAMES = UsageEventBody.options.map((o) => o.shape.name.value) as readonly UsageEventName[];

export const PLATFORMS = ['web', 'ios', 'android'] as const;

/**
 * One event as the app sends it. The client generates `id`, so a retried batch
 * is stored once. The server adds `received_at` and the participant's identity
 * from the token; the client never sends a user id.
 */
export const UsageEvent = z.object({
  id: Id,
  occurredAt: z.string().datetime({ offset: true }),
  sessionId: Id,
  platform: z.enum(PLATFORMS),
  appVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
  event: UsageEventBody,
}).strict();
export type UsageEvent = z.infer<typeof UsageEvent>;

export const USAGE_BATCH_MAX = 50;
export const UsageEventBatch = z.object({ events: z.array(UsageEvent).min(1).max(USAGE_BATCH_MAX) }).strict();
export type UsageEventBatch = z.infer<typeof UsageEventBatch>;

export const UsageEventBatchResponse = z.object({ ok: z.literal(true), accepted: z.number().int().min(0) });
export type UsageEventBatchResponse = z.infer<typeof UsageEventBatchResponse>;
