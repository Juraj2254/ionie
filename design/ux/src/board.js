import { globalRules, lanes, links, screens, statuses } from './spec.js'

const FW = 250
const X0 = 280
const COLW = 390
const TOP = 70
const TITLE = 44
const CAPTION = 125
const LINE = 19
const GAP = 8
const PAD = 12
const CH = 18

const ink = '#1e1e1e'
const colors = {
  next: { stroke: ink, style: 'solid', width: 2 },
  back: { stroke: '#868e96', style: 'dashed', width: 2 },
  system: { stroke: '#1971c2', style: 'dotted', width: 2 },
  edge: { stroke: '#e8590c', style: 'dashed', width: 2 },
  pitch: { stroke: '#e03131', style: 'solid', width: 3 },
}

const lines = (t) => t.split('\n').length

function itemHeight(it) {
  switch (it.kind) {
    case 'text': return lines(it.text) * (it.big ? 26 : LINE)
    case 'btn':
    case 'primary': return 36
    case 'field': return 32
    case 'load': return it.tall ? 84 : 30
    case 'toggle': return Math.max(22, lines(it.text) * LINE)
    case 'row':
    case 'quote':
    case 'banner': return lines(it.text) * LINE + 14
    default: return 0
  }
}

function wrap(text, max) {
  const out = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const word of para.split(' ')) {
      if ((line + ' ' + word).trim().length > max) {
        out.push(line.trim())
        line = word
      } else line += ' ' + word
    }
    out.push(line.trim())
  }
  return out.join('\n')
}

export function backTarget(id) {
  const s = screens.find((x) => x.id === id)
  if (!s?.back) return null
  const incoming = links.find((l) => l.to === id && l.kind !== 'back' && !l.from.startsWith(id))
  return incoming ? incoming.from.split('.')[0] : null
}

function layoutScreens() {
  const frames = {}
  for (const s of screens) {
    let y = TITLE
    const items = {}
    for (const it of s.items) {
      if (it.kind === 'tabs') continue
      if (it.kind === 'text') it.text = wrap(it.text, it.big ? 20 : 28)
      if (it.kind === 'toggle') it.text = wrap(it.text, 22)
      if (['row', 'quote', 'banner'].includes(it.kind)) it.text = wrap(it.text, 28)
      const h = itemHeight(it)
      if (it.key) items[it.key] = { y, h }
      it._y = y
      it._h = h
      y += h + GAP
    }
    const h = Math.max(380, y + (s.tabs ? 56 : 20))
    frames[s.id] = { s, h, items }
  }
  return frames
}

export function buildSkeleton() {
  const frames = layoutScreens()
  const laneIndex = Object.fromEntries(lanes.map((l, i) => [l.id, i]))
  const byId = Object.fromEntries(screens.map((s) => [s.id, s]))

  const topCount = Object.fromEntries(lanes.map((l) => [l.id, 0]))
  const bottomCount = Object.fromEntries(lanes.map((l) => [l.id, 0]))
  const routed = links.map((l) => {
    const [src, key] = l.from.split('.')
    const a = byId[src]
    const b = byId[l.to]
    const r = { l, a, b, key }
    const dl = laneIndex[b.lane] - laneIndex[a.lane]
    if (src === l.to) r.route = 'loop'
    else if (dl === 0 && b.col === a.col + 1) r.route = 'adjacent'
    else if (Math.abs(dl) === 1 && b.col === a.col) r.route = 'vertical'
    else r.route = 'pill'
    return r
  })

  const laneGeo = {}
  let y = 0
  for (const lane of lanes) {
    const maxH = Math.max(...screens.filter((s) => s.lane === lane.id).map((s) => frames[s.id].h))
    const topH = TOP + topCount[lane.id] * CH + 44
    const frameY = y + topH
    const bottomStart = frameY + maxH + CAPTION
    const height = topH + maxH + CAPTION + bottomCount[lane.id] * CH + 50
    laneGeo[lane.id] = { y, topStart: y + 30, frameY, bottomStart, height }
    y += height
  }

  const pos = (s) => ({ x: X0 + s.col * COLW, y: laneGeo[s.lane].frameY, h: frames[s.id].h })

  const els = []
  let n = 0
  const id = (p) => `${p}-${n++}`
  const text = (x, y, t, o = {}) =>
    els.push({ type: 'text', id: id('t'), x, y, text: t, fontSize: o.size ?? 15, strokeColor: o.color ?? ink, fontFamily: 5, ...o.extra })
  const rect = (x, y, w, h, o = {}) => {
    const e = {
      type: o.type ?? 'rectangle', id: o.id ?? id('r'), x, y, width: w, height: h,
      strokeColor: o.stroke ?? ink, backgroundColor: o.bg ?? 'transparent',
      fillStyle: o.fill ?? 'solid', strokeStyle: o.style ?? 'solid', strokeWidth: o.width ?? 1,
      roughness: 1, roundness: o.round === false ? null : { type: 3 },
    }
    if (o.label) e.label = { text: o.label, fontSize: o.size ?? 14, fontFamily: 5, strokeColor: o.labelColor ?? ink, textAlign: o.align ?? 'center', verticalAlign: 'middle' }
    els.push(e)
    return e
  }

  // Title and legend
  text(X0, -470, 'ionie · screens and user flow (17-day pilot)', { size: 36 })
  text(X0, -420, 'Source: design/ux/src/spec.js. Red = core participant journey (1..12), orange = edge cases & failures.', { size: 16, color: '#495057' })
  const legend = [
    ['next', 'button / tap forward'], ['back', 'back / recovery'], ['system', 'automatic: time, push, e-mail'],
    ['edge', 'edge case / failure'], ['pitch', 'core user flow (1..12)'],
  ]
  legend.forEach(([k, label], i) => {
    const c = colors[k]
    const lx = X0 + i * 320
    els.push({ type: 'arrow', id: id('lg'), x: lx, y: -370, points: [[0, 0], [70, 0]], width: 70, height: 0, strokeColor: c.stroke, strokeStyle: c.style, strokeWidth: c.width, endArrowhead: 'arrow', startArrowhead: null, roundness: null, roughness: 1 })
    text(lx + 82, -380, label, { size: 16 })
  })
  text(X0, -335, globalRules.map((r) => '• ' + r).join('\n'), { size: 15, color: '#343a40' })

  // Lanes
  for (const lane of lanes) {
    const g = laneGeo[lane.id]
    rect(0, g.y + 10, X0 + 8.5 * COLW, g.height - 20, { stroke: '#dee2e6', bg: lane.id === 'E' ? '#fff4e6' : lane.id === 'C' ? '#e7f5ff' : '#f8f9fa', round: false, width: 1 })
    text(24, g.frameY, wrap(lane.title, 16), { size: 24 })
    text(24, g.frameY + 76, wrap(lane.who, 22), { size: 15, color: '#495057' })
  }

  // Screens
  for (const s of screens) {
    const { x, y: fy, h } = pos(s)
    const isCore = s.status === 'core'
    rect(x, fy, FW, h, {
      id: `S_${s.id}`, bg: '#ffffff', width: isCore ? 3 : 2,
      stroke: s.edge ? '#e8590c' : isCore ? '#e03131' : ink, style: 'solid',
    })
    text(x, fy - 34, `${s.id} · ${s.title}`, { size: 18 })
    rect(x + FW - 64, fy + 7, 56, 22, {
      label: statuses[s.status] === 'Core flow' ? 'CORE' : s.edge ? 'EDGE' : 'v1', size: 12,
      bg: s.edge ? '#ffe8cc' : isCore ? '#ffe3e3' : '#e7f5ff', stroke: s.edge ? '#e8590c' : isCore ? '#e03131' : '#1971c2',
    })
    if (s.story) rect(x - 22, fy - 16, 44, 32, { bg: '#e03131', stroke: '#e03131', label: String(s.story), labelColor: '#ffffff', size: 15 })

    const back = backTarget(s.id)
    const header = `${back ? '←  ' : ''}${s.title}`
    text(x + PAD, fy + 12, header, { size: 15, color: '#495057' })
    els.push({ type: 'line', id: id('hl'), x: x + 1, y: fy + 36, points: [[0, 0], [FW - 2, 0]], width: FW - 2, height: 0, strokeColor: '#ced4da', strokeWidth: 1, roughness: 1 })

    const iw = FW - 2 * PAD
    for (const it of s.items) {
      const iy = fy + (it._y ?? 0)
      const ix = x + PAD
      switch (it.kind) {
        case 'text': text(ix, iy, it.text, { size: it.big ? 21 : 15 }); break
        case 'primary': rect(ix, iy, iw, it._h, { label: it.text, bg: '#d0ebff', stroke: ink, width: 2 }); break
        case 'btn': rect(ix, iy, iw, it._h, { label: it.text, width: 1 }); break
        case 'field': rect(ix, iy, iw, it._h, { label: it.text, align: 'left', stroke: '#868e96', size: 14 }); break
        case 'load': rect(ix, iy, iw, it._h, { label: '··· ' + it.text, fill: 'hachure', bg: '#e9ecef', stroke: '#adb5bd', size: 13 }); break
        case 'toggle': {
          rect(ix, iy + 2, 34, 18, { bg: it.on ? '#d0ebff' : 'transparent', stroke: '#495057' })
          rect(it.on ? ix + 18 : ix + 3, iy + 5, 12, 12, { type: 'ellipse', bg: '#495057', stroke: '#495057' })
          text(ix + 44, iy + 1, it.text, { size: 14 })
          break
        }
        case 'row': rect(ix, iy, iw, it._h, { label: it.text, align: 'left', stroke: '#ced4da', size: 13 }); break
        case 'quote': rect(ix, iy, iw, it._h, { label: it.text, align: 'left', bg: '#fff9db', stroke: '#e9c46a', style: 'dashed', size: 13 }); break
        case 'banner': rect(ix, iy, iw, it._h, { label: it.text, align: 'left', bg: '#f1f3f5', stroke: '#495057', size: 13 }); break
      }
    }
    if (s.tabs) {
      const tabs = ['Today', 'Profile']
      const tw = (FW - 2 * PAD) / tabs.length
      tabs.forEach((t, i) => rect(x + PAD + i * tw, fy + h - 44, tw - 4, 32, { label: t, size: 13, bg: t === s.tabs ? '#d0ebff' : 'transparent', stroke: '#adb5bd' }))
    }
    const capParts = [s.note]
    if (back) capParts.push(`← back: ${back}`)
    const from = [...new Set(links.filter((l) => l.to === s.id && !l.from.startsWith(s.id + '.') && l.from !== s.id).map((l) => l.from.split('.')[0]))]
    if (from.length) capParts.push(`From: ${from.join(', ')}`)
    text(x, fy + h + 10, wrap(capParts.join('\n'), 30), { size: 13, color: '#495057' })
  }

  // Links: full arrows between neighbours, target pill for distant jumps
  const outIdx = {}
  const pillBottom = {}
  for (const r of routed) {
    const { l, a, b, key } = r
    const pa = pos(a)
    const pb = pos(b)
    const c = l.pitch ? colors.pitch : colors[l.kind]
    const item = key ? frames[a.id].items[key] : null
    if (key && !item) throw new Error(`Unknown item ${l.from}`)
    const o = (outIdx[a.id] = (outIdx[a.id] ?? 0) + 1) - 1
    const sx = pa.x + FW
    const sy = item ? pa.y + item.y + item.h / 2 : pa.y + pa.h - 40 - (o % 6) * 30
    let pts
    let labelAt = null
    if (r.route === 'loop') {
      pts = [[sx, sy], [sx + 46, sy], [sx + 46, sy + 30], [sx + 4, sy + 30]]
      labelAt = [sx + 52, sy + 4]
    } else if (r.route === 'adjacent') {
      const ty = Math.min(Math.max(sy, pb.y + 20), pb.y + pb.h - 20)
      const mx = sx + 45 + (o % 4) * 14
      pts = ty === sy ? [[sx, sy], [pb.x, sy]] : [[sx, sy], [mx, sy], [mx, ty], [pb.x, ty]]
      labelAt = [sx + 8, sy - 20]
      pillBottom[a.id] = Math.max(pillBottom[a.id] ?? -Infinity, sy + 18)
    } else if (r.route === 'vertical') {
      const down = pb.y > pa.y
      const vx = pa.x + 60 + (o % 4) * 40
      pts = down ? [[vx, pa.y + pa.h], [vx, pb.y]] : [[vx, pa.y], [vx, pb.y + pb.h]]
      labelAt = [vx + 8, down ? pa.y + pa.h + CAPTION - 10 : pa.y - 70]
    } else {
      const pill = wrap(`→ ${b.id} · ${l.label}`, 15)
      const ph = lines(pill) * 15 + 10
      const py = Math.max(sy - ph / 2, pillBottom[a.id] ?? -Infinity)
      pillBottom[a.id] = py + ph + 4
      pts = [[sx, sy], [sx + 14, sy], [sx + 14, py + ph / 2], [sx + 22, py + ph / 2]]
      rect(sx + 22, py, 122, ph, {
        label: pill, size: 12, align: 'left',
        stroke: c.stroke, style: c.style === 'dotted' ? 'dotted' : c.style, bg: '#ffffff', width: l.pitch ? 2 : 1,
      })
    }
    const [x0, y0] = pts[0]
    const rel = pts.map(([px, py]) => [px - x0, py - y0])
    const xs = rel.map((p) => p[0])
    const ys = rel.map((p) => p[1])
    els.push({
      type: 'arrow', id: id('a'), x: x0, y: y0, points: rel,
      width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys),
      strokeColor: c.stroke, strokeStyle: c.style, strokeWidth: c.width,
      endArrowhead: 'arrow', startArrowhead: null, roundness: null, roughness: 1,
    })
    if (labelAt) text(labelAt[0], labelAt[1], l.label, { size: 13, color: c.stroke })
  }

  // Core flow strip at the top
  const story = screens.filter((s) => s.story).sort((p, q) => p.story - q.story)
  story.forEach((s, i) => {
    const bx = X0 + i * 195
    rect(bx, -120, 168, 56, { label: `${s.story}. ${s.id}\n${s.title}`, size: 14, stroke: '#e03131', width: 2, bg: '#fff5f5' })
    if (i < story.length - 1) els.push({ type: 'arrow', id: id('ps'), x: bx + 170, y: -92, points: [[0, 0], [23, 0]], width: 23, height: 0, strokeColor: '#e03131', strokeWidth: 2, endArrowhead: 'arrow', startArrowhead: null, roundness: null, roughness: 1 })
  })
  text(X0, -150, 'Core user flow, in order:', { size: 18, color: '#e03131' })

  return els
}
