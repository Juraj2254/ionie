// Lays out plan.js as Excalidraw skeleton elements: one horizontal lane per topic,
// cards in a grid, flows as a row of steps joined by arrows.
import { computeBudget } from './budget.js'
import { lanes, process, types } from './plan.js'

const ink = '#1e1e1e'
const muted = '#495057'
const CX = 380 // x where lane content starts
const CARD_W = 320
const STEP_W = 230
const STEP_GAP = 60
const GAP = 32
const COLS = 6
const PAD = 14
const LANE_GAP = 60

export function wrap(text, max) {
  const out = []
  for (const para of String(text).split('\n')) {
    let line = ''
    for (const word of para.split(' ')) {
      if ((line + ' ' + word).trim().length > max) {
        if (line.trim()) out.push(line.trim())
        line = word
      } else line += ' ' + word
    }
    out.push(line.trim())
  }
  return out.join('\n')
}
const nlines = (t) => (t ? t.split('\n').length : 0)

export function buildSkeleton() {
  const els = []
  let n = 0
  const uid = (p) => `${p}-${n++}`
  const text = (x, y, t, o = {}) => {
    els.push({ type: 'text', id: o.id ?? uid('t'), x, y, text: t, fontSize: o.size ?? 15, strokeColor: o.color ?? ink, fontFamily: 5, groupIds: o.group ? [o.group] : [] })
  }
  const rect = (x, y, w, h, o = {}) => {
    const e = {
      type: o.type ?? 'rectangle', id: o.id ?? uid('r'), x, y, width: w, height: h,
      strokeColor: o.stroke ?? ink, backgroundColor: o.bg ?? 'transparent',
      fillStyle: o.fill ?? 'solid', strokeStyle: o.style ?? 'solid', strokeWidth: o.width ?? 1,
      roughness: 1, roundness: o.round === false ? null : { type: 3 }, groupIds: o.group ? [o.group] : [],
    }
    if (o.label) e.label = { text: o.label, fontSize: o.size ?? 15, fontFamily: 5, strokeColor: o.labelColor ?? ink, textAlign: o.align ?? 'center', verticalAlign: 'middle' }
    els.push(e)
    return e
  }
  const arrow = (pts, o = {}) => {
    const [x0, y0] = pts[0]
    const rel = pts.map(([px, py]) => [px - x0, py - y0])
    const xs = rel.map((p) => p[0])
    const ys = rel.map((p) => p[1])
    const e = {
      type: 'arrow', id: uid('a'), x: x0, y: y0, points: rel,
      width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys),
      strokeColor: o.stroke ?? ink, strokeStyle: o.style ?? 'solid', strokeWidth: o.width ?? 2,
      endArrowhead: 'arrow', startArrowhead: null, roundness: null, roughness: 1,
    }
    if (o.start) e.start = { id: o.start }
    if (o.end) e.end = { id: o.end }
    els.push(e)
  }

  // ── Card measurement and drawing ──
  function measureCard(c, w = CARD_W) {
    const t = types[c.type]
    const title = wrap(c.title, Math.floor((w - 2 * PAD) / 10))
    const body = wrap(c.body, Math.floor((w - 2 * PAD) / 7.6))
    const extra = c.problem ? wrap('Problem: ' + c.problem, Math.floor((w - 2 * PAD) / 7)) : c.check ? wrap('Provjera: ' + c.check, Math.floor((w - 2 * PAD) / 7)) : ''
    const src = c.source ? wrap('Izvor: ' + c.source, Math.floor((w - 2 * PAD) / 6.6)) : ''
    let h = PAD + 22 + nlines(title) * 24 + 8 + nlines(body) * 19
    if (extra) h += 10 + nlines(extra) * 17
    if (src) h += 10 + nlines(src) * 16
    h += PAD
    return { t, title, body, extra, src, h, w }
  }
  function drawCard(c, x, y, m, rowH) {
    const g = `g-${c.id}`
    const { t } = m
    rect(x, y, m.w, rowH ?? m.h, { id: c.id, bg: t.bg, stroke: t.stroke, style: t.style ?? 'solid', width: t.width ?? 2, group: g })
    let cy = y + PAD
    text(x + PAD, cy, `${c.id} · ${t.label}`, { size: 12, color: t.stroke, group: g })
    cy += 22
    text(x + PAD, cy, m.title, { size: 18, group: g })
    cy += nlines(m.title) * 24 + 8
    text(x + PAD, cy, m.body, { size: 14, group: g })
    cy += nlines(m.body) * 19
    if (m.extra) {
      cy += 10
      text(x + PAD, cy, m.extra, { size: 13, color: c.problem ? '#c92a2a' : t.stroke, group: g })
      cy += nlines(m.extra) * 17
    }
    if (m.src) text(x + PAD, cy + 10, m.src, { size: 12, color: '#868e96', group: g })
  }

  function measureStep(s) {
    const title = wrap(s.title, 20)
    const body = wrap(s.body, 28)
    const meta = wrap(`${s.seconds} s · ${s.why}`, 30)
    const a11y = wrap('Pristupačnost: ' + s.a11y, 30)
    const h = PAD + nlines(title) * 23 + 6 + nlines(body) * 18 + 10 + nlines(meta) * 16 + 8 + nlines(a11y) * 16 + PAD
    return { title, body, meta, a11y, h }
  }
  function drawStep(s, x, y, m, h) {
    const g = `g-${s.id}`
    rect(x, y, STEP_W, h, { id: s.id, bg: '#ffffff', stroke: ink, width: 2, group: g })
    let cy = y + PAD
    text(x + PAD, cy, `${s.id} · ${m.title}`, { size: 17, group: g })
    cy += nlines(m.title) * 23 + 6
    text(x + PAD, cy, m.body, { size: 14, group: g })
    cy += nlines(m.body) * 18 + 10
    text(x + PAD, cy, m.meta, { size: 13, color: '#1971c2', group: g })
    cy += nlines(m.meta) * 16 + 8
    text(x + PAD, cy, m.a11y, { size: 12, color: '#2f9e44', group: g })
  }

  // Returns the height used.
  function drawFlow(flow, y) {
    text(CX, y, flow.title, { size: 20, color: muted })
    const fy = y + 36
    const ms = flow.steps.map(measureStep)
    const h = Math.max(...ms.map((m) => m.h))
    flow.steps.forEach((s, i) => {
      const x = CX + i * (STEP_W + STEP_GAP)
      drawStep(s, x, fy, ms[i], h)
      if (i > 0) arrow([[x - STEP_GAP + 4, fy + h / 2], [x - 4, fy + h / 2]], { start: flow.steps[i - 1].id, end: s.id })
    })
    let used = 36 + h
    if (flow.loop) {
      const lastX = CX + (flow.steps.length - 1) * (STEP_W + STEP_GAP) + STEP_W / 2
      const by = fy + h + 40
      arrow([[lastX, fy + h + 4], [lastX, by], [CX + STEP_W / 2, by], [CX + STEP_W / 2, fy + h + 4]], { stroke: '#1971c2', style: 'dashed' })
      text(CX + 2 * (STEP_W + STEP_GAP), by + 8, 'sutra opet: preporuka uči iz novih provjera', { size: 13, color: '#1971c2' })
      used = 36 + h + 70
    }
    if (flow.branch) {
      const i = flow.steps.findIndex((s) => s.id === flow.branch.from)
      const m = measureStep(flow.branch)
      const bx = CX + i * (STEP_W + STEP_GAP) + STEP_W + STEP_GAP / 2
      const by = fy + h + (flow.loop ? 90 : 50)
      drawStep(flow.branch, bx, by, m, m.h)
      const sx = CX + i * (STEP_W + STEP_GAP) + STEP_W * 0.75
      arrow([[sx, fy + h + 4], [sx, by + m.h / 2], [bx - 4, by + m.h / 2]], { start: flow.branch.from, end: flow.branch.id })
      used = by - y + m.h
    }
    return used + 40
  }

  function drawGrid(cards, y, x0 = CX, cols = COLS) {
    let cy = y
    for (let i = 0; i < cards.length; i += cols) {
      const row = cards.slice(i, i + cols)
      const ms = row.map((c) => measureCard(c))
      const rowH = Math.max(...ms.map((m) => m.h))
      row.forEach((c, j) => drawCard(c, x0 + j * (CARD_W + GAP), cy, ms[j], rowH))
      cy += rowH + GAP
    }
    return cy - y
  }

  function drawBudget(y) {
    const b = computeBudget()
    const w = 2 * CARD_W + GAP
    const body = b.rows.map((r) => `${r.when} · ${r.label}\n      ${r.perDay} s × ${r.dayCount} = ${r.total} s`).join('\n')
    const totalMin = b.totalMinutes.toFixed(1).replace('.', ',')
    const foot = `Ukupno za 14 dana: ${b.totalSeconds} s ≈ ${totalMin} min (granica ${b.limits.studyMinutes} min)\nJedna provjera energije: ${b.checkInSeconds} s (granica ${b.limits.checkInSeconds} s, FZ2)`
    const h = PAD + 30 + nlines(body) * 20 + 16 + nlines(foot) * 22 + PAD
    const g = 'g-budget'
    rect(CX, y, w, h, { id: 'BUDGET', bg: '#ffffff', stroke: '#1971c2', width: 2, group: g })
    text(CX + PAD, y + PAD, 'Vremenski budžet sudionika (zbraja src/budget.js iz koraka)', { size: 17, color: '#1971c2', group: g })
    text(CX + PAD, y + PAD + 30, body, { size: 14, group: g })
    text(CX + PAD, y + PAD + 30 + nlines(body) * 20 + 16, foot, { size: 16, group: g })
    return { w, h }
  }

  // ── Title, legend, process ──
  text(CX, -560, 'ionie · plan prije ekrana', { size: 42 })
  text(CX, -500, 'Faza 0. Nijedan ekran još nije nacrtan. Izvor ploče: design/wireframe/src/plan.js · validator: npm run check', { size: 17, color: muted })
  Object.entries(types).forEach(([k, t], i) => {
    rect(CX + i * 250, -450, 230, 40, { label: t.label, bg: t.bg, stroke: t.stroke, style: t.style ?? 'solid', width: t.width ?? 2, size: 14 })
  })
  const legendNote = {
    dokaz: 'piše u datoteci iz repozitorija', odluka: 'već odlučeno ili već u kodu', prijedlog: 'preporuka, čeka tvoju odluku',
    pretpostavka: 'nema dokaza, piše kako provjeriti', ne: 'odbačeno, s razlogom', otvoreno: 'odluka prije prvog ekrana',
  }
  Object.keys(types).forEach((k, i) => text(CX + i * 250, -402, wrap(legendNote[k], 30), { size: 13, color: muted }))

  text(CX, -330, process.title, { size: 20, color: muted })
  process.steps.forEach((s, i) => {
    const x = CX + i * 420
    const cur = i === process.current
    rect(x, -295, 370, 60, { label: `${i + 1}. ${s}`, size: 15, bg: cur ? '#fff9db' : '#ffffff', stroke: cur ? '#e67700' : '#adb5bd', width: cur ? 3 : 1, style: cur ? 'solid' : 'dashed' })
    if (i < process.steps.length - 1) arrow([[x + 374, -265], [x + 416, -265]], { stroke: '#adb5bd' })
  })
  text(CX + process.current * 420, -228, '↑ ovdje smo', { size: 14, color: '#e67700' })

  // ── Lanes ──
  let y = -120
  const laneW = CX + COLS * (CARD_W + GAP) + 200
  for (const lane of lanes) {
    const startEls = els.length
    let cy = y + 50
    const parts = []
    if (lane.flow && lane.flowFirst) parts.push('flow')
    if (lane.budget) parts.push('budget')
    parts.push('cards')
    if (lane.flow && !lane.flowFirst) parts.push('flow')
    for (const p of parts) {
      if (p === 'flow') cy += drawFlow(lane.flow, cy)
      if (p === 'budget') {
        const { w, h } = drawBudget(cy)
        const used = drawGrid(lane.cards, cy, CX + w + GAP, COLS - 2)
        cy += Math.max(h + GAP, used)
      }
      if (p === 'cards' && !lane.budget) cy += drawGrid(lane.cards, cy)
    }
    const h = cy - y + 20
    const bg = { id: `LANE_${lane.id}`, type: 'rectangle', x: 0, y, width: laneW, height: h, strokeColor: '#dee2e6', backgroundColor: lane.id === 'D' ? '#fff4e6' : '#f8f9fa', fillStyle: 'solid', strokeStyle: 'solid', strokeWidth: 1, roughness: 1, roundness: null, locked: true }
    els.splice(startEls, 0, bg)
    const title = wrap(lane.title, 16)
    text(28, y + 50, title, { size: 30 })
    text(28, y + 50 + nlines(title) * 40 + 8, wrap(lane.question, 24), { size: 17, color: muted })
    y += h + LANE_GAP
  }
  return els
}
