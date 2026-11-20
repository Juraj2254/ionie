// The ionie bee (Juraj, 20 Nov 2026): the Duolingo-style bee from the branding phase
// (archive/bee-sketch in Git history, d423bc3). One capsule body (head and torso in one),
// two carbon stripes, two pale-xenon wings, two antennae, pill eyes. Flat colour, no outline.
// The body colour follows the energy glow scale; mood: sleepy | calm | happy | talk | wink.
// Returns SVG markup centred on (0,0), about 160 x 170 units; wrap it with beeSvg().

const CARBON = '#3b2817'
const WING_A = '#dcebff'
const WING_B = '#c4dcfb'
let uid = 0

export function bee({ color = '#ffb81c', mood = 'calm', wings = 'up' } = {}) {
  const id = `bc${uid++}`
  const wingRot = wings === 'down' ? [25, 45] : [-25, 10]
  const eyes = [26, 48].map((x) => `<rect x="${x}" y="-24" width="17" height="26" rx="8.5" fill="#fff"/>`).join('')
  const look = mood === 'wink' ? [31] : [31, 53]
  const pupils = look.map((x) => `<rect x="${x}" y="-21" width="9" height="13" rx="4.5" fill="${CARBON}"/><circle cx="${x + 6}" cy="-17" r="2" fill="#fff"/>`).join('')
  let lids = ''
  let mouth
  if (mood === 'sleepy') {
    lids = `<rect x="22" y="-30" width="48" height="19" fill="${color}"/>`
    mouth = `<path d="M40 16 L52 16" stroke="${CARBON}" stroke-width="4" stroke-linecap="round"/>`
  } else if (mood === 'happy') {
    lids = `<rect x="22" y="-3" width="48" height="12" rx="6" fill="${color}"/>`
    mouth = `<path d="M34 10 Q46 26 58 10 Z" fill="#B03A3A"/><path d="M36 10 L56 10" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`
  } else if (mood === 'talk') {
    mouth = `<ellipse cx="46" cy="15" rx="8" ry="7" fill="#B03A3A"/>`
  } else if (mood === 'wink') {
    lids = `<path d="M48 -10 Q56 -18 64 -10" fill="none" stroke="${CARBON}" stroke-width="4" stroke-linecap="round"/><rect x="46" y="-26" width="20" height="13" fill="${color}"/>`
    mouth = `<path d="M36 12 Q46 22 56 12" fill="none" stroke="${CARBON}" stroke-width="4" stroke-linecap="round"/>`
  } else {
    mouth = `<path d="M38 13 Q46 20 54 13" fill="none" stroke="${CARBON}" stroke-width="4" stroke-linecap="round"/>`
  }
  return `
    <defs><clipPath id="${id}"><rect x="-70" y="-42" width="140" height="84" rx="42"/></clipPath></defs>
    <rect x="-40" y="-92" width="34" height="58" rx="17" fill="${WING_B}" transform="rotate(${wingRot[0]} -23 -38)"/>
    <rect x="-14" y="-96" width="34" height="62" rx="17" fill="${WING_A}" transform="rotate(${wingRot[1]} 3 -38)"/>
    <rect x="-70" y="-42" width="140" height="84" rx="42" fill="${color}"/>
    <g clip-path="url(#${id})"><rect x="-46" y="-50" width="17" height="100" rx="8" fill="${CARBON}"/><rect x="-18" y="-50" width="17" height="100" rx="8" fill="${CARBON}"/></g>
    <path d="M40 -38 L48 -64" stroke="${CARBON}" stroke-width="6" stroke-linecap="round"/><circle cx="48" cy="-66" r="7" fill="${CARBON}"/>
    <path d="M56 -34 L70 -56" stroke="${CARBON}" stroke-width="6" stroke-linecap="round"/><circle cx="71" cy="-58" r="7" fill="${CARBON}"/>
    ${eyes}${pupils}${lids}${mouth}`
}

/** A standalone <svg> with the bee, optional glow halo (0..1) and soft floor shadow. */
export function beeSvg(width, { glow = 0.6, shadow = true, flip = false, rotate = 0, ...opts } = {}) {
  const hid = `bh${uid++}`
  const halo = glow > 0
    ? `<defs><radialGradient id="${hid}"><stop offset="0" stop-color="#fff3c4" stop-opacity="${0.5 + glow * 0.5}"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs><circle cx="0" cy="-10" r="${80 + glow * 50}" fill="url(#${hid})"/>`
    : ''
  return `<svg width="${width}" height="${width}" viewBox="-130 -140 260 260" style="display:block;overflow:visible">
    ${halo}${shadow ? '<ellipse cx="0" cy="92" rx="52" ry="9" fill="#3b2817" opacity=".10"/>' : ''}
    <g transform="rotate(${rotate}) scale(${flip ? -1 : 1} 1)">${bee(opts)}</g></svg>`
}
