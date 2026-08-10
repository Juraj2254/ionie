import { describe, expect, it } from 'vitest'
import { KSS_ALERT_MAX, KSS_SLEEPY_MIN, RULES, phaseFor, recommend } from './engine'
import type { TaskType } from './types'

/** Helper: a Date at a given local hour. Date chosen arbitrarily; only the hour matters. */
const at = (hour: number) => new Date(2026, 9, 6, hour, 0, 0)

/** Default good sleep, so tests isolate the variable under test. */
const check = (kss: number, hour: number, sleepQuality = 4) => ({
  kss,
  sleepQuality,
  at: at(hour),
})

describe('phaseFor', () => {
  it('maps hours to Pink phases', () => {
    expect(phaseFor(at(5))).toBe('peak')
    expect(phaseFor(at(9))).toBe('peak')
    expect(phaseFor(at(11))).toBe('peak')
    expect(phaseFor(at(12))).toBe('trough')
    expect(phaseFor(at(15))).toBe('trough')
    expect(phaseFor(at(16))).toBe('rebound')
    expect(phaseFor(at(20))).toBe('rebound')
    expect(phaseFor(at(21))).toBe('night')
    expect(phaseFor(at(3))).toBe('night')
  })

  it('covers all 24 hours with no gaps', () => {
    const phases = Array.from({ length: 24 }, (_, h) => phaseFor(at(h)))
    expect(phases).toHaveLength(24)
    expect(phases.every((p) => ['peak', 'trough', 'rebound', 'night'].includes(p))).toBe(true)
  })
})

describe('recommend — alert participant', () => {
  it('recommends deep work during the morning peak', () => {
    const r = recommend(check(2, 9))
    expect(r.taskType).toBe('deep')
    expect(r.ruleId).toBe('R4')
  })

  it('recommends admin work during the afternoon trough', () => {
    const r = recommend(check(3, 14))
    expect(r.taskType).toBe('admin')
    expect(r.ruleId).toBe('R5')
  })

  it('recommends deep work again during the rebound', () => {
    const r = recommend(check(3, 18))
    expect(r.taskType).toBe('deep')
    expect(r.ruleId).toBe('R6')
  })

  it('recommends shallow work at night, protecting sleep', () => {
    const r = recommend(check(2, 23))
    expect(r.taskType).toBe('shallow')
    expect(r.ruleId).toBe('R7')
  })
})

describe('recommend — sleepiness overrides time of day', () => {
  it('recommends recovery at the top of the scale even during peak', () => {
    const r = recommend(check(9, 9))
    expect(r.taskType).toBe('recovery')
    expect(r.ruleId).toBe('R1')
  })

  it('recommends recovery when sleepy at night', () => {
    const r = recommend(check(7, 23))
    expect(r.taskType).toBe('recovery')
    expect(r.ruleId).toBe('R2')
  })

  it('recommends shallow work when sleepy during the day', () => {
    const r = recommend(check(7, 9))
    expect(r.taskType).toBe('shallow')
    expect(r.ruleId).toBe('R3')
  })

  it('never recommends deep work above the alert threshold', () => {
    const deepFound: number[] = []
    for (let kss = KSS_ALERT_MAX + 1; kss <= 9; kss++) {
      for (let hour = 0; hour < 24; hour++) {
        if (recommend(check(kss, hour)).taskType === 'deep') deepFound.push(kss)
      }
    }
    expect(deepFound).toEqual([])
  })
})

describe('modifier M1 — poor sleep demotes deep work', () => {
  it('demotes deep to shallow when sleep quality is poor', () => {
    const r = recommend(check(2, 9, 1))
    expect(r.taskType).toBe('shallow')
    expect(r.ruleId).toBe('R4') // the matched rule is still recorded
    expect(r.modifiers).toContain('M1')
  })

  it('leaves deep work intact when sleep quality is adequate', () => {
    const r = recommend(check(2, 9, 3))
    expect(r.taskType).toBe('deep')
    expect(r.modifiers).toEqual([])
  })

  it('does not demote non-deep recommendations', () => {
    const r = recommend(check(3, 14, 1))
    expect(r.taskType).toBe('admin')
    expect(r.modifiers).toEqual([])
  })
})

describe('explanation', () => {
  it('always returns reasons', () => {
    for (let kss = 1; kss <= 9; kss++) {
      for (let hour = 0; hour < 24; hour++) {
        expect(recommend(check(kss, hour)).reasons.length).toBeGreaterThan(0)
      }
    }
  })

  it('reports the values the participant actually entered', () => {
    const r = recommend(check(6, 14, 2))
    expect(r.reasons).toContainEqual({ key: 'kss', value: 6 })
    expect(r.reasons).toContainEqual({ key: 'phase', value: 'trough' })
    expect(r.reasons).toContainEqual({ key: 'sleepQuality', value: 2 })
  })

  it('names the demotion when it fires, so the change is visible', () => {
    const r = recommend(check(2, 9, 1))
    expect(r.reasons).toContainEqual({ key: 'sleepDemotion', value: 1 })
  })

  it('contains no Croatian text — strings belong in i18n', () => {
    const serialised = JSON.stringify(recommend(check(4, 10, 3)))
    expect(serialised).not.toMatch(/[čćžšđ]/i)
  })
})

describe('determinism and totality', () => {
  it('returns a recommendation for every valid input', () => {
    const seen = new Set<TaskType>()
    for (let kss = 1; kss <= 9; kss++) {
      for (let sleepQuality = 1; sleepQuality <= 5; sleepQuality++) {
        for (let hour = 0; hour < 24; hour++) {
          const r = recommend({ kss, sleepQuality, at: at(hour) })
          expect(r.ruleId).toBeTruthy()
          seen.add(r.taskType)
        }
      }
    }
    // 9 * 5 * 24 = 1080 combinations, no throw. All four task types reachable.
    expect(seen).toEqual(new Set(['deep', 'shallow', 'admin', 'recovery']))
  })

  it('is deterministic — same input, same output', () => {
    const input = check(5, 13, 3)
    expect(recommend(input)).toEqual(recommend(input))
  })

  it('has unique rule ids', () => {
    const ids = RULES.map((r) => r.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('input validation', () => {
  it('rejects out-of-range Karolinska values rather than clamping', () => {
    expect(() => recommend(check(0, 9))).toThrow(RangeError)
    expect(() => recommend(check(10, 9))).toThrow(RangeError)
    expect(() => recommend(check(4.5, 9))).toThrow(RangeError)
  })

  it('rejects out-of-range sleep quality', () => {
    expect(() => recommend(check(4, 9, 0))).toThrow(RangeError)
    expect(() => recommend(check(4, 9, 6))).toThrow(RangeError)
  })
})
