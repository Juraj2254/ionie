import { z } from 'zod';

/**
 * Shared contracts for the app, the backend and the tests.
 *
 * One Zod schema defines the API payload, the TypeScript type and the database
 * row shape, so a renamed field fails the type check everywhere at once.
 * Functional requirements (FR) refer to docs/product/requirements.md.
 */

/** Energy scale, 1–7 with described end points (docs/product/requirements.md, energy scale): 1 = completely exhausted, 7 = completely rested. */
export const ENERGY_MIN = 1;
export const ENERGY_MAX = 7;
export const Energy = z.number().int().min(ENERGY_MIN).max(ENERGY_MAX);

/** Karolinska Sleepiness Scale, 1–9 (Åkerstedt & Gillberg 1990). Research item, shown in Croatian. */
export const Kss = z.number().int().min(1).max(9);

/** FR2: one energy check-in. Takes at most 15 seconds. KSS only on pilot-study measurement days. */
export const CheckInRequest = z.object({
  cognitive: Energy,
  physical: Energy,
  kss: Kss.optional(),
  /** Client clock hour; stored so pilot analysis can reproduce the time block. */
  localHour: z.number().int().min(0).max(23),
  /** FR3: from the 10:00/16:00 notification or an extra check-in at any time. */
  source: z.enum(['notification', 'manual']),
});
export type CheckInRequest = z.infer<typeof CheckInRequest>;

export const CheckInResponse = z.object({ ok: z.literal(true), id: z.string().uuid() });
export type CheckInResponse = z.infer<typeof CheckInResponse>;

/** FR4: the single most important task of the day, one line. */
export const DailyTaskRequest = z.object({ title: z.string().trim().min(1).max(120) });
export type DailyTaskRequest = z.infer<typeof DailyTaskRequest>;

/** FR7: one-tap adherence answer about yesterday's recommended slot. */
export const ADHERENCE_ANSWERS = ['yes', 'partly', 'no'] as const;
export const AdherenceRequest = z.object({ answer: z.enum(ADHERENCE_ANSWERS) });
export type AdherenceRequest = z.infer<typeof AdherenceRequest>;

/** FR10: WHO-5, five items scored 0–5, at baseline (T0) and final (T1) measurement. */
export const Who5Request = z.object({
  measurement: z.enum(['T0', 'T1']),
  items: z.tuple([0, 1, 2, 3, 4].map(() => z.number().int().min(0).max(5)) as [z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber]),
});
export type Who5Request = z.infer<typeof Who5Request>;

/** WHO-5 percentage score (raw sum × 4), Topp et al. (2015). */
export const who5Percent = (items: readonly number[]) => items.reduce((sum, item) => sum + item, 0) * 4;

/** FR11: usage log, every check-in, open, recommendation and answer with a timestamp. */
export const USAGE_EVENTS = ['app_open', 'check_in', 'task_entered', 'recommendation_shown', 'adherence_answered', 'weekly_summary_opened'] as const;
export const UsageEvent = z.object({ type: z.enum(USAGE_EVENTS), at: z.string().datetime() });
export type UsageEvent = z.infer<typeof UsageEvent>;

/** Error body for every non-2xx API response. */
export const API_ERRORS = ['unauthorized', 'invalid', 'unavailable', 'rate_limited'] as const;
export type ApiErrorCode = (typeof API_ERRORS)[number];
export const ApiError = z.object({ ok: z.literal(false), reason: z.enum(API_ERRORS) });
export type ApiError = z.infer<typeof ApiError>;

export const HealthResponse = z.object({ ready: z.boolean() });
export type HealthResponse = z.infer<typeof HealthResponse>;
