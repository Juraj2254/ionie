/**
 * Accessibility as a tested property of the design system.
 *
 * The palette was solved to meet WCAG rather than checked afterwards, and this
 * test keeps it that way: change a token to something that fails and the suite
 * goes red. Without it, "the palette is accessible" is a claim about a moment
 * in August rather than a property of the codebase.
 *
 * Parses tokens.css directly, so it tests the file that actually ships — not a
 * duplicated copy of the values that could drift away from it.
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(fileURLToPath(new URL('./tokens.css', import.meta.url)), 'utf8')

/** Pull one declaration block by selector, resolving `var()` indirection. */
function tokensIn(selector: string): Record<string, string> {
  const start = css.indexOf(selector)
  if (start === -1) throw new Error(`selector not found: ${selector}`)
  const open = css.indexOf('{', start)
  const close = css.indexOf('\n}', open)
  const block = css.slice(open, close)

  const out: Record<string, string> = {}
  for (const [, name, value] of block.matchAll(/(--z-[\w-]+)\s*:\s*([^;]+);/g)) {
    out[name] = value.trim()
  }
  // Resolve one level of var() — enough for --z-phase-peak: var(--z-primary).
  for (const [k, v] of Object.entries(out)) {
    const ref = v.match(/^var\((--z-[\w-]+)\)$/)
    if (ref) out[k] = out[ref[1]] ?? v
  }
  return out
}

const light = tokensIn(':root {')
const dark = tokensIn(':root[data-theme="dark"]')

const luminance = (hex: string): number => {
  const m = /^#([0-9a-f]{6})$/i.exec(hex)
  if (!m) throw new Error(`not a 6-digit hex colour: ${hex}`)
  const n = parseInt(m[1], 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const MODES: Array<[string, Record<string, string>]> = [
  ['light', light],
  ['dark', dark],
]

const PHASES = ['--z-phase-peak', '--z-phase-trough', '--z-phase-rebound', '--z-phase-night']

describe.each(MODES)('%s mode', (_mode, t) => {
  /** WCAG 1.4.3 — body text needs 4.5:1. */
  it.each([
    ['--z-contrast', '--z-base'],
    ['--z-contrast', '--z-surface'],
    ['--z-muted', '--z-base'],
    ['--z-muted', '--z-surface'],
    ['--z-primary', '--z-base'],
    ['--z-primary', '--z-surface'],
  ])('%s on %s clears 4.5:1', (fg, bg) => {
    expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(4.5)
  })

  it('label text on a primary fill clears 4.5:1', () => {
    expect(contrast(t['--z-on-primary'], t['--z-primary'])).toBeGreaterThanOrEqual(4.5)
  })

  it('every phase accent clears 4.5:1 on both backgrounds', () => {
    for (const p of PHASES) {
      expect(contrast(t[p], t['--z-base']), `${p} on base`).toBeGreaterThanOrEqual(4.5)
      expect(contrast(t[p], t['--z-surface']), `${p} on surface`).toBeGreaterThanOrEqual(4.5)
    }
  })

  /** WCAG 1.4.11 — a control's sole boundary needs 3:1. */
  it('border-strong clears 3:1 on base', () => {
    expect(contrast(t['--z-border-strong'], t['--z-base'])).toBeGreaterThanOrEqual(3)
  })

  it('the focus ring clears 3:1 on base', () => {
    expect(contrast(t['--z-focus'], t['--z-base'])).toBeGreaterThanOrEqual(3)
  })

  /**
   * The constraint that keeps "trough" from reading as a warning. If phases
   * drift apart in luminance, one starts to look more urgent than the others
   * and the palette begins encoding severity — which the project forbids.
   */
  it('all four phases carry equal perceptual weight', () => {
    const ls = PHASES.map((p) => luminance(t[p]))
    const spread = Math.max(...ls) / Math.min(...ls)
    expect(spread, `luminance spread across phases: ${ls.map((l) => l.toFixed(4)).join(', ')}`)
      .toBeLessThan(1.15)
  })

  it('peak is the brand colour, not a near-duplicate of it', () => {
    expect(t['--z-phase-peak']).toBe(t['--z-primary'])
  })

  it('the three non-peak accents are distinguishable from each other', () => {
    const others = PHASES.filter((p) => p !== '--z-phase-peak').map((p) => t[p])
    expect(new Set(others).size).toBe(others.length)
  })
})

describe('token hygiene', () => {
  it('defines the same token names in both modes', () => {
    for (const name of Object.keys(dark)) {
      expect(light, `light mode is missing ${name}`).toHaveProperty(name)
    }
  })

  it('states no colour in a unit the audit cannot verify', () => {
    for (const [name, value] of Object.entries(light)) {
      if (!name.includes('color') && !/^#/.test(value)) continue
      expect(value, `${name} should be 6-digit hex`).toMatch(/^#[0-9a-f]{6}$/i)
    }
  })
})
