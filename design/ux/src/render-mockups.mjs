// Renders every phone-shaped screen from src/spec.js as a self-contained HTML mockup
// (402 x 874 CSS px = 1206 x 2622 at 3x, iPhone 18 Pro portrait) into ../mockups/src/.
// System chrome follows Apple iOS 26/27 (Liquid Glass): crisp SF-style status bar,
// floating Liquid Glass capsule tab bar with vector icons, floating circular Liquid Glass
// back button, and a Liquid Glass Lock Screen on B1. Dynamic Island is supplied by the
// iPhone 18 Pro bezel (frames-cli), so no duplicate pill is drawn in HTML.
// Direction (Juraj, 20 Nov 2026): use the whole screen, the Duolingo-style ionie bee
// (src/bee.mjs) talks in a "sky" band and peeks from screen edges, the main action sits
// at the bottom within thumb reach, one brand accent per section (xenon onboarding,
// sodium energy, barium task/slot, potassium profile/summary, strontium errors only),
// and loading is a branded skeleton of the next screen, never a spinner (K1-K3).
// Spacing, sizes and copy length follow the measured Duolingo patterns (22 Nov 2026,
// docs/product/duolingo-pattern-study.md): 16 px side padding, 50 px buttons with radius 16
// and a 4 px lip, 62 px option rows with radius 12, a single 16 px progress pill, 25 px
// question titles, a compact 110 px bee + bubble header on question screens, bubbles <= 7 words.
// Research items stay Croatian-verbatim placeholders, visually secondary.
import { mkdirSync, writeFileSync } from 'node:fs'
import { screens } from './spec.js'
import { beeSvg } from './bee.mjs'

const OUT = new URL('../mockups/src/', import.meta.url)
const GALLERY = new URL('../mockups/index.html', import.meta.url)
const PHONE_SCREENS = new Set(
  screens.filter((s) => !['E8', 'F1', 'F2', 'F3', 'F4'].includes(s.id)).map((s) => s.id),
)
const GLOW = ['#fff4d6', '#ffe9a8', '#ffdc75', '#ffcd47', '#ffc229', '#ffb81c', '#ffb81c']
/** [face, lip, tint, sky] per section. Text on face is white except on sodium. */
const XENON = ['#1670d4', '#0f57ad', '#dcebff', '#cfe3ff']
const SODIUM = ['#ffb81c', '#d98c00', '#ffedc2', '#ffe2a0']
const BARIUM = ['#2fa84a', '#1f7f36', '#ddf5e2', '#c8efd1']
const POTASSIUM = ['#8550f2', '#6633d1', '#ede4ff', '#e0d2ff']
const STRONTIUM = ['#d93a31', '#a82820', '#ffe1de', '#ffd3ce']

const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

/** Crisp iOS 26/27 status bar right cluster: 4-bar cellular, Wi-Fi arcs, rounded battery. */
function statusIcons(color = '#1c140c') {
  return `<span class="sicons" aria-hidden="true">
    <svg width="18" height="12" viewBox="0 0 18 12" fill="${color}">
      <rect x="0.5" y="7.5" width="3" height="4.5" rx="1"/>
      <rect x="5" y="5.5" width="3" height="6.5" rx="1"/>
      <rect x="9.5" y="3" width="3" height="9" rx="1"/>
      <rect x="14" y="0.5" width="3" height="11.5" rx="1"/>
    </svg>
    <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round">
      <path d="M1.4 4.2a9.8 9.8 0 0 1 13.2 0"/>
      <path d="M3.9 6.9a6.2 6.2 0 0 1 8.2 0"/>
      <circle cx="8" cy="10.2" r="1.35" fill="${color}" stroke="none"/>
    </svg>
    <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
      <rect x="0.75" y="1" width="22.5" height="11" rx="3.4" stroke="${color}" stroke-opacity="0.45" stroke-width="1.3"/>
      <rect x="2.6" y="2.8" width="17.2" height="7.4" rx="1.8" fill="${color}"/>
      <path d="M24.6 4.4v4.2a1.7 1.7 0 0 0 0-4.2z" fill="${color}" fill-opacity="0.5"/>
    </svg>
  </span>`
}

const TAB_ICONS = {
  Today: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.2M12 19v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.8 12H5M19 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`,
  Week: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12,3 17,5.8 17,11.2 12,14 7,11.2 7,5.8"/><polygon points="7,11.2 12,14 12,19.4 7,22 2.5,19.4 2.5,14"/><polygon points="17,11.2 21.5,14 21.5,19.4 17,22 12,19.4 12,14"/></svg>`,
  Profile: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.2" r="3.8"/><path d="M4.8 20.2a7.4 7.4 0 0 1 14.4 0"/></svg>`,
}

const CSS = `
  body { margin:0; width:402px; height:874px; overflow:hidden; position:relative; background:#fff8e7; font-family:'Nunito',-apple-system,sans-serif; color:#3b2817; display:flex; flex-direction:column; font-variant-numeric:tabular-nums; }
  .status { position:absolute; z-index:5; top:0; left:0; right:0; display:flex; justify-content:space-between; align-items:center; padding:17px 28px 0 32px; font-family:-apple-system,'SF Pro Text','Nunito',sans-serif; font-weight:700; font-size:16px; letter-spacing:-.3px; color:#1c140c; }
  .sicons { display:flex; align-items:center; gap:6px; }
  .sky { position:relative; background:var(--sky); border-radius:0 0 36px 36px; padding:56px 20px 14px; display:flex; align-items:center; gap:6px; overflow:hidden; flex-shrink:0; }
  .sky .deco { position:absolute; border-radius:50%; background:#fff; opacity:.35; }
  .sky .hexdeco { position:absolute; width:46px; height:52px; clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%); background:var(--face); opacity:.14; }
  .bubble { position:relative; z-index:2; background:#fff; border:2px solid #f0e4c8; border-radius:16px; padding:12px 16px; font-weight:700; font-size:17px; line-height:24px; max-width:210px; text-wrap:balance; }
  .bubble:after { content:''; position:absolute; left:-9px; top:50%; margin-top:-8px; border:8px solid transparent; border-right-color:#fff; border-left:0; filter:drop-shadow(-2px 0 0 #f0e4c8); }
  .bubble small { display:block; font-weight:700; font-size:12px; color:#76603f; margin-top:2px; }
  .sky.stack { flex-direction:column; justify-content:center; gap:0; }
  .sky.stack .bubble { max-width:300px; text-align:center; font-size:19px; padding:14px 20px; }
  .sky.stack .bubble:after { left:50%; top:auto; margin-top:0; bottom:-9px; transform:translateX(-50%); border:8px solid transparent; border-top-color:#fff; border-bottom:0; filter:drop-shadow(0 2px 0 #f0e4c8); }
  .sky.compact { border-radius:0; background:transparent; padding:104px 16px 0; gap:12px; min-height:0 !important; }
  .sky.compact .deco, .sky.compact .hexdeco { display:none; }
  .sky.stack .bubble small { font-size:14px; }
  .beeholder { position:relative; z-index:2; flex-shrink:0; }
  .content { flex:1; min-height:0; display:flex; flex-direction:column; padding:16px 16px 0; gap:12px; position:relative; }
  .push { flex:1; }
  .cta { display:flex; flex-direction:column; gap:12px; padding:20px 16px 0; border-top:2px solid #f0e4c8; margin-top:12px; }
  h1 { font-family:'Baloo 2',sans-serif; font-size:25px; font-weight:800; margin:0; line-height:31px; text-wrap:balance; }
  h1.hero { font-size:32px; line-height:40px; }
  h1 em { font-style:normal; color:var(--lip); }
  p { margin:0; font-size:16px; font-weight:600; color:#76603f; line-height:1.4; text-wrap:pretty; }
  .strip { display:flex; gap:10px; align-items:center; position:absolute; z-index:3; top:64px; left:16px; right:16px; }
  .track { flex:1; height:16px; border-radius:8px; background:#f0e4c8; overflow:hidden; }
  .track span { display:block; height:100%; border-radius:8px; background:var(--face); box-shadow:inset 0 4px 0 rgba(255,255,255,.3); }
  .left { font-size:13px; font-weight:800; color:#3b2817; white-space:nowrap; }
  .back { position:absolute; z-index:4; top:50px; left:12px; width:44px; height:44px; border-radius:22px; background:linear-gradient(180deg, rgba(255,255,255,.78) 0%, rgba(255,255,255,.52) 100%); backdrop-filter:blur(18px) saturate(180%); border:1.5px solid rgba(255,255,255,.9); box-shadow:0 6px 18px rgba(59,40,23,.12), inset 0 1px 0 rgba(255,255,255,.95); display:flex; align-items:center; justify-content:center; color:#3b2817; }
  .with-back .strip { left:66px; }
  .primary { box-sizing:border-box; min-height:50px; padding:0 16px; background:var(--face); border-bottom:4px solid var(--lip); border-radius:16px; display:flex; align-items:center; justify-content:center; font-size:15px; font-weight:800; color:#fff; letter-spacing:.8px; text-transform:uppercase; }
  .primary.off { background:#efe6d2; border-bottom-color:#efe6d2; color:#b3a17d; }
  .primary.pressed { transform:translateY(4px); border-bottom-width:0; margin-bottom:4px; }
  .primary.dark { color:#3b2817; }
  .btn { box-sizing:border-box; min-height:50px; background:#fff; border:2px solid #f0e4c8; border-bottom-width:4px; border-radius:16px; display:flex; align-items:center; justify-content:center; font-size:15px; font-weight:800; letter-spacing:.8px; text-transform:uppercase; }
  .ghost { text-align:center; font-weight:800; color:var(--lip); font-size:15px; letter-spacing:.8px; text-transform:uppercase; padding:4px; }
  .field { box-sizing:border-box; min-height:50px; background:#fff; border:2px solid #f0e4c8; border-radius:12px; display:flex; align-items:center; padding:0 18px; font-size:17px; color:#76603f; font-weight:700; gap:10px; }
  .field.focus { border-color:var(--face); box-shadow:0 0 0 4px var(--tint); color:#3b2817; }
  .card { background:#fff; border:2px solid #f0e4c8; border-bottom-width:4px; border-radius:16px; padding:12px 16px; }
  .opt { box-sizing:border-box; min-height:62px; display:flex; align-items:center; gap:16px; background:#fff; border:2px solid #f0e4c8; border-bottom-width:4px; border-radius:12px; padding:0 16px; font-size:17px; line-height:24px; font-weight:800; }
  .opt .em { width:40px; height:40px; border-radius:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0; background:var(--tint); color:var(--lip); font-size:18px; }
  .opt.on { border-color:var(--face); background:var(--tint); color:var(--lip); }
  .optlist { display:flex; flex-direction:column; gap:12px; }
  .research { background:#fff; border:2px dashed #d9c79a; border-radius:18px; padding:12px 14px; font-size:14px; font-weight:700; line-height:1.4; color:#76603f; }
  .research .hr { display:inline-block; background:#f0e4c8; color:#3b2817; font-weight:800; font-size:10px; letter-spacing:.6px; padding:2px 8px; border-radius:8px; margin-bottom:4px; }
  .dots { display:flex; justify-content:space-between; }
  .dot { width:44px; height:44px; border-radius:22px; border:2px solid #f0e4c8; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:17px; background:#fff; }
  .dot.sel { border:3px solid #3b2817; transform:scale(1.16); }
  .ends { display:flex; justify-content:space-between; font-size:12px; font-weight:800; color:#76603f; margin-top:6px; }
  .lbl { font-weight:800; font-size:15px; margin-bottom:10px; display:flex; justify-content:space-between; }
  .lbl span { color:#76603f; font-size:13px; }
  .chips { display:flex; gap:8px; flex-wrap:wrap; }
  .chip { padding:12px 16px; border-radius:12px; border:2px solid #f0e4c8; border-bottom-width:4px; background:#fff; font-weight:800; font-size:17px; }
  .chip.on { background:var(--face); border-color:var(--lip); color:#fff; }
  /* iOS 26/27 Liquid Glass floating capsule tab bar */
  .tabbar { display:flex; justify-content:space-between; align-items:center; gap:4px; margin:10px 20px 2px; padding:5px 6px; border-radius:999px; background:linear-gradient(180deg, rgba(255,255,255,.82) 0%, rgba(255,255,255,.58) 100%); backdrop-filter:blur(22px) saturate(180%); border:1.5px solid rgba(255,255,255,.92); box-shadow:0 10px 26px rgba(59,40,23,.12), inset 0 1.5px 0 rgba(255,255,255,.96), inset 0 -1px 0 rgba(59,40,23,.06); flex-shrink:0; }
  .tab { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; padding:6px 4px; border-radius:999px; font-family:-apple-system,'SF Pro Text','Nunito',sans-serif; font-weight:700; font-size:11px; color:#76603f; }
  .tab.on { color:var(--lip); background:linear-gradient(180deg, color-mix(in srgb, var(--face) 20%, #fff) 0%, color-mix(in srgb, var(--face) 12%, #fff) 100%); box-shadow:inset 0 1px 0 rgba(255,255,255,.92), 0 2px 6px rgba(59,40,23,.08); }
  .home { margin:8px auto 8px; width:136px; height:5px; border-radius:3px; background:#1c140c; opacity:.78; flex-shrink:0; }
  .peek { position:absolute; z-index:4; pointer-events:none; }
  .center { display:flex; flex-direction:column; align-items:center; text-align:center; gap:10px; }
  .sk { background:var(--tint); border-radius:16px; animation:glow 1.1s ease-in-out infinite alternate; }
  .sk.r { border-radius:999px; }
  @keyframes glow { from { background:var(--tint); } to { background:#fffdf6; } }
  @media (prefers-reduced-motion: reduce) { .sk { animation:none; } }
`

function shell(accent, body, { extraCss = '', bodyClass = '' } = {}) {
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Nunito:wght@600;700;800&display=swap" rel="stylesheet">
<style>:root { --face:${accent[0]}; --lip:${accent[1]}; --tint:${accent[2]}; --sky:${accent[3]}; }${CSS}${extraCss}</style></head>
<body class="${bodyClass}">
<div class="status"><span>9:41</span>${statusIcons('#1c140c')}</div>
${body}
<div class="home"></div>
</body></html>`
}

/** The sky band: bee + speech bubble; decorations in the section colour. */
function sky({ line, sub = '', mood = 'talk', glow = 0.6, beeW = 150, color = '#ffb81c', height = 0, top = '', flip = false, compact = false }) {
  // Compact = Duolingo question header: 110 px bee at left, one-line bubble at right, no band.
  if (compact) return `<div class="sky compact"><div class="beeholder">${beeSvg(110, { mood, glow, color, flip })}</div>${line ? `<div class="bubble">${line}</div>` : ''}</div>`
  const deco = `<span class="deco" style="width:120px;height:120px;right:-30px;top:30px"></span>
    <span class="deco" style="width:60px;height:60px;left:150px;top:44px"></span>
    <span class="hexdeco" style="right:24px;bottom:18px"></span><span class="hexdeco" style="right:70px;bottom:44px;transform:scale(.6)"></span>`
  const b = `<div class="beeholder">${beeSvg(beeW, { mood, glow, color, flip })}</div>`
  const bub = line ? `<div class="bubble">${line}${sub ? `<small>${sub}</small>` : ''}</div>` : ''
  const stack = beeW >= 180
  if (stack) return `<div class="sky stack"${height ? ` style="min-height:${height}px"` : ''}>${deco}${top}${bub}${b}</div>`
  return `<div class="sky"${height ? ` style="min-height:${height}px"` : ''}>${deco}${top}${b}${bub}</div>`
}

const backBtn = `<span class="back" aria-label="Back"><svg width="11" height="18" viewBox="0 0 11 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2L2 9l7 7"/></svg></span>`

function strip(done) {
  const left = 10 - done
  return `<div class="strip" role="progressbar" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${done}">
    <span class="track"><span style="width:${done * 10}%"></span></span>
    <span class="left">${left === 0 ? 'done' : left <= 3 ? `${left} left` : `${done} of 10`}</span></div>`
}

/** A bee peeking from an edge: side 'right' | 'left' | 'bottom', partly off-screen. */
function peek(side, pos, { w = 120, mood = 'wink', glow = 0.3, color = '#ffb81c' } = {}) {
  const place = {
    right: `right:-${w * 0.42}px; top:${pos}px; transform:rotate(-24deg)`,
    left: `left:-${w * 0.42}px; top:${pos}px; transform:rotate(24deg)`,
    bottom: `left:${pos}px; bottom:-${w * 0.34}px; transform:rotate(-8deg)`,
  }[side]
  return `<div class="peek" style="${place}">${beeSvg(w, { mood, glow, color, shadow: false, flip: side === 'right' })}</div>`
}

const cta = (...buttons) => `<div class="cta">${buttons.join('')}</div>`
const primary = (t, dark = false) => `<div class="primary${dark ? ' dark' : ''}">${t}</div>`
const btn = (t) => `<div class="btn">${t}</div>`
const ghost = (t) => `<div class="ghost">${t}</div>`
const research = (t) => `<div class="research"><span class="hr">CROATIAN · VERBATIM</span><br>${t}</div>`
const chips = (opts, on = 0) => `<div class="chips">${opts.map((o, i) => `<span class="chip${i === on ? ' on' : ''}">${o}</span>`).join('')}</div>`
const tabbar = (on) => `<div class="tabbar">${['Today', 'Week', 'Profile'].map((t) => `<span class="tab${t === on ? ' on' : ''}">${TAB_ICONS[t]}<span>${t}</span></span>`).join('')}</div>`

function scale(label, sel, ends = ['Drained', 'Fully rested'], n = 7, from = 1) {
  const vals = Array.from({ length: n }, (_, i) => i + from)
  return `<div><div class="lbl">${label}${sel != null ? `<span>${sel} of ${from + n - 1}</span>` : ''}</div>
  <div class="dots">${vals.map((v, i) => `<span class="dot${v === sel ? ' sel' : ''}" style="background:${GLOW[Math.min(6, Math.round((i / (n - 1)) * 6))]}">${v}</span>`).join('')}</div>
  <div class="ends"><span>${ends[0]}</span><span>${ends[1]}</span></div></div>`
}

const A = {
  A1: () => shell(XENON, `
    ${sky({ line: 'Hi, I’m ionie!', mood: 'happy', glow: 0.9, beeW: 190, height: 360 })}
    <div class="content">
      <h1 class="hero">Plan your day by <em>energy</em></h1>
      <p>Two quick check-ins a day. I find your best slot.</p>
      <div class="push"></div>
      <div class="field focus">✉&nbsp; you@email.com</div>
    </div>
    ${cta(primary('Send code'), ghost('Have a code?'))}`),
  A2: () => shell(XENON, `
    ${backBtn}${strip(1)}
    ${sky({ line: 'Check your e-mail!', mood: 'talk', glow: 0.6, compact: true })}
    <div class="content">
      <h1>Enter the <em>6 digits</em></h1>
      <div class="codes">${['4', '8', '1', '', '', ''].map((d, i) => `<span class="cb${i === 3 ? ' cur' : ''}">${d}</span>`).join('')}</div>
      <p style="text-align:center">Codes last 10 minutes.</p>
      <div class="push"></div>
    </div>
    ${cta(primary('Verify'), ghost('New code'))}`,
    { bodyClass: 'with-back', extraCss: '.codes { display:flex; gap:8px; justify-content:center; } .cb { box-sizing:border-box; width:50px; height:62px; border-radius:12px; border:2px solid #f0e4c8; border-bottom-width:4px; background:#fff; font-family:"Baloo 2"; font-size:30px; font-weight:800; display:flex; align-items:center; justify-content:center; } .cb.cur { border-color:#1670d4; box-shadow:0 0 0 4px #dcebff; }' }),
  A3: () => shell(XENON, `
    ${backBtn}${strip(2)}
    ${sky({ line: 'Quick paperwork first.', mood: 'calm', glow: 0.5, compact: true })}
    <div class="content">
      ${research('Consent summary: three short points about the 17-day pilot. Text from Juraj.')}
      <div class="push"></div>
      <div class="optlist">
        <div class="opt on"><span class="box on">✓</span>I’m 18 or older</div>
        <div class="opt on"><span class="box on">✓</span>I agree to take part</div>
      </div>
    </div>
    ${cta(primary('Continue'))}`,
    { bodyClass: 'with-back', extraCss: '.box { width:28px; height:28px; border:2px solid #0f57ad; border-radius:8px; display:flex; align-items:center; justify-content:center; color:#fff; font-weight:800; flex-shrink:0; } .box.on { background:#1670d4; }' }),
  A4: () => shell(XENON, `
    ${backBtn}${strip(3)}
    ${sky({ line: 'How old are you?', mood: 'wink', glow: 0.5, compact: true })}
    <div class="content">
      <div class="optlist">${['18–20', '21–24', '25–28'].map((t, i) => `<div class="opt${i === 1 ? ' on' : ''}"><span class="em">${['◔', '◑', '◕'][i]}</span>${t}</div>`).join('')}</div>
      <div class="push"></div>
    </div>
    ${cta(primary('Continue'))}`, { bodyClass: 'with-back' }),
  A5: () => shell(XENON, `
    ${backBtn}${strip(6)}
    ${sky({ line: 'About the last two weeks.', mood: 'calm', glow: 0.5, compact: true })}
    <div class="content">
      <div class="qno">Question 2 of 5</div>
      ${research('WHO-5 item 2. Croatian text from Juraj, shown exactly as approved.')}
      <div class="card">${scale('', 3, ['Never', 'All the time'], 6, 0)}</div>
      <div class="push"></div>
    </div>
    ${cta(primary('Next'))}`,
    { bodyClass: 'with-back', extraCss: '.qno { font-weight:800; color:#0f57ad; font-size:14px; letter-spacing:.4px; } .card .lbl { display:none; }' }),
  A6: () => shell(XENON, `
    ${sky({ line: 'Can I buzz you twice a day?', mood: 'happy', glow: 0.8, beeW: 220, height: 420 })}
    <div class="content">
      <div class="times"><div class="card t"><b>10:00</b><span>morning</span></div><div class="card t"><b>16:00</b><span>afternoon</span></div></div>
      <p style="text-align:center">Switch nudges off anytime.</p>
      <div class="push"></div>
    </div>
    ${cta(primary('Turn on'), ghost('Not now'))}`,
    { extraCss: '.times { display:flex; gap:12px; } .t { flex:1; display:flex; flex-direction:column; align-items:center; gap:2px; } .t b { font-family:"Baloo 2"; font-size:34px; color:#0f57ad; } .t span { font-size:14px; font-weight:800; color:#76603f; }' }),
}

const B = {
  B2: () => shell(SODIUM, `
    ${sky({ line: 'How charged are you?', mood: 'talk', glow: 0.8, beeW: 140, height: 190, color: GLOW[5] })}
    <div class="content">
      <div class="card">${scale('Mind', 6)}</div>
      <div class="card">${scale('Body', 4)}</div>
      ${research('Karolinska item, on measurement days only. Croatian text from Juraj.')}
      <div class="push"></div>
    </div>
    ${cta(primary('Save', true))}
    ${tabbar('Today')}`, { extraCss: '.bubble u { text-decoration-color:#ffb81c; text-decoration-thickness:4px; }' }),
  B3: () => shell(BARIUM, `
    ${sky({ line: 'Did you do it in your slot?', mood: 'calm', glow: 0.5, compact: true })}
    <div class="content">
      <div class="yday">Yesterday · <b>Finish the Q4 report</b></div>
      <div class="optlist">${['Yes, in my slot', 'Partly', 'Not this time'].map((t, i) => `<div class="opt${i === 0 ? ' on' : ''}"><span class="em">${['✓', '½', '–'][i]}</span>${t}</div>`).join('')}</div>
      <div class="push"></div>
      ${research('Adherence question. Croatian text from Juraj.')}
    </div>
    ${cta(primary('Continue'))}`,
    { extraCss: '.yday { font-size:15px; font-weight:700; color:#76603f; } .yday b { color:#3b2817; } .opt.on .em { background:#2fa84a; color:#fff; }' }),
  B4: () => shell(BARIUM, `
    ${sky({ line: 'What’s your big one today?', mood: 'talk', glow: 0.7, beeW: 140, height: 260 })}
    <div class="content">
      <div class="field focus">Finish the Q4 report<span class="caret"></span></div>
      <div><div class="lbl">Ideas</div>${chips(['Write', 'Study', 'Design', 'Plan'], -1)}</div>
      <div class="push"></div>
    </div>
    ${peek('right', 470, { w: 190, mood: 'wink', color: GLOW[4] })}
    ${cta(primary('Find slot'), ghost('Skip today'))}
    ${tabbar('Today')}`, { extraCss: '.caret { width:2px; height:22px; background:#2fa84a; }' }),
  B5: () => shell(BARIUM, `
    ${sky({ line: 'Your mornings glow brightest!', mood: 'happy', glow: 1, beeW: 160, height: 290, color: GLOW[6] })}
    <div class="content">
      <div class="slot">
        <span class="tag">TODAY’S SLOT</span>
        <span class="big">09:00 – 12:00</span>
        <span class="task">Finish the Q4 report</span>
        <div class="mini">${[5.4, 4.1].map((v, i) => `<div class="mrow"><span>${['Mornings', 'Afternoons'][i]}</span><span class="mtrack"><span style="width:${(v / 7) * 100}%;background:${i === 0 ? '#2fa84a' : '#a9dcb4'}"></span></span><b>${v}</b></div>`).join('')}</div>
        <span class="why">Based on your last 6 check-ins</span>
      </div>
      <div class="day">${Array.from({ length: 12 }, (_, i) => `<span class="h${i >= 1 && i < 4 ? ' on' : ''}">${i % 2 === 0 ? `<b>${8 + i}</b>` : ''}</span>`).join('')}</div>
      <div class="push"></div>
    </div>
    ${cta(primary('Add it'), ghost('Extra check-in'))}
    ${tabbar('Today')}`,
    { extraCss: '.slot { background:#fff; border:3px solid #2fa84a; border-bottom-width:7px; border-radius:28px; padding:20px; display:flex; flex-direction:column; gap:6px; margin-top:-46px; position:relative; z-index:3; } .tag { font-size:12px; font-weight:800; letter-spacing:1px; color:#1f7f36; } .big { font-family:"Baloo 2"; font-size:40px; font-weight:800; line-height:1; } .task { font-weight:800; font-size:17px; } .mini { display:flex; flex-direction:column; gap:6px; margin-top:8px; } .mrow { display:flex; align-items:center; gap:10px; font-weight:800; font-size:13px; } .mrow span:first-child { width:84px; } .mtrack { flex:1; height:12px; background:#ddf5e2; border-radius:8px; overflow:hidden; } .mtrack span { display:block; height:100%; border-radius:8px; } .day { display:flex; gap:4px; margin-top:6px; } .day .h { flex:1; height:46px; border-radius:10px; background:#ddf5e2; position:relative; } .day .h.on { background:#2fa84a; } .day .h b { position:absolute; bottom:-18px; left:0; font-size:11px; color:#76603f; } .why { font-size:12px; font-weight:700; color:#76603f; margin-top:4px; }' }),
}

function honeycomb() {
  const vals = [[6, 5, 4, 3, 5, 6, 5], [4, 3, 3, 4, 5, 4, 3]]
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  return `<div class="hgrid">${days.map((d, i) => `<div class="hcol${i % 2 ? ' off' : ''}">${vals.map((r, j) => `<span class="hex${i === 0 && j === 0 ? ' best' : ''}" style="background:${GLOW[r[i] - 1]}">${r[i]}</span>`).join('')}<span class="hd">${d}</span></div>`).join('')}</div>`
}

const C = {
  C1: () => shell(POTASSIUM, `
    ${sky({ line: 'Here’s your pattern!', mood: 'calm', glow: 0.6, beeW: 130, height: 230 })}
    <div class="content">
      <div class="card">
        <div class="lbl">Your day, on average</div>
        <div class="curve">${[3.8, 5.4, 5.1, 4.1, 3.6].map((v, i) => `<div class="cbar"><span style="height:${v * 22}px;background:${i === 1 ? '#8550f2' : '#d6c4ff'}"></span><b>${['8', '10', '12', '14', '16'][i]}h</b></div>`).join('')}</div>
      </div>
      <div class="stats"><div class="card s"><b>10:00</b><span>your peak</span></div><div class="card s"><b>12</b><span>check-ins</span></div></div>
      <div class="push"></div>
    </div>
    ${cta(primary('See week'))}
    ${tabbar('Profile')}`,
    { extraCss: '.curve { display:flex; align-items:flex-end; justify-content:space-between; height:140px; padding:0 6px; } .cbar { display:flex; flex-direction:column; align-items:center; gap:6px; } .cbar span { width:38px; border-radius:12px; display:block; } .cbar b { font-size:12px; color:#76603f; } .stats { display:flex; gap:12px; } .s { flex:1; display:flex; flex-direction:column; align-items:center; } .s b { font-family:"Baloo 2"; font-size:30px; color:#6633d1; line-height:1.1; } .s span { font-size:13px; font-weight:800; color:#76603f; }' }),
  C2: () => shell(POTASSIUM, `
    ${backBtn}
    ${sky({ line: 'Your week, cell by cell', mood: 'happy', glow: 0.8, beeW: 130, height: 230 })}
    <div class="content">
      <div class="card">${honeycomb()}<div class="hleg"><span>top: morning</span><span>bottom: afternoon</span></div></div>
      <div class="insight"><span class="ic">★</span><div><b>Monday morning</b> was your brightest.<br>Afternoons dip mid-week.</div></div>
      <div class="push"></div>
    </div>
    ${peek('right', 560, { w: 170, mood: 'wink', glow: 0.4 })}
    ${cta(primary('Done'))}
    ${tabbar('Week')}`,
    { bodyClass: 'with-back', extraCss: '.hgrid { display:flex; justify-content:center; gap:2px; } .hcol { display:flex; flex-direction:column; align-items:center; gap:2px; } .hcol.off { margin-top:24px; } .hex { width:46px; height:52px; clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:16px; } .hex.best { outline:none; filter:drop-shadow(0 0 6px #ffb81c); } .hd { font-size:12px; font-weight:800; color:#76603f; margin-top:4px; } .hleg { display:flex; justify-content:space-between; font-size:12px; font-weight:800; color:#76603f; margin-top:10px; } .insight { display:flex; gap:12px; align-items:center; background:#ede4ff; border-radius:20px; padding:14px 16px; font-weight:700; font-size:15px; line-height:1.35; } .ic { width:40px; height:40px; border-radius:14px; background:#8550f2; color:#fff; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0; }' }),
  C3: () => shell(POTASSIUM, `
    ${backBtn}
    ${sky({ line: 'One last look back.', mood: 'calm', glow: 0.6, compact: true })}
    <div class="content">
      <div class="qno">Question 1 of 5</div>
      ${research('WHO-5 item 1 (final). Croatian text from Juraj.')}
      <div class="card">${scale('', null, ['Never', 'All the time'], 6, 0)}</div>
      <div class="push"></div>
    </div>
    ${cta(primary('Next'))}`,
    { bodyClass: 'with-back', extraCss: '.qno { font-weight:800; color:#6633d1; font-size:14px; } .card .lbl { display:none; }' }),
  C4: () => shell(POTASSIUM, `
    ${backBtn}
    ${sky({ line: 'How was it for you?', mood: 'talk', glow: 0.6, beeW: 130, height: 230 })}
    <div class="content">
      ${['Useful', 'Easy to use', 'Would keep using it'].map((q, i) => `<div><div class="lbl">${q}</div>${chips(['1', '2', '3', '4', '5', '6', '7'], [5, 6, 4][i])}</div>`).join('')}
      <div class="field">Anything else? (optional)</div>
      <div class="push"></div>
    </div>
    ${cta(primary('Finish'))}`,
    { bodyClass: 'with-back', extraCss: '.chip { padding:9px 0; width:40px; text-align:center; }' }),
  C5: () => shell(POTASSIUM, `
    <div class="confetti">${Array.from({ length: 18 }, (_, i) => `<span style="left:${(i * 53) % 380}px;top:${60 + ((i * 97) % 300)}px;background:${['#ffb81c', '#8550f2', '#2fa84a', '#1670d4'][i % 4]};transform:rotate(${i * 37}deg)"></span>`).join('')}</div>
    ${sky({ line: 'You did it!', mood: 'happy', glow: 1, beeW: 240, height: 460, color: GLOW[6] })}
    <div class="content">
      <div class="card story"><span class="tag">YOUR STORY</span><b>You’re a morning glower.</b><span>Mornings beat afternoons 5.4 vs 4.1.</span></div>
      <div class="push"></div>
    </div>
    ${cta(primary('See pattern'), ghost('What’s next'))}`,
    { extraCss: '.confetti span { position:absolute; z-index:1; width:10px; height:16px; border-radius:4px; } .story { display:flex; flex-direction:column; align-items:center; gap:4px; text-align:center; } .story .tag { font-size:12px; font-weight:800; letter-spacing:1px; color:#6633d1; } .story b { font-family:"Baloo 2"; font-size:26px; } .story span:last-child { font-weight:700; color:#76603f; }' }),
}

function softScreen(accent, { line, sub, title, body, actions, mood = 'sleepy', glow = 0.15, color = GLOW[1] }) {
  return shell(accent, `
    ${sky({ line, sub, mood, glow, beeW: 240, height: 470, color })}
    <div class="content"><h1>${title}</h1><p>${body}</p><div class="push"></div></div>
    ${cta(...actions)}`)
}

const E = {
  E1: () => softScreen(STRONTIUM, { line: 'That code went stale.', title: 'Get a fresh code', body: 'Codes last 10 minutes. We’ll send a new one.', actions: [primary('New code'), ghost('Change e-mail')] }),
  E2: () => softScreen(SODIUM, { line: 'No signal here.', mood: 'calm', glow: 0.3, color: GLOW[3], title: 'Saved on this phone', body: 'I’ll send it once you’re back online.', actions: [primary('OK', true)] }),
  E3: () => softScreen(XENON, { line: 'Bonus check-in!', mood: 'wink', glow: 0.4, color: GLOW[3], title: 'Saved as extra', body: 'It counts for your pattern, not today’s slot.', actions: [primary('Got it')] }),
  E4: () => softScreen(BARIUM, { line: 'Still learning you!', mood: 'calm', glow: 0.4, color: GLOW[3], title: 'Two more check-ins', body: 'Until your pattern shows, I suggest mornings.', actions: [primary('Got it')] }),
  E5: () => softScreen(XENON, { line: 'Welcome back!', mood: 'happy', glow: 0.6, color: GLOW[5], title: 'Pick up again', body: 'Consent is saved. Only the five questions restart.', actions: [primary('Continue')] }),
  E6: () => softScreen(XENON, { line: 'No nudges? No problem.', mood: 'calm', glow: 0.4, color: GLOW[3], title: 'I’ll e-mail you instead', body: 'A link at 10:00 and 16:00 on check-in days.', actions: [primary('Check in')] }),
  E7: () => softScreen(STRONTIUM, { line: 'Something’s blocking me.', title: 'Your network blocks ionie', body: 'Try mobile data. Your data is safe.', actions: [primary('Try again'), ghost('Help')] }),
}

/** Skeleton loading screens (never a spinner): low-fi outline of the next screen. */
const sk = (w, h, r = false, extra = '') => `<span class="sk${r ? ' r' : ''}" style="display:block;width:${w};height:${h}px;${extra}"></span>`
function skeleton(accent, inner, { line, peekBee = true } = {}) {
  return shell(accent, `
    <div class="sky" style="min-height:260px">
      ${sk('150px', 110, true, 'opacity:.9')}
      <div style="display:flex;flex-direction:column;gap:8px">${sk('170px', 18)}${sk('120px', 14)}</div>
    </div>
    <div class="content">${inner}<div class="push"></div></div>
    ${peekBee ? `<div class="flyer">${beeSvg(120, { mood: 'calm', glow: 0.5, shadow: false })}<span>${line}</span></div>` : ''}
    <div class="cta">${sk('100%', 60, false, 'border-radius:20px')}</div>`,
    { extraCss: '.flyer { position:absolute; z-index:4; top:96px; right:18px; display:flex; flex-direction:column; align-items:center; font-weight:800; font-size:13px; color:var(--lip); animation:buzz 1.6s ease-in-out infinite alternate; } @keyframes buzz { from { transform:translate(0,0) rotate(-4deg); } to { transform:translate(-14px,-8px) rotate(4deg); } } @media (prefers-reduced-motion: reduce) { .flyer { animation:none; } }' })
}

const K = {
  K1: () => skeleton(SODIUM, [0, 1].map(() => `<div class="card" style="display:flex;flex-direction:column;gap:12px">${sk('30%', 16)}<div class="dots">${Array.from({ length: 7 }, () => sk('42px', 42, true)).join('')}</div></div>`).join(''), { line: 'Loading…' }),
  K2: () => skeleton(BARIUM, `<div class="card" style="display:flex;flex-direction:column;gap:12px;border-color:#c8efd1">${sk('40%', 14)}${sk('75%', 38)}${sk('55%', 16)}${sk('100%', 12, true)}${sk('80%', 12, true)}</div>${sk('100%', 54, false, 'border-radius:20px')}`, { line: 'Finding your slot…' }),
  K3: () => skeleton(POTASSIUM, `<div class="card"><div style="display:flex;justify-content:center;gap:4px">${Array.from({ length: 7 }, (_, i) => `<div style="display:flex;flex-direction:column;gap:4px;${i % 2 ? 'margin-top:24px' : ''}">${sk('44px', 50, false, 'clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);border-radius:0')}${sk('44px', 50, false, 'clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);border-radius:0')}</div>`).join('')}</div></div>${sk('100%', 70, false, 'border-radius:20px')}`, { line: 'Loading…' }),
}
const SKELETONS = [['K1', 'Loading check-in'], ['K2', 'Loading slot'], ['K3', 'Loading week']]

/** Semi-circular segmented energy arc (08:00 -> 20:00, 12 hourly segments) inspired by the Sleep arc reference. */
function energyArcSvg() {
  const cx = 160, cy = 136, rOuter = 122, rInner = 94
  const segs = 12
  const startDeg = 186, endDeg = -6
  const gap = 3.0
  const step = (endDeg - startDeg) / segs
  const fills = [
    '#ffe9a8', // 08
    '#2fa84a', // 09 peak
    '#2fa84a', // 10 peak
    '#2fa84a', // 11 peak
    '#ffdc75', // 12
    '#ffe9a8', // 13
    '#fff1cc', // 14
    '#f4ebd6', // 15
    '#f4ebd6', // 16
    '#f4ebd6', // 17
    '#f4ebd6', // 18
    '#f4ebd6', // 19
  ]
  const polar = (r, deg) => {
    const rad = (deg * Math.PI) / 180
    return [cx + r * Math.cos(rad), cy - r * Math.sin(rad)]
  }
  const paths = fills.map((fill, i) => {
    const a1 = startDeg + i * step - gap / 2
    const a2 = startDeg + (i + 1) * step + gap / 2
    const [x1, y1] = polar(rOuter, a1)
    const [x2, y2] = polar(rOuter, a2)
    const [x3, y3] = polar(rInner, a2)
    const [x4, y4] = polar(rInner, a1)
    return `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} A${rOuter},${rOuter} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)} L${x3.toFixed(1)},${y3.toFixed(1)} A${rInner},${rInner} 0 0 0 ${x4.toFixed(1)},${y4.toFixed(1)} Z" fill="${fill}"/>`
  }).join('')
  return `<svg width="320" height="150" viewBox="0 0 320 150" style="display:block;margin:0 auto">
    ${paths}
    <text x="20" y="147" font-size="11" font-weight="800" fill="#76603f" font-family="Nunito,sans-serif">08:00</text>
    <text x="300" y="147" text-anchor="end" font-size="11" font-weight="800" fill="#76603f" font-family="Nunito,sans-serif">20:00</text>
  </svg>`
}

/** Sunlit bee habitat scene (inspired by the cozy character room reference). */
function beeHabitat() {
  return `<div class="habitat">
    <svg class="hab-bg" viewBox="0 0 402 260" width="402" height="260" aria-hidden="true">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffe7ad"/>
          <stop offset="100%" stop-color="#fff4d6"/>
        </linearGradient>
        <linearGradient id="sunbeam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fffdf4" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#fffdf4" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="402" height="260" fill="url(#wall)"/>
      <!-- sunlit arched window -->
      <path d="M46,168 L46,102 A34,34 0 0 1 114,102 L114,168 Z" fill="#cfe3ff" stroke="#fff8e7" stroke-width="5"/>
      <circle cx="80" cy="102" r="14" fill="#ffb81c" opacity="0.9"/>
      <line x1="80" y1="68" x2="80" y2="168" stroke="#fff8e7" stroke-width="3.5"/>
      <line x1="46" y1="124" x2="114" y2="124" stroke="#fff8e7" stroke-width="3.5"/>
      <polygon points="114,98 275,222 160,222 46,168" fill="url(#sunbeam)"/>
      <!-- honeycomb wall shelf on right -->
      <g opacity="0.5" fill="#ffb81c">
        <polygon points="334,82 352,92 352,112 334,122 316,112 316,92"/>
        <polygon points="366,100 384,110 384,130 366,140 348,130 348,110" opacity="0.65"/>
        <polygon points="334,122 352,132 352,152 334,162 316,152 316,132" opacity="0.45"/>
      </g>
      <!-- cozy floor band -->
      <path d="M0,204 Q201,188 402,204 L402,260 L0,260 Z" fill="#f7e3b2"/>
      <!-- little potted plant left -->
      <rect x="34" y="178" width="26" height="22" rx="6" fill="#d98c00"/>
      <ellipse cx="42" cy="170" rx="8" ry="14" transform="rotate(-18 42 170)" fill="#2fa84a"/>
      <ellipse cx="53" cy="168" rx="8" ry="15" transform="rotate(16 53 168)" fill="#2fa84a"/>
      <!-- small desk clock right -->
      <circle cx="348" cy="184" r="16" fill="#fff" stroke="#f0e4c8" stroke-width="3"/>
      <line x1="348" y1="184" x2="348" y2="175" stroke="#3b2817" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="348" y1="184" x2="355" y2="184" stroke="#2fa84a" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
    <div class="hab-top">
      <span class="hab-pill">Day 6 of 17</span>
      <span class="hab-pill glow">12 check-ins</span>
    </div>
    <div class="hab-bubble">Morning glow! 09–12 is yours.</div>
    <div class="hab-bee">${beeSvg(144, { mood: 'happy', glow: 0.95, color: GLOW[5] })}</div>
  </div>`
}

const H = {
  /** H1: Home (Today) — Sunlit Bee Habitat + Semi-circular Energy Arc + 2-up action tiles. */
  H1: () => shell(SODIUM, `
    ${beeHabitat()}
    <div class="content h1">
      <div class="dayrow">
        <span class="today-lbl">Today · Mon 23 Nov</span>
        <span class="mini-pills"><span class="mp on">AM 6</span><span class="mp">PM ···</span></span>
      </div>
      <div class="card arc-card">
        <div class="arc-head"><span>Today’s energy</span><span class="arc-badge">5.4 avg</span></div>
        <div class="arc-wrap">
          ${energyArcSvg()}
          <div class="arc-center">
            <span class="arc-tag">BEST SLOT</span>
            <b>09:00 – 12:00</b>
            <small>Morning peak</small>
          </div>
        </div>
        <div class="arc-metrics">
          <div><span>Mind</span><b>6 / 7</b></div>
          <div><span>Body</span><b>4 / 7</b></div>
          <div><span>Next</span><b>16:00</b></div>
        </div>
      </div>
      <div class="tiles">
        <div class="tile green">
          <span class="ticon">★</span>
          <b>Today’s focus</b>
          <span>Finish Q4 report</span>
        </div>
        <div class="tile amber">
          <span class="ticon">⚡</span>
          <b>Check in</b>
          <span>15s · Afternoon</span>
        </div>
      </div>
      <div class="push"></div>
    </div>
    ${cta(primary('Check in', true))}
    ${tabbar('Today')}`,
    {
      extraCss: `
        .habitat { position:relative; height:254px; flex-shrink:0; overflow:hidden; border-radius:0 0 34px 34px; box-shadow:0 6px 20px rgba(59,40,23,.07); }
        .hab-bg { position:absolute; inset:0; width:100%; height:100%; }
        .hab-top { position:relative; z-index:3; display:flex; justify-content:space-between; padding:54px 20px 0; }
        .hab-pill { background:rgba(255,255,255,.8); backdrop-filter:blur(14px); border:1.5px solid rgba(255,255,255,.92); border-radius:999px; padding:5px 12px; font-size:12px; font-weight:800; color:#3b2817; box-shadow:0 4px 10px rgba(59,40,23,.08); }
        .hab-pill.glow { background:rgba(47,168,74,.16); border-color:rgba(47,168,74,.38); color:#1f7f36; }
        .hab-bubble { position:relative; z-index:3; width:fit-content; margin:8px auto 0; background:#fff; border-radius:18px; padding:7px 14px; font-size:14px; font-weight:800; color:#3b2817; box-shadow:0 3px 0 rgba(59,40,23,.08); }
        .hab-bubble:after { content:''; position:absolute; left:50%; bottom:-7px; transform:translateX(-50%); border:7px solid transparent; border-top-color:#fff; border-bottom:0; }
        .hab-bee { position:relative; z-index:3; display:flex; justify-content:center; margin-top:4px; }
        .content.h1 { padding:10px 18px 0; gap:10px; }
        .dayrow { display:flex; align-items:center; justify-content:space-between; padding:0 4px; }
        .today-lbl { font-family:'Baloo 2',sans-serif; font-size:20px; font-weight:800; color:#3b2817; }
        .mini-pills { display:flex; gap:6px; }
        .mp { padding:4px 10px; border-radius:999px; font-size:12px; font-weight:800; background:#fff; border:2px solid #f0e4c8; color:#76603f; }
        .mp.on { background:#ffedc2; border-color:#ffb81c; color:#3b2817; }
        .arc-card { padding:12px 14px 10px; border-radius:26px; }
        .arc-head { display:flex; justify-content:space-between; align-items:center; font-weight:800; font-size:15px; margin-bottom:0; }
        .arc-badge { font-size:12px; font-weight:800; color:#1f7f36; background:#ddf5e2; padding:3px 10px; border-radius:999px; }
        .arc-wrap { position:relative; margin-top:2px; }
        .arc-center { position:absolute; left:0; right:0; bottom:18px; display:flex; flex-direction:column; align-items:center; }
        .arc-tag { font-size:10px; font-weight:800; letter-spacing:1px; color:#1f7f36; }
        .arc-center b { font-family:'Baloo 2',sans-serif; font-size:23px; font-weight:800; line-height:1.1; color:#3b2817; }
        .arc-center small { font-size:12px; font-weight:700; color:#76603f; }
        .arc-metrics { display:flex; justify-content:space-between; border-top:1.5px solid #f5ebd4; padding-top:8px; margin-top:4px; text-align:center; }
        .arc-metrics div { flex:1; display:flex; flex-direction:column; gap:1px; }
        .arc-metrics span { font-size:11px; font-weight:800; color:#76603f; text-transform:uppercase; letter-spacing:.4px; }
        .arc-metrics b { font-family:'Baloo 2',sans-serif; font-size:17px; font-weight:800; color:#3b2817; line-height:1.1; }
        .tiles { display:flex; gap:10px; }
        .tile { flex:1; border-radius:20px; padding:11px 13px; display:flex; flex-direction:column; gap:2px; border:2px solid transparent; border-bottom-width:5px; }
        .tile.green { background:#ddf5e2; border-color:#2fa84a; }
        .tile.amber { background:#ffedc2; border-color:#d98c00; }
        .tile .ticon { width:28px; height:28px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:14px; margin-bottom:2px; }
        .tile.green .ticon { background:#2fa84a; color:#fff; }
        .tile.amber .ticon { background:#ffb81c; color:#3b2817; }
        .tile b { font-size:14px; font-weight:800; color:#3b2817; }
        .tile span:last-child { font-size:12px; font-weight:700; color:#5e492e; }
        .cta { padding-top:6px; }
      `,
    },
  ),

  /** H2: Home (Daily path variant) — 7-day glow strip + winding daily journey + bee companion. */
  H2: () => shell(BARIUM, `
    <div class="h2-top">
      <div class="h2-head">
        <div>
          <h1>Today</h1>
          <p>Day 6 · Morning peak</p>
        </div>
        <span class="h2-chip">Avg 5.4</span>
      </div>
      <div class="wstrip">
        ${[['M', 6], ['T', 5], ['W', 4], ['T', 5], ['F', 6], ['S', 0], ['S', 0]].map(([d, v], i) => `
          <div class="wd${i === 4 ? ' today' : ''}">
            <span>${d}</span>
            <i style="background:${v ? GLOW[v - 1] : '#f2e8cf'}">${v || '·'}</i>
          </div>`).join('')}
      </div>
    </div>
    <div class="path-stage">
      <svg class="trail" viewBox="0 0 362 420" width="362" height="420" aria-hidden="true">
        <path d="M84,64 C228,82 246,158 158,204 C82,244 102,318 264,344" fill="none" stroke="#c8efd1" stroke-width="26" stroke-linecap="round"/>
        <path d="M84,64 C228,82 246,158 158,204 C82,244 102,318 264,344" fill="none" stroke="#fff8e7" stroke-width="3" stroke-dasharray="8 10" stroke-linecap="round"/>
      </svg>
      <div class="node done" style="left:55px;top:35px">
        <span class="ncirc">✓</span>
        <div class="ncard"><b>10:00 Check-in</b><span>Mind 6 · Body 4</span></div>
      </div>
      <div class="node active" style="left:125px;top:171px">
        <span class="ncirc">★</span>
        <div class="ncard"><b>09:00 – 12:00</b><span>Finish Q4 report</span></div>
      </div>
      <div class="path-bee">${beeSvg(106, { mood: 'happy', glow: 0.85, color: GLOW[5] })}</div>
      <div class="node next" style="right:68px;top:315px">
        <div class="ncard"><b>Afternoon buzz</b><span>15s check-in</span></div>
        <span class="ncirc">16</span>
      </div>
    </div>
    ${cta(primary('Check in'))}
    ${tabbar('Today')}`,
    {
      extraCss: `
        .h2-top { padding:56px 20px 10px; background:linear-gradient(180deg, #c8efd1 0%, #fff8e7 100%); flex-shrink:0; }
        .h2-head { display:flex; justify-content:space-between; align-items:flex-start; }
        .h2-head h1 { font-size:32px; line-height:1; }
        .h2-head p { font-size:14px; font-weight:700; color:#1f7f36; margin-top:2px; }
        .h2-chip { background:#fff; border:2px solid #2fa84a; border-radius:999px; padding:5px 12px; font-weight:800; font-size:13px; color:#1f7f36; }
        .wstrip { display:flex; justify-content:space-between; margin-top:12px; background:#fff; border:2px solid #f0e4c8; border-radius:20px; padding:8px 10px; }
        .wd { display:flex; flex-direction:column; align-items:center; gap:4px; font-size:11px; font-weight:800; color:#76603f; }
        .wd i { font-style:normal; width:30px; height:30px; border-radius:15px; display:flex; align-items:center; justify-content:center; font-size:13px; font-weight:800; color:#3b2817; }
        .wd.today i { border:2.5px solid #3b2817; }
        .path-stage { position:relative; width:362px; height:420px; margin:0 auto; flex:1; }
        .trail { position:absolute; top:0; left:0; width:362px; height:420px; }
        .node { position:absolute; display:flex; align-items:center; gap:10px; z-index:2; }
        .ncirc { width:58px; height:58px; border-radius:29px; display:flex; align-items:center; justify-content:center; font-family:'Baloo 2',sans-serif; font-size:22px; font-weight:800; flex-shrink:0; }
        .node.done .ncirc { background:#ffb81c; border-bottom:5px solid #d98c00; color:#3b2817; }
        .node.active .ncirc { width:66px; height:66px; border-radius:33px; background:#2fa84a; border-bottom:6px solid #1f7f36; color:#fff; box-shadow:0 0 0 8px rgba(47,168,74,.22); }
        .node.next .ncirc { background:#fff; border:2.5px solid #e4d5b3; border-bottom-width:5px; color:#76603f; font-size:18px; }
        .ncard { background:#fff; border:2px solid #f0e4c8; border-radius:16px; padding:8px 12px; box-shadow:0 4px 12px rgba(59,40,23,.06); white-space:nowrap; }
        .ncard b { display:block; font-size:14px; font-weight:800; color:#3b2817; }
        .ncard span { display:block; font-size:12px; font-weight:700; color:#76603f; }
        .path-bee { position:absolute; left:10px; top:160px; z-index:3; }
      `,
    },
  ),
}

const HOMES = [['H1', 'Home · Habitat & Arc'], ['H2', 'Home · Daily Path']]

const P = {
  /** P1: Rule 7/10 (One-tap OTP autofill) + Rule 3/10 (Tabular numbers). */
  P1: () => shell(XENON, `
    ${backBtn}${strip(1)}
    ${sky({ line: 'Check your e-mail!', mood: 'talk', glow: 0.65, compact: true })}
    <div class="content p1c">
      <div class="rule-tag">RULE 7/10 · ONE-TAP AUTOFILL</div>
      <h1>One tap, <em>all 6 digits</em></h1>
      <div class="codes">${['4', '8', '1', '9', '2', '0'].map((d) => `<span class="cb filled">${d}</span>`).join('')}</div>
      <div class="ok-pill">✓ Code verified · auto-advancing</div>
      <div class="push"></div>
    </div>
    <div class="kbd">
      <div class="qtype">
        <span class="qt-pill"><b>From Mail</b><span>481920</span></span>
      </div>
      <div class="kgrid">
        ${['1','2','3','4','5','6','7','8','9','','0','⌫'].map((k) => `<span class="key${k === '' ? ' blank' : ''}">${k}</span>`).join('')}
      </div>
    </div>`,
    {
      bodyClass: 'with-back',
      extraCss: `
        .p1c { gap:10px; padding-top:12px; }
        .rule-tag { align-self:flex-start; background:#dcebff; color:#0f57ad; font-size:10px; font-weight:800; letter-spacing:.7px; padding:3px 9px; border-radius:999px; }
        .codes { display:flex; gap:8px; justify-content:center; margin-top:4px; }
        .cb { width:48px; height:58px; border-radius:16px; border:2px solid #2fa84a; border-bottom-width:5px; background:#f3fcf5; font-family:'Baloo 2',sans-serif; font-size:28px; font-weight:800; display:flex; align-items:center; justify-content:center; color:#1f7f36; }
        .ok-pill { align-self:center; background:#ddf5e2; color:#1f7f36; font-weight:800; font-size:13px; padding:6px 14px; border-radius:999px; margin-top:2px; }
        .kbd { background:rgba(218,221,229,.88); backdrop-filter:blur(20px); padding:8px 8px 4px; border-top:1px solid rgba(255,255,255,.7); }
        .qtype { display:flex; justify-content:center; padding-bottom:8px; }
        .qt-pill { background:linear-gradient(180deg,#fff,#f4f7fb); border:1.5px solid #1670d4; box-shadow:0 4px 12px rgba(22,112,212,.18); border-radius:14px; padding:6px 22px; text-align:center; display:flex; flex-direction:column; line-height:1.15; }
        .qt-pill b { font-size:11px; color:#5e6c80; font-weight:700; }
        .qt-pill span { font-size:17px; font-weight:800; color:#1c140c; letter-spacing:1.2px; }
        .kgrid { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; }
        .key { height:42px; border-radius:9px; background:#fff; box-shadow:0 1px 0 rgba(0,0,0,.22); display:flex; align-items:center; justify-content:center; font-family:-apple-system,'SF Pro Text',sans-serif; font-size:21px; font-weight:600; color:#1c140c; }
        .key.blank { background:transparent; box-shadow:none; }
      `,
    },
  ),

  /** P2: Rule 5/10 (Swipe to dismiss sheet) + Rule 4/10 (Squircle corners) + Rule 3/10 (Tabular). */
  P2: () => shell(SODIUM, `
    <div class="dim-bg">
      ${beeHabitat()}
      <div class="scrim"></div>
    </div>
    <div class="sheet">
      <div class="grabber"></div>
      <div class="sh-head">
        <div>
          <span class="rule-tag amber">RULE 5/10 · SWIPE TO DISMISS</span>
          <h2>Quick check-in</h2>
        </div>
        <span class="close-btn" aria-label="Close">✕</span>
      </div>
      <div class="card">${scale('Mind', 5)}</div>
      <div class="card">${scale('Body', 5)}</div>
      <p class="drag-hint">↓ Drag sheet down or tap ✕ to close</p>
      <div class="push"></div>
      ${primary('Save', true)}
    </div>`,
    {
      extraCss: `
        .dim-bg { position:absolute; inset:0; transform:scale(.94) translateY(18px); border-radius:36px; overflow:hidden; opacity:.55; pointer-events:none; }
        .scrim { position:absolute; inset:0; background:rgba(28,20,12,.38); }
        .habitat { position:relative; height:254px; overflow:hidden; }
        .hab-bg { position:absolute; inset:0; width:100%; height:100%; }
        .hab-top { position:relative; z-index:3; display:flex; justify-content:space-between; padding:54px 20px 0; }
        .hab-pill { background:rgba(255,255,255,.8); border-radius:999px; padding:5px 12px; font-size:12px; font-weight:800; }
        .hab-bubble { position:relative; z-index:3; width:fit-content; margin:8px auto 0; background:#fff; border-radius:18px; padding:7px 14px; font-size:14px; font-weight:800; }
        .hab-bee { position:relative; z-index:3; display:flex; justify-content:center; margin-top:4px; }
        .sheet { position:relative; z-index:4; margin-top:156px; flex:1; background:#fff8e7; border-radius:38px 38px 0 0; padding:12px 20px 14px; display:flex; flex-direction:column; gap:12px; box-shadow:0 -18px 44px rgba(28,20,12,.28); border-top:1.5px solid rgba(255,255,255,.9); }
        .grabber { width:44px; height:5px; border-radius:999px; background:#d6c5a1; margin:0 auto 2px; }
        .sh-head { display:flex; justify-content:space-between; align-items:flex-start; }
        .sh-head h2 { font-family:'Baloo 2',sans-serif; font-size:28px; font-weight:800; margin:4px 0 0; line-height:1; }
        .rule-tag.amber { display:inline-block; background:#ffedc2; color:#8f5a00; font-size:10px; font-weight:800; letter-spacing:.7px; padding:3px 9px; border-radius:999px; }
        .close-btn { width:38px; height:38px; border-radius:19px; background:linear-gradient(180deg, rgba(255,255,255,.85), rgba(255,255,255,.6)); border:1.5px solid rgba(255,255,255,.95); box-shadow:0 4px 12px rgba(59,40,23,.1); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:15px; color:#3b2817; }
        .drag-hint { text-align:center; font-size:13px; font-weight:800; color:#76603f; }
      `,
    },
  ),

  /** P3: Rule 6/10 (Shared element transition — Today's Energy Arc card expanding into full Slot view). */
  P3: () => shell(BARIUM, `
    <div class="p3-wrap">
      <div class="p3-head">
        <span class="rule-tag green">RULE 6/10 · SHARED ELEMENT</span>
        <h1>Card grows into <em>Slot</em></h1>
      </div>
      <div class="p3-from">
        <span class="mini-lbl">1. TAPPED ON HOME</span>
        <div class="mini-card">
          <div class="mc-top"><b>Today’s energy</b><span>5.4 avg</span></div>
          <div class="mc-slot">09:00 – 12:00</div>
          <div class="mc-sub">Finish Q4 report</div>
        </div>
      </div>
      <div class="morph-arrow">
        <span></span>
        <b>SPRING · 340 ms · borderCurve continuous</b>
        <span></span>
      </div>
      <div class="p3-to">
        <span class="mini-lbl">2. EXPANDS INTO FULL SLOT</span>
        <div class="big-slot">
          <div class="bs-top">
            <span class="tag">TODAY’S SLOT</span>
            ${beeSvg(64, { mood: 'happy', glow: 0.7, shadow: false, color: GLOW[6] })}
          </div>
          <div class="big">09:00 – 12:00</div>
          <div class="task">Finish the Q4 report</div>
          <div class="mini">${[5.4, 4.1].map((v, i) => `<div class="mrow"><span>${['Mornings', 'Afternoons'][i]}</span><span class="mtrack"><span style="width:${(v / 7) * 100}%;background:${i === 0 ? '#2fa84a' : '#a9dcb4'}"></span></span><b>${v}</b></div>`).join('')}</div>
        </div>
      </div>
      <div class="push"></div>
    </div>
    ${tabbar('Today')}`,
    {
      extraCss: `
        .p3-wrap { flex:1; display:flex; flex-direction:column; padding:58px 20px 0; gap:12px; }
        .p3-head h1 { font-size:28px; margin-top:4px; }
        .rule-tag.green { display:inline-block; background:#ddf5e2; color:#1f7f36; font-size:10px; font-weight:800; letter-spacing:.7px; padding:3px 9px; border-radius:999px; }
        .mini-lbl { display:block; font-size:11px; font-weight:800; letter-spacing:.7px; color:#76603f; margin-bottom:6px; }
        .mini-card { width:72%; margin:0 auto; background:#fff; border:2px solid #2fa84a; border-radius:22px; padding:12px 16px; box-shadow:0 8px 22px rgba(47,168,74,.14); }
        .mc-top { display:flex; justify-content:space-between; font-size:12px; font-weight:800; }
        .mc-top span { color:#1f7f36; background:#ddf5e2; padding:2px 8px; border-radius:999px; }
        .mc-slot { font-family:'Baloo 2',sans-serif; font-size:24px; font-weight:800; margin-top:4px; line-height:1.1; }
        .mc-sub { font-size:12px; font-weight:700; color:#76603f; }
        .morph-arrow { display:flex; flex-direction:column; align-items:center; gap:4px; color:#1f7f36; }
        .morph-arrow span { width:2px; height:16px; background:linear-gradient(180deg, #2fa84a, #a9dcb4); border-radius:2px; }
        .morph-arrow b { background:#ddf5e2; padding:4px 12px; border-radius:999px; font-size:11px; font-weight:800; letter-spacing:.3px; }
        .big-slot { background:#fff; border:3px solid #2fa84a; border-bottom-width:7px; border-radius:28px; padding:16px 18px; box-shadow:0 16px 34px rgba(47,168,74,.18); display:flex; flex-direction:column; gap:6px; }
        .bs-top { display:flex; justify-content:space-between; align-items:center; }
        .tag { font-size:11px; font-weight:800; letter-spacing:1px; color:#1f7f36; }
        .big { font-family:'Baloo 2',sans-serif; font-size:36px; font-weight:800; line-height:1; }
        .task { font-weight:800; font-size:16px; }
        .mini { display:flex; flex-direction:column; gap:6px; margin-top:6px; }
        .mrow { display:flex; align-items:center; gap:10px; font-weight:800; font-size:13px; }
        .mrow span:first-child { width:84px; }
        .mtrack { flex:1; height:11px; background:#ddf5e2; border-radius:8px; overflow:hidden; }
        .mtrack span { display:block; height:100%; border-radius:8px; }
      `,
    },
  ),

  /** P4: Rule 2/10 (Optimistic UI) + Rule 8/10 (Undo instead of confirm toast). */
  P4: () => shell(SODIUM, `
    ${beeHabitat()}
    <div class="content h1">
      <div class="dayrow">
        <span class="today-lbl">Today · Mon 23 Nov</span>
        <span class="mini-pills"><span class="mp on">AM 6</span><span class="mp ok">PM 5 ✓</span></span>
      </div>
      <div class="card arc-card">
        <div class="arc-head"><span>Today’s energy</span><span class="arc-badge">Updated live</span></div>
        <div class="arc-wrap">
          ${energyArcSvg()}
          <div class="arc-center">
            <span class="arc-tag">BEST SLOT</span>
            <b>09:00 – 12:00</b>
            <small>2 of 2 check-ins done</small>
          </div>
        </div>
        <div class="arc-metrics">
          <div><span>Mind</span><b>5 / 7</b></div>
          <div><span>Body</span><b>5 / 7</b></div>
          <div><span>Sync</span><b>Saving…</b></div>
        </div>
      </div>
      <div class="push"></div>
      <div class="undo-toast">
        <div class="ut-row">
          <span class="ut-dot">✓</span>
          <div class="ut-text"><b>Task skipped for today</b><span>Rules 2/10 &amp; 8/10 · saved in background</span></div>
          <span class="ut-btn">Undo</span>
        </div>
        <div class="ut-bar"><span></span></div>
      </div>
    </div>
    ${tabbar('Today')}`,
    {
      extraCss: `
        .habitat { position:relative; height:238px; flex-shrink:0; overflow:hidden; border-radius:0 0 34px 34px; box-shadow:0 6px 20px rgba(59,40,23,.07); }
        .hab-bg { position:absolute; inset:0; width:100%; height:100%; }
        .hab-top { position:relative; z-index:3; display:flex; justify-content:space-between; padding:54px 20px 0; }
        .hab-pill { background:rgba(255,255,255,.8); backdrop-filter:blur(14px); border:1.5px solid rgba(255,255,255,.92); border-radius:999px; padding:5px 12px; font-size:12px; font-weight:800; color:#3b2817; }
        .hab-pill.glow { background:rgba(47,168,74,.16); border-color:rgba(47,168,74,.38); color:#1f7f36; }
        .hab-bubble { position:relative; z-index:3; width:fit-content; margin:6px auto 0; background:#fff; border-radius:18px; padding:7px 14px; font-size:14px; font-weight:800; color:#3b2817; box-shadow:0 3px 0 rgba(59,40,23,.08); }
        .hab-bubble:after { content:''; position:absolute; left:50%; bottom:-7px; transform:translateX(-50%); border:7px solid transparent; border-top-color:#fff; border-bottom:0; }
        .hab-bee { position:relative; z-index:3; display:flex; justify-content:center; margin-top:2px; }
        .content.h1 { padding:10px 18px 0; gap:10px; }
        .dayrow { display:flex; align-items:center; justify-content:space-between; padding:0 4px; }
        .today-lbl { font-family:'Baloo 2',sans-serif; font-size:20px; font-weight:800; color:#3b2817; }
        .mini-pills { display:flex; gap:6px; }
        .mp { padding:4px 10px; border-radius:999px; font-size:12px; font-weight:800; background:#fff; border:2px solid #f0e4c8; color:#76603f; }
        .mp.on { background:#ffedc2; border-color:#ffb81c; color:#3b2817; }
        .mp.ok { background:#ddf5e2; border-color:#2fa84a; color:#1f7f36; }
        .arc-card { padding:12px 14px 10px; border-radius:26px; }
        .arc-head { display:flex; justify-content:space-between; align-items:center; font-weight:800; font-size:15px; }
        .arc-badge { font-size:12px; font-weight:800; color:#1f7f36; background:#ddf5e2; padding:3px 10px; border-radius:999px; }
        .arc-wrap { position:relative; margin-top:2px; }
        .arc-center { position:absolute; left:0; right:0; bottom:18px; display:flex; flex-direction:column; align-items:center; }
        .arc-tag { font-size:10px; font-weight:800; letter-spacing:1px; color:#1f7f36; }
        .arc-center b { font-family:'Baloo 2',sans-serif; font-size:23px; font-weight:800; line-height:1.1; color:#3b2817; }
        .arc-center small { font-size:12px; font-weight:700; color:#76603f; }
        .arc-metrics { display:flex; justify-content:space-between; border-top:1.5px solid #f5ebd4; padding-top:8px; margin-top:4px; text-align:center; }
        .arc-metrics div { flex:1; display:flex; flex-direction:column; gap:1px; }
        .arc-metrics span { font-size:11px; font-weight:800; color:#76603f; text-transform:uppercase; letter-spacing:.4px; }
        .arc-metrics b { font-family:'Baloo 2',sans-serif; font-size:17px; font-weight:800; color:#3b2817; line-height:1.1; }
        .undo-toast { background:linear-gradient(180deg, rgba(42,30,19,.95), rgba(28,20,12,.96)); color:#fff8e7; border-radius:22px; padding:12px 14px 10px; box-shadow:0 14px 32px rgba(28,20,12,.28); border:1px solid rgba(255,248,231,.16); }
        .ut-row { display:flex; align-items:center; gap:10px; }
        .ut-dot { width:28px; height:28px; border-radius:14px; background:#2fa84a; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:14px; flex-shrink:0; }
        .ut-text { flex:1; line-height:1.2; }
        .ut-text b { display:block; font-size:14px; font-weight:800; }
        .ut-text span { display:block; font-size:11px; color:rgba(255,248,231,.72); font-weight:600; }
        .ut-btn { background:#ffb81c; color:#3b2817; font-weight:800; font-size:13px; padding:7px 14px; border-radius:999px; }
        .ut-bar { height:3px; background:rgba(255,248,231,.16); border-radius:999px; margin-top:9px; overflow:hidden; }
        .ut-bar span { display:block; width:62%; height:100%; background:#ffb81c; border-radius:999px; }
      `,
    },
  ),
  /** P5: Duolingo commit → feedback panel → Continue, applied to the full-screen check-in (B2). */
  P5: () => shell(SODIUM, `
    ${sky({ line: 'How charged are you?', mood: 'happy', glow: 0.9, beeW: 140, height: 190, color: GLOW[5] })}
    <div class="content">
      <div class="rule-tag">DUOLINGO · COMMIT → PANEL → CONTINUE</div>
      <div class="card locked">${scale('Mind', 6)}</div>
      <div class="card locked">${scale('Body', 4)}</div>
      <div class="push"></div>
    </div>
    <div class="panel">
      <div class="phead"><span class="pic">✓</span><div><b>Saved!</b><span>Afternoon check-in logged.</span></div></div>
      ${primary('Continue')}
      <div class="ann">slides up 200 ms · cubic-bezier(0.35, 1.8, 0.35, 0.83)</div>
    </div>`,
    {
      extraCss: `
        .rule-tag { align-self:flex-start; background:#ffedc2; color:#a86a00; font-size:10px; font-weight:800; letter-spacing:.7px; padding:3px 9px; border-radius:999px; }
        .locked { opacity:.55; }
        .panel { --face:#2fa84a; --lip:#1f7f36; background:#ddf5e2; padding:20px 16px 0; display:flex; flex-direction:column; gap:16px; }
        .phead { display:flex; align-items:center; gap:12px; }
        .pic { width:40px; height:40px; border-radius:20px; background:#fff; color:#2fa84a; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:22px; }
        .phead b { display:block; font-family:'Baloo 2',sans-serif; font-size:24px; line-height:26px; color:#1f7f36; }
        .phead span { font-size:15px; font-weight:700; color:#1f7f36; }
        .ann { font-size:11px; font-weight:800; color:#1f7f36; opacity:.7; text-align:center; margin-top:-8px; }
        .home { background:#1f7f36; }
      `,
    },
  ),

  /** P6: Duolingo one question per screen, Continue disabled until a choice exists (A4 step 2). */
  P6: () => shell(XENON, `
    ${backBtn}${strip(3)}
    ${sky({ line: 'When do you focus best?', mood: 'talk', glow: 0.5, compact: true })}
    <div class="content">
      <div class="rule-tag">DUOLINGO · ONE QUESTION PER SCREEN</div>
      <div class="optlist">${['Morning', 'Afternoon', 'Not sure yet'].map((t, i) => `<div class="opt${i === 1 ? ' tap' : ''}"><span class="em">${['☀', '◐', '?'][i]}</span>${t}${i === 1 ? '<span class="tapnote">fill 150 ms → border 180 ms</span>' : ''}</div>`).join('')}</div>
      <div class="push"></div>
    </div>
    ${cta(primary('Continue').replace('class="primary"', 'class="primary off"'))}`,
    {
      bodyClass: 'with-back',
      extraCss: `
        .rule-tag { align-self:flex-start; background:#dcebff; color:#0f57ad; font-size:10px; font-weight:800; letter-spacing:.7px; padding:3px 9px; border-radius:999px; }
        .opt.tap { background:linear-gradient(90deg, #dcebff 0 58%, #fff 58%); border-color:#9cc6f5; }
        .tapnote { margin-left:auto; font-size:10px; font-weight:800; color:#0f57ad; letter-spacing:.3px; }
      `,
    },
  ),

}

const PROCESS = [
  ['P1', 'Rule 7 · One-tap OTP autofill'],
  ['P2', 'Rule 5 · Swipe-to-dismiss check-in sheet'],
  ['P3', 'Rule 6 · Shared-element slot expand'],
  ['P4', 'Rules 2 & 8 · Optimistic save & Undo toast'],
  ['P5', 'Duolingo · Save, feedback panel, Continue'],
  ['P6', 'Duolingo · One question, Continue off until answered'],
]

const BUILDER = { ...H, ...P, ...A, ...B, ...C, ...E, ...K }

mkdirSync(OUT, { recursive: true })
let count = 0
const all = [
  ...HOMES.map(([id, title]) => ({ id, title })),
  ...PROCESS.map(([id, title]) => ({ id, title })),
  ...screens.filter((x) => PHONE_SCREENS.has(x.id)),
  ...SKELETONS.map(([id, title]) => ({ id, title })),
]
for (const s of all) {
  const html = s.id === 'B1' ? lockScreen() : BUILDER[s.id](s)
  writeFileSync(new URL(`${s.id}-${slug(s.title)}.html`, OUT), html)
  count++
}
writeFileSync(GALLERY, buildGallery(all))
console.log(`${count} mockup HTML files in ${OUT.pathname} (+ gallery ${GALLERY.pathname})`)

function buildGallery(items) {
  const groups = [
    ['H', 'Home concepts (Today)'],
    ['P', 'Interaction & motion process (iOS rules, Duolingo patterns)'],
    ['A', 'Onboarding'],
    ['B', 'Daily loop'],
    ['C', 'Weekly & pilot end'],
    ['E', 'Edge cases & failures'],
    ['K', 'Skeleton loading'],
  ]
  const sections = groups
    .map(([prefix, label]) => {
      const cards = items
        .filter((s) => s.id.startsWith(prefix))
        .map((s) => {
          const file = `${s.id}-${slug(s.title)}.png`
          return `<a class="card" href="${file}" target="_blank" rel="noopener"><img src="${file}" alt="${s.id} ${s.title}" loading="lazy"><span><b>${s.id}</b> ${s.title}</span></a>`
        })
        .join('')
      return `<section><h2>${label}</h2><div class="grid">${cards}</div></section>`
    })
    .join('')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ionie · iOS 26/27 Mockups</title>
<style>
  body { margin:0; padding:28px 24px 64px; background:#fff8e7; color:#3b2817; font-family:-apple-system,'SF Pro Text',system-ui,sans-serif; }
  header { max-width:1360px; margin:0 auto 28px; display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:12px; }
  h1 { margin:0; font-size:28px; font-weight:800; }
  section { max-width:1360px; margin:0 auto 36px; }
  h2 { font-size:18px; margin:0 0 14px; color:#76603f; text-transform:uppercase; letter-spacing:.06em; }
  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(210px,1fr)); gap:18px; }
  .card { display:flex; flex-direction:column; gap:8px; text-decoration:none; color:inherit; background:#fff; border:1.5px solid #f0e4c8; border-radius:20px; padding:12px; transition:transform .15s ease, box-shadow .15s ease; }
  .card:hover { transform:translateY(-3px); box-shadow:0 12px 28px rgba(59,40,23,.1); }
  .card img { width:100%; height:auto; display:block; border-radius:12px; }
  .card span { font-size:13px; font-weight:700; text-align:center; }
  .card b { color:#1670d4; margin-right:4px; }
</style></head><body>
<header><h1>ionie · iPhone 18 Pro (iOS 26/27 Liquid Glass)</h1></header>
${sections}
</body></html>`
}

function lockScreen() {
  const flashlight = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6l1 4-2 2.5V20a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V9.5L8 7l1-4z"/><line x1="12" y1="12" x2="12" y2="14"/></svg>`
  const camera = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.4-2h4.2l1.4 2h2A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5v-9z"/><circle cx="12" cy="13" r="3.4"/></svg>`
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800&display=swap" rel="stylesheet">
<style>
  body { margin:0; width:402px; height:874px; overflow:hidden; position:relative; background:radial-gradient(circle at 72% 40%, #6d4718 0%, #3a2410 38%, #18100a 78%, #0e0907 100%); font-family:-apple-system,'SF Pro Text','Nunito',sans-serif; color:#fff; display:flex; flex-direction:column; }
  .status { display:flex; justify-content:space-between; align-items:center; padding:17px 28px 0 32px; font-weight:700; font-size:16px; letter-spacing:-.3px; }
  .sicons { display:flex; align-items:center; gap:6px; }
  .date { text-align:center; font-size:20px; font-weight:600; color:rgba(255,248,231,.9); margin-top:46px; letter-spacing:-.2px; text-shadow:0 2px 10px rgba(0,0,0,.35); }
  .clock { text-align:center; margin-top:-4px; font-family:-apple-system,'SF Pro Display','Nunito',sans-serif; font-size:106px; font-weight:700; line-height:.98; letter-spacing:-3.5px; background:linear-gradient(180deg, rgba(255,255,255,.94) 0%, rgba(255,248,231,.52) 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent; filter:drop-shadow(0 8px 24px rgba(0,0,0,.35)); }
  .bigbee { position:absolute; right:-38px; top:308px; transform:rotate(-14deg); opacity:.96; filter:drop-shadow(0 16px 32px rgba(255,184,28,.28)); }
  /* iOS 26/27 Liquid Glass notification banner */
  .notif { margin:auto 14px 0; background:linear-gradient(180deg, rgba(255,255,255,.26) 0%, rgba(255,255,255,.14) 100%); border-radius:28px; padding:15px 16px; backdrop-filter:blur(28px) saturate(190%); border:1.5px solid rgba(255,255,255,.36); box-shadow:0 16px 36px rgba(0,0,0,.38), inset 0 1px 0 rgba(255,255,255,.55); display:flex; gap:12px; align-items:center; }
  .notif .icon { width:46px; height:46px; border-radius:12px; background:#fff8e7; flex-shrink:0; display:flex; align-items:center; justify-content:center; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,.25); }
  .notif .head { display:flex; font-size:14px; font-weight:700; color:rgba(255,255,255,.95); } .notif .time { margin-left:auto; opacity:.68; font-weight:600; font-size:13px; }
  .notif .body { font-size:16px; font-weight:700; margin-top:2px; color:#fff; } .notif .sub { font-size:14px; font-weight:500; opacity:.82; color:rgba(255,255,255,.9); }
  /* iOS 26/27 Liquid Glass lock screen quick actions */
  .tools { display:flex; justify-content:space-between; padding:22px 44px 0; }
  .tools span { width:52px; height:52px; border-radius:26px; background:linear-gradient(180deg, rgba(255,255,255,.24) 0%, rgba(255,255,255,.12) 100%); backdrop-filter:blur(24px) saturate(180%); border:1.5px solid rgba(255,255,255,.34); box-shadow:0 8px 20px rgba(0,0,0,.32), inset 0 1px 0 rgba(255,255,255,.5); display:flex; align-items:center; justify-content:center; }
  .home { margin:16px auto 8px; width:136px; height:5px; border-radius:3px; background:rgba(255,255,255,.88); }
</style></head><body>
<div class="status"><span></span>${statusIcons('#ffffff')}</div>
<div class="date">Monday, 23 November</div>
<div class="clock">10:00</div>
<div class="bigbee">${beeSvg(220, { mood: 'talk', glow: 0.9, shadow: false, flip: true })}</div>
<div class="notif">
  <span class="icon">${beeSvg(50, { mood: 'happy', glow: 0, shadow: false })}</span>
  <div style="flex:1"><div class="head">ionie <span class="time">now</span></div>
  <div class="body">Bzz! How charged are you?</div>
  <div class="sub">15-second check-in</div></div>
</div>
<div class="tools"><span>${flashlight}</span><span>${camera}</span></div>
<div class="home"></div>
</body></html>`
}
