// Sums the time budget in plan.js from the flow steps' seconds, so the board, PLOCA.md
// and the validator always show the same numbers.
import { budget, lanes } from './plan.js'

export function allSteps() {
  const steps = {}
  for (const lane of lanes) {
    if (!lane.flow) continue
    for (const s of lane.flow.steps) steps[s.id] = s
    if (lane.flow.branch) steps[lane.flow.branch.id] = lane.flow.branch
  }
  return steps
}

export function computeBudget() {
  const steps = allSteps()
  const rows = budget.rows.map((r) => {
    const perDay = r.seconds ?? r.items.reduce((sum, id) => {
      if (!steps[id]) throw new Error(`budget references unknown step ${id}`)
      return sum + steps[id].seconds
    }, 0)
    const dayCount = r.onDays ? r.onDays.length : r.days[1] - r.days[0] + 1
    const when = r.onDays ? r.onDays.map((d) => `${d}.`).join(' i ') + ' dan'
      : r.days[0] === r.days[1] ? `${r.days[0]}. dan` : `${r.days[0]}.–${r.days[1]}. dan`
    return { ...r, perDay, dayCount, total: perDay * dayCount, when }
  })
  const totalSeconds = rows.reduce((s, r) => s + r.total, 0)
  const checkInSeconds = budget.checkIn.reduce((s, id) => s + steps[id].seconds, 0)
  return { rows, totalSeconds, totalMinutes: totalSeconds / 60, checkInSeconds, limits: budget.limits }
}
