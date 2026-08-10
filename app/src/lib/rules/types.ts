/**
 * Types for the recommendation engine.
 *
 * No Croatian strings here or anywhere else in this directory. Reasons are
 * returned as structured data and rendered by the UI through i18n, so the
 * engine stays language-agnostic (CONTEXT.md §2).
 */

/** What kind of work is being recommended. */
export type TaskType = 'deep' | 'shallow' | 'admin' | 'recovery'

/**
 * Circadian phase, after Pink (2018): peak, trough, rebound.
 *
 * LIMITATION, carried into Ch 2.4: Pink describes this ordering for morning
 * and intermediate chronotypes, roughly four in five people. Evening types run
 * closer to the reverse. Phase 0 assumes the common pattern and does not ask
 * for chronotype, which is a known weakness for the nightlife segment in
 * research/audience-research.md §3. Do not present it as universal.
 */
export type Phase = 'peak' | 'trough' | 'rebound' | 'night'

/** One daily check-in. Two questions, roughly fifteen seconds. */
export interface CheckIn {
  /**
   * Karolinska Sleepiness Scale, 1-9.
   * 1 = extremely alert, 9 = very sleepy, fighting sleep.
   * Åkerstedt & Gillberg (1990).
   */
  kss: number
  /** Self-reported sleep quality, 1-5. 1 = very poor, 5 = very good. */
  sleepQuality: number
  /** When the check-in was made. Local time drives the phase. */
  at: Date
}

/**
 * One line of the "based on" block shown with every recommendation.
 * Structured rather than prose so the UI can localise it.
 */
export interface Reason {
  key: 'kss' | 'phase' | 'sleepQuality' | 'sleepDemotion'
  value: string | number
}

export interface Recommendation {
  taskType: TaskType
  /** Which rule fired. Stored per recommendation so Ch 3 can report frequencies. */
  ruleId: string
  /** Modifiers applied after the matched rule, e.g. sleep demotion. */
  modifiers: string[]
  phase: Phase
  /** Drives the transparent explanation. Never empty. */
  reasons: Reason[]
}

/** A rule in the table. Declarative so the table can be printed into the thesis. */
export interface Rule {
  id: string
  /** Short English label for documentation. UI never renders this. */
  label: string
  taskType: TaskType
  matches: (input: { kss: number; phase: Phase }) => boolean
}
