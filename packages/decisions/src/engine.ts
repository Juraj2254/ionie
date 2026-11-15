/**
 * The recommendation engine.
 *
 * Pure functions, no side effects, no I/O, no randomness. Given the same
 * check-in it always returns the same recommendation — which is what makes it
 * inspectable in a viva and reportable in Ch 2.4.
 *
 * The explanation is a first-class return value, not something the UI derives
 * afterwards (CONTEXT.md §6). Every recommendation carries the reasons that
 * produced it.
 */

import type { CheckIn, Phase, Reason, Recommendation, Rule, TaskType } from './types'

/** Karolinska bands. Kept as named constants so Ch 2.4 can cite the cut-points. */
export const KSS_ALERT_MAX = 5
export const KSS_SLEEPY_MIN = 8

/** Sleep quality at or below this demotes deep work. */
export const SLEEP_POOR_MAX = 2

/**
 * Clock hour to circadian phase, after Pink (2018).
 *
 * Boundaries are deliberate round numbers rather than fitted values — there is
 * no participant data yet to fit them to. Ch 2.4 should say so plainly.
 */
export function phaseFor(at: Date): Phase {
  const h = at.getHours()
  if (h >= 5 && h < 12) return 'peak'
  if (h >= 12 && h < 16) return 'trough'
  if (h >= 16 && h < 21) return 'rebound'
  return 'night'
}

/**
 * The rule table. Ordered — the first match wins.
 *
 * Ordering matters and is part of the design: sleepiness overrides time of day,
 * because a recommendation to do demanding work at a moment the person has just
 * told us they are fighting sleep would be both useless and faintly insulting.
 */
export const RULES: Rule[] = [
  {
    id: 'R1',
    label: 'Very sleepy — recover regardless of time',
    taskType: 'recovery',
    matches: ({ kss }) => kss >= KSS_SLEEPY_MIN,
  },
  {
    id: 'R2',
    label: 'Sleepy at night — recover',
    taskType: 'recovery',
    matches: ({ kss, phase }) => kss > KSS_ALERT_MAX && phase === 'night',
  },
  {
    id: 'R3',
    label: 'Sleepy during the day — lowest-demand work only',
    taskType: 'shallow',
    matches: ({ kss }) => kss > KSS_ALERT_MAX,
  },
  {
    id: 'R4',
    label: 'Alert during morning peak — deep work',
    taskType: 'deep',
    matches: ({ phase }) => phase === 'peak',
  },
  {
    id: 'R5',
    label: 'Alert during afternoon trough — administrative work',
    taskType: 'admin',
    matches: ({ phase }) => phase === 'trough',
  },
  {
    id: 'R6',
    label: 'Alert during rebound — second deep-work window',
    taskType: 'deep',
    matches: ({ phase }) => phase === 'rebound',
  },
  {
    id: 'R7',
    label: 'Alert at night — shallow work, protect sleep',
    taskType: 'shallow',
    matches: ({ phase }) => phase === 'night',
  },
]

/**
 * Modifier M1 — poor sleep demotes deep work to shallow.
 *
 * Rationale for Ch 2.4: the Croatian occupational-health literature describes
 * the progression as energy depletion first, then chronic fatigue, then sleep
 * problems, then attention and concentration difficulties. Self-reported poor
 * sleep is therefore treated as reduced capacity for demanding work even when
 * the person reports themselves alert.
 */
const MODIFIER_SLEEP_DEMOTION = 'M1'

function applySleepModifier(
  taskType: TaskType,
  sleepQuality: number,
): { taskType: TaskType; modifiers: string[] } {
  if (taskType === 'deep' && sleepQuality <= SLEEP_POOR_MAX) {
    return { taskType: 'shallow', modifiers: [MODIFIER_SLEEP_DEMOTION] }
  }
  return { taskType, modifiers: [] }
}

function assertValid(checkIn: CheckIn): void {
  const { kss, sleepQuality } = checkIn
  if (!Number.isInteger(kss) || kss < 1 || kss > 9) {
    throw new RangeError(`kss must be an integer 1-9, received ${kss}`)
  }
  if (!Number.isInteger(sleepQuality) || sleepQuality < 1 || sleepQuality > 5) {
    throw new RangeError(`sleepQuality must be an integer 1-5, received ${sleepQuality}`)
  }
}

/**
 * Produce a recommendation for one check-in.
 *
 * Throws on out-of-range input rather than guessing — a silently clamped value
 * would corrupt the study data.
 */
export function recommend(checkIn: CheckIn): Recommendation {
  assertValid(checkIn)

  const phase = phaseFor(checkIn.at)
  const matched = RULES.find((rule) => rule.matches({ kss: checkIn.kss, phase }))

  // The table is exhaustive over the four phases, so this cannot happen. It is
  // an assertion rather than a fallback: a silent default would hide a gap in
  // the table, and the table is the thesis contribution.
  if (!matched) {
    throw new Error(`No rule matched (kss=${checkIn.kss}, phase=${phase}). Rule table has a gap.`)
  }

  const { taskType, modifiers } = applySleepModifier(matched.taskType, checkIn.sleepQuality)

  const reasons: Reason[] = [
    { key: 'kss', value: checkIn.kss },
    { key: 'phase', value: phase },
    { key: 'sleepQuality', value: checkIn.sleepQuality },
  ]
  if (modifiers.includes(MODIFIER_SLEEP_DEMOTION)) {
    reasons.push({ key: 'sleepDemotion', value: checkIn.sleepQuality })
  }

  return { taskType, ruleId: matched.id, modifiers, phase, reasons }
}
