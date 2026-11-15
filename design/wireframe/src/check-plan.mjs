// Validates plan.js and writes PLOCA.md, the same content as a readable document.
// Run: npm run check
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { computeBudget } from './budget.js'
import { lanes, process as stages, types } from './plan.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const repo = path.resolve(here, '../../..')
const errors = []
const fail = (m) => errors.push(m)

const ids = new Set()
const seen = (id) => (ids.has(id) ? fail(`duplicate id ${id}`) : ids.add(id))
const decisionLane = lanes.find((l) => l.id === 'D')
const decisionText = decisionLane.cards.map((c) => c.body + ' ' + c.title).join(' ')

for (const lane of lanes) {
  for (const c of lane.cards) {
    seen(c.id)
    if (!types[c.type]) fail(`${c.id}: unknown type ${c.type}`)
    if (['dokaz', 'odluka'].includes(c.type) && !c.source) fail(`${c.id}: ${c.type} needs a source`)
    if (c.type === 'pretpostavka' && !c.check) fail(`${c.id}: an assumption must say how it is checked`)
    if (c.source && !fs.existsSync(path.join(repo, c.source))) fail(`${c.id}: source not found: ${c.source}`)
    if (c.type === 'otvoreno' && lane.id !== 'D' && !decisionText.includes(c.id)) fail(`${c.id}: open question is not listed in lane 6`)
  }
  if (!lane.flow) continue
  const steps = [...lane.flow.steps, ...(lane.flow.branch ? [lane.flow.branch] : [])]
  for (const s of steps) {
    seen(s.id)
    if (typeof s.seconds !== 'number') fail(`${s.id}: step needs seconds`)
    if (!s.why) fail(`${s.id}: step needs the requirement it serves`)
    if (!s.a11y) fail(`${s.id}: step needs an accessibility rule`)
  }
}

const b = computeBudget()
if (b.checkInSeconds > b.limits.checkInSeconds) fail(`check-in ${b.checkInSeconds} s exceeds ${b.limits.checkInSeconds} s (FZ2)`)
if (b.totalMinutes > b.limits.studyMinutes) fail(`study total ${b.totalMinutes.toFixed(1)} min exceeds ${b.limits.studyMinutes} min`)

if (errors.length) {
  console.error('Plan check failed:\n- ' + errors.join('\n- '))
  process.exitCode = 1
} else {
  const counts = Object.fromEntries(Object.keys(types).map((k) => [k, 0]))
  lanes.forEach((l) => l.cards.forEach((c) => counts[c.type]++))
  console.log(`OK: ${lanes.length} lanes, ${ids.size} cards and steps; ` + Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', '))
  console.log(`Budget: ${b.totalSeconds} s ≈ ${b.totalMinutes.toFixed(1)} min over 14 days; check-in ${b.checkInSeconds} s`)
}

// ── PLOCA.md ──
const md = []
md.push('# ionie · plan prije ekrana', '')
md.push('Generirano iz [`src/plan.js`](src/plan.js) naredbom `npm run check`. Ne uređuj ručno.', '')
md.push(`**${stages.title}:** ` + stages.steps.map((s, i) => (i === stages.current ? `**${i + 1}. ${s}** ← ovdje smo` : `${i + 1}. ${s}`)).join(' → '), '')
md.push('| Oznaka | Značenje |', '|---|---|')
const meaning = { dokaz: 'piše u datoteci iz repozitorija', odluka: 'već odlučeno ili već u kodu', prijedlog: 'preporuka, čeka odluku', pretpostavka: 'nema dokaza, piše kako provjeriti', ne: 'odbačeno, s razlogom', otvoreno: 'odluka prije prvog ekrana' }
for (const [k, t] of Object.entries(types)) md.push(`| ${t.label} | ${meaning[k]} |`)
md.push('')
const stepTable = (flow) => {
  const rows = [`**${flow.title}**`, '', '| Korak | Što | Sekunde | Zahtjev | Pristupačnost |', '|---|---|---|---|---|']
  const steps = [...flow.steps, ...(flow.branch ? [flow.branch] : [])]
  for (const s of steps) rows.push(`| ${s.id} · ${s.title} | ${s.body.replaceAll('\n', ', ')} | ${s.seconds} | ${s.why} | ${s.a11y} |`)
  if (flow.loop) rows.push('', 'Petlja: nakon L5 sljedeći dan opet L1.')
  return rows.join('\n')
}
for (const lane of lanes) {
  md.push(`## ${lane.title}`, '', `*${lane.question}*`, '')
  if (lane.flow && lane.flowFirst) md.push(stepTable(lane.flow), '')
  if (lane.budget) {
    md.push('**Vremenski budžet sudionika**', '', '| Kada | Što | s/dan | Dana | Ukupno s |', '|---|---|---|---|---|')
    for (const r of b.rows) md.push(`| ${r.when} | ${r.label} | ${r.perDay} | ${r.dayCount} | ${r.total} |`)
    md.push(`| | **Ukupno** | | | **${b.totalSeconds} s ≈ ${b.totalMinutes.toFixed(1).replace('.', ',')} min** |`, '')
  }
  for (const c of lane.cards) {
    md.push(`- **${c.id} · ${types[c.type].label} · ${c.title}.** ${c.body.replaceAll('\n', ' ')}`)
    if (c.problem) md.push(`  *Problem:* ${c.problem}`)
    if (c.check) md.push(`  *Provjera:* ${c.check}`)
    if (c.source) md.push(`  *Izvor:* \`${c.source}\``)
  }
  md.push('')
  if (lane.flow && !lane.flowFirst) md.push(stepTable(lane.flow), '')
}
fs.writeFileSync(path.join(here, '..', 'PLOCA.md'), md.join('\n'))
