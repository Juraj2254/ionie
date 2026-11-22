import { z } from 'zod';

/**
 * Shared contracts for the app, the backend and the tests.
 *
 * One Zod schema defines the API payload, the TypeScript type and the database
 * row shape, so a renamed field fails the type check everywhere at once.
 * Functional requirements (FR) refer to docs/product/requirements.md.
 */

/** Energy scale, 1–7 with described end points (docs/product/requirements.md): 1 = Drained, 7 = Fully rested. */
export const ENERGY_MIN = 1;
export const ENERGY_MAX = 7;
export const Energy = z.number().int().min(ENERGY_MIN).max(ENERGY_MAX);

/** Karolinska Sleepiness Scale, 1–9 (Åkerstedt & Gillberg 1990). Research item, shown in Croatian. */
export const Kss = z.number().int().min(1).max(9);

/** FR1: passwordless e-mail one-time code authentication (ADR 0004). */
export const AuthCodeRequest = z.object({
  email: z.string().trim().email().max(254),
});
export type AuthCodeRequest = z.infer<typeof AuthCodeRequest>;

export const AuthVerifyRequest = z.object({
  email: z.string().trim().email().max(254),
  code: z.string().trim().regex(/^\d{6}$/),
});
export type AuthVerifyRequest = z.infer<typeof AuthVerifyRequest>;

export const AuthRefreshRequest = z.object({
  refreshToken: z.string().min(1),
});
export type AuthRefreshRequest = z.infer<typeof AuthRefreshRequest>;

export const AuthSessionResponse = z.object({
  ok: z.literal(true),
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresAt: z.number().int().positive(),
});
export type AuthSessionResponse = z.infer<typeof AuthSessionResponse>;

/** FR1 / Onboarding: explicit consent & 18+ confirmation. */
export const ConsentRequest = z.object({
  textVersion: z.string().trim().min(1).max(40),
  granted: z.literal(true),
  isAdult: z.literal(true),
});
export type ConsentRequest = z.infer<typeof ConsentRequest>;

/** Onboarding: three controlled demographic items saved in one transaction. */
export const DemographicAnswer = z.object({
  itemId: z.string().trim().min(1).max(40),
  itemCode: z.string().trim().min(1).max(40),
  textVersion: z.string().trim().min(1).max(40),
  value: z.string().trim().min(1).max(80),
});
export type DemographicAnswer = z.infer<typeof DemographicAnswer>;

export const DemographicsRequest = z.object({
  answers: z.tuple([DemographicAnswer, DemographicAnswer, DemographicAnswer]),
});
export type DemographicsRequest = z.infer<typeof DemographicsRequest>;

export const ONBOARDING_SECTIONS = ['consent', 'demographics', 'who5', 'complete'] as const;
export const OnboardingSection = z.enum(ONBOARDING_SECTIONS);
export type OnboardingSection = z.infer<typeof OnboardingSection>;

export const OnboardingStatusResponse = z.object({
  nextSection: OnboardingSection,
  emailVerified: z.boolean(),
  consentSaved: z.boolean(),
  demographicsCount: z.number().int().min(0).max(3),
  who5Count: z.number().int().min(0).max(5),
});
export type OnboardingStatusResponse = z.infer<typeof OnboardingStatusResponse>;

/** FR2: one energy check-in. Takes at most 15 seconds. KSS only on measurement days. */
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

/** FR4: the single most important task of the day, one line (or skipped). Client sends localDate so UTC midnight never shifts Croatian dates. */
export const DailyTaskRequest = z.object({
  localDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  title: z.string().trim().min(1).max(120).optional(),
  skipped: z.boolean().optional(),
}).refine((v) => v.skipped === true || (typeof v.title === 'string' && v.title.length > 0), {
  message: 'Provide a task title or mark skipped',
});
export type DailyTaskRequest = z.infer<typeof DailyTaskRequest>;

/** FR5: deterministic slot recommendation. */
export const SLOT_WINDOWS = ['morning', 'afternoon'] as const;
export const SLOT_BLOCKS = ['09:00-12:00', '14:00-17:00'] as const;
export const SLOT_RULE_IDS = ['higher_average', 'tie', 'not_enough_data'] as const;

export const RecommendationResponse = z.object({
  id: z.string().uuid(),
  slot: z.enum(SLOT_WINDOWS),
  block: z.enum(SLOT_BLOCKS),
  ruleId: z.enum(SLOT_RULE_IDS),
  morningAvg: z.number().nullable(),
  afternoonAvg: z.number().nullable(),
  morningCount: z.number().int().min(0),
  afternoonCount: z.number().int().min(0),
  explanation: z.string().min(1),
});
export type RecommendationResponse = z.infer<typeof RecommendationResponse>;

/** FR7: one-tap adherence answer about yesterday's recommended slot. */
export const ADHERENCE_ANSWERS = ['yes', 'partly', 'no'] as const;
export const AdherenceRequest = z.object({
  recommendationId: z.string().uuid().optional(),
  answer: z.enum(ADHERENCE_ANSWERS),
});
export type AdherenceRequest = z.infer<typeof AdherenceRequest>;

/** Daily loop aggregate state for Home / Today. */
export const TodayStateResponse = z.object({
  studyDay: z.number().int().min(0),
  showsRecommendations: z.boolean(),
  asksKss: z.boolean(),
  morningDone: z.boolean(),
  afternoonDone: z.boolean(),
  pendingAdherenceRecommendationId: z.string().uuid().nullable(),
  taskTitle: z.string().nullable(),
  taskSkipped: z.boolean(),
  recommendation: RecommendationResponse.nullable(),
  needsFinalCheck: z.boolean(),
});
export type TodayStateResponse = z.infer<typeof TodayStateResponse>;

/** FR6: individual energy profile averages per part of the day. */
export const EnergyProfileResponse = z.object({
  morningAvg: z.number().nullable(),
  afternoonAvg: z.number().nullable(),
  morningCount: z.number().int().min(0),
  afternoonCount: z.number().int().min(0),
});
export type EnergyProfileResponse = z.infer<typeof EnergyProfileResponse>;

/** FR8: weekly energy-pattern summary. */
export const WeeklySummaryDay = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  morningAvg: z.number().nullable(),
  afternoonAvg: z.number().nullable(),
});
export type WeeklySummaryDay = z.infer<typeof WeeklySummaryDay>;

export const WeeklySummaryResponse = z.object({
  week: z.union([z.literal(1), z.literal(2)]),
  days: z.array(WeeklySummaryDay),
  lowestEnergyDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
});
export type WeeklySummaryResponse = z.infer<typeof WeeklySummaryResponse>;

/** FR10: WHO-5, five items scored 0–5, at baseline (T0) and final (T1) measurement. */
const Who5Item = z.number().int().min(0).max(5);
export const Who5Request = z.object({
  measurement: z.enum(['T0', 'T1']),
  textVersion: z.string().trim().min(1).max(40),
  items: z.tuple([Who5Item, Who5Item, Who5Item, Who5Item, Who5Item]),
});
export type Who5Request = z.infer<typeof Who5Request>;

/** WHO-5 percentage score (raw sum × 4), Topp et al. (2015). */
export const who5Percent = (items: readonly number[]) => items.reduce((sum, item) => sum + item, 0) * 4;

/** Day 17 final feedback: 3 acceptance ratings (1–7) + optional open note. */
export const Rating1to7 = z.number().int().min(1).max(7);
export const FinalFeedbackRequest = z.object({
  usefulness: Rating1to7,
  easeOfUse: Rating1to7,
  keepUsing: Rating1to7,
  openNote: z.string().trim().max(1000).optional(),
});
export type FinalFeedbackRequest = z.infer<typeof FinalFeedbackRequest>;

/** FR3 / FR9: Web Push subscription registration. */
export const PushSubscriptionRequest = z.object({
  endpoint: z.string().url(),
  p256dh: z.string().min(1),
  auth: z.string().min(1),
});
export type PushSubscriptionRequest = z.infer<typeof PushSubscriptionRequest>;

/** FR11: usage events (typed per event) and the client queue that sends them. */
export * from './usage';
export * from './usage-tracker';

/** Error body for every non-2xx API response. */
export const API_ERRORS = ['unauthorized', 'invalid', 'unavailable', 'rate_limited'] as const;
export type ApiErrorCode = (typeof API_ERRORS)[number];
export const ApiError = z.object({ ok: z.literal(false), reason: z.enum(API_ERRORS) });
export type ApiError = z.infer<typeof ApiError>;

export const HealthResponse = z.object({ ready: z.boolean() });
export type HealthResponse = z.infer<typeof HealthResponse>;
