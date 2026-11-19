// Validates the flow in spec.js and writes docs/product/screen-map.md. Run: npm run check
import { writeFileSync } from 'node:fs'
import { backTarget } from './board.js'
import { lanes, links, screens, statuses } from './spec.js'

const byId = Object.fromEntries(screens.map((s) => [s.id, s]))
const errors = []

for (const l of links) {
  const [src, key] = l.from.split('.')
  if (!byId[src]) errors.push(`${l.from}: unknown source screen`)
  else if (key && !byId[src].items.some((i) => i.key === key)) errors.push(`${l.from}: unknown item key`)
  if (!byId[l.to]) errors.push(`${l.from} -> ${l.to}: unknown target screen`)
}

for (const s of screens) {
  const out = links.filter((l) => l.from.split('.')[0] === s.id && l.to !== s.id)
  if (!out.length && !s.tabs && !backTarget(s.id)) errors.push(`${s.id}: dead end, no way forward or back`)
  if (!['A1', 'C5', 'E8'].includes(s.id) && !links.some((l) => l.to === s.id && l.from.split('.')[0] !== s.id)) {
    errors.push(`${s.id}: unreachable`)
  }
  if (s.back && !backTarget(s.id)) errors.push(`${s.id}: has back arrow but no incoming next link to return to`)
}

const story = screens.filter((s) => s.story).sort((a, b) => a.story - b.story)
story.forEach((s, i) => {
  if (s.story !== i + 1) errors.push(`story numbers must be 1..n without gaps (at ${s.id})`)
})

const kindName = { next: 'forward', back: 'back', system: 'automatic', edge: 'edge case' }
const md = [
  '# ionie screens and user flow',
  '',
  'Generated from `design/ux/src/spec.js` by `npm run check`. Do not edit by hand.',
  '',
  '## Core user flow, in order',
  '',
  ...story.map((s) => `${s.story}. **${s.id} ${s.title}** — ${s.note}`),
  '',
]

for (const lane of lanes) {
  md.push(`## ${lane.title}`, '', `_${lane.who}_`, '')
  for (const s of screens.filter((x) => x.lane === lane.id)) {
    md.push(`### ${s.id} · ${s.title} (${statuses[s.status]})`, '', s.note, '')
    const back = backTarget(s.id)
    if (back) md.push(`- Back: ${back}.`)
    for (const l of links.filter((x) => x.from.split('.')[0] === s.id)) {
      const key = l.from.split('.')[1]
      const item = key ? s.items.find((i) => i.key === key) : null
      const trigger = item ? `"${item.text.replace(/\n/g, ' ')}"` : 'Automatic'
      md.push(`- ${trigger} -> **${l.to}** ${byId[l.to]?.title ?? ''} (${l.label}, ${kindName[l.kind]}).`)
    }
    const from = [...new Set(links.filter((l) => l.to === s.id && l.from.split('.')[0] !== s.id).map((l) => l.from.split('.')[0]))]
    if (from.length) md.push(`- Reached from: ${from.join(', ')}.`)
    md.push('')
  }
}

writeFileSync(new URL('../../../docs/product/screen-map.md', import.meta.url), md.join('\n'))

console.log(`${screens.length} screens, ${links.length} links, ${story.length} core steps`)
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log('Flow OK, docs/product/screen-map.md written')
