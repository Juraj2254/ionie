// Renders every phone-shaped screen from src/spec.js as a self-contained HTML mockup
// (402 x 874 CSS px = 1206 x 2622 at 3x, iPhone 18 Pro portrait) into ../mockups/src/.
// Direction (Juraj, 20 Nov 2026): use the whole screen, the Duolingo-style ionie bee
// (src/bee.mjs) talks in a "sky" band and peeks from screen edges, the main action sits
// at the bottom within thumb reach, one brand accent per section (xenon onboarding,
// sodium energy, barium task/slot, potassium profile/summary, strontium errors only),
// and loading is a branded skeleton of the next screen, never a spinner (K1-K3).
// Research items stay Croatian-verbatim placeholders, visually secondary.
import { mkdirSync, writeFileSync } from 'node:fs'
import { screens } from './spec.js'
import { beeSvg } from './bee.mjs'

const OUT = new URL('../mockups/src/', import.meta.url)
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

const CSS = `
  body { margin:0; width:402px; height:874px; overflow:hidden; position:relative; background:#fff8e7; font-family:'Nunito',sans-serif; color:#3b2817; display:flex; flex-direction:column; }
  .status { position:absolute; z-index:5; top:0; left:0; right:0; display:flex; justify-content:space-between; padding:16px 30px 0; font-weight:800; font-size:15px; }
  .island { position:absolute; z-index:6; top:11px; left:50%; transform:translateX(-50%); width:125px; height:36px; background:#000; border-radius:20px; }
  .sky { position:relative; background:var(--sky); border-radius:0 0 36px 36px; padding:54px 20px 14px; display:flex; align-items:center; gap:6px; overflow:hidden; flex-shrink:0; }
  .sky .deco { position:absolute; border-radius:50%; background:#fff; opacity:.35; }
  .sky .hexdeco { position:absolute; width:46px; height:52px; clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%); background:var(--face); opacity:.14; }
  .bubble { position:relative; z-index:2; background:#fff; border-radius:22px; padding:12px 16px; font-weight:800; font-size:16px; line-height:1.3; box-shadow:0 3px 0 rgba(59,40,23,.08); max-width:210px; }
  .bubble:after { content:''; position:absolute; left:-8px; bottom:16px; border:9px solid transparent; border-right-color:#fff; border-left:0; }
  .bubble small { display:block; font-weight:700; font-size:12px; color:#76603f; margin-top:2px; }
  .sky.stack { flex-direction:column; justify-content:center; gap:0; }
  .sky.stack .bubble { max-width:300px; text-align:center; font-size:19px; padding:14px 20px; }
  .sky.stack .bubble:after { left:50%; bottom:-9px; transform:translateX(-50%); border:9px solid transparent; border-top-color:#fff; border-bottom:0; }
  .sky.stack .bubble small { font-size:14px; }
  .beeholder { position:relative; z-index:2; flex-shrink:0; }
  .content { flex:1; min-height:0; display:flex; flex-direction:column; padding:16px 22px 0; gap:12px; position:relative; }
  .push { flex:1; }
  .cta { display:flex; flex-direction:column; gap:10px; padding:12px 22px 0; }
  h1 { font-family:'Baloo 2',sans-serif; font-size:30px; font-weight:800; margin:0; line-height:1.1; }
  h1 em { font-style:normal; color:var(--lip); }
  p { margin:0; font-size:16px; font-weight:600; color:#76603f; line-height:1.4; }
  .strip { display:flex; gap:5px; align-items:center; position:absolute; z-index:3; top:58px; left:22px; right:22px; }
  .unit { flex:1; height:10px; border-radius:6px; border:2px solid #3b2817; background:#fff; }
  .unit.on { background:var(--face); border-color:var(--lip); }
  .left { font-size:13px; font-weight:800; color:#3b2817; margin-left:6px; white-space:nowrap; }
  .back { position:absolute; z-index:3; top:52px; left:16px; width:40px; height:40px; border-radius:20px; background:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:20px; }
  .with-back .strip { left:66px; }
  .primary { min-height:60px; background:var(--face); border-bottom:6px solid var(--lip); border-radius:20px; display:flex; align-items:center; justify-content:center; font-size:19px; font-weight:800; color:#fff; letter-spacing:.2px; }
  .primary.dark { color:#3b2817; }
  .btn { min-height:54px; background:#fff; border:2px solid #f0e4c8; border-bottom-width:5px; border-radius:20px; display:flex; align-items:center; justify-content:center; font-size:17px; font-weight:800; }
  .ghost { text-align:center; font-weight:800; color:var(--lip); font-size:16px; padding:6px; }
  .field { min-height:58px; background:#fff; border:2px solid #f0e4c8; border-radius:18px; display:flex; align-items:center; padding:0 18px; font-size:17px; color:#76603f; font-weight:700; gap:10px; }
  .field.focus { border-color:var(--face); box-shadow:0 0 0 4px var(--tint); color:#3b2817; }
  .card { background:#fff; border:2px solid #f0e4c8; border-radius:24px; padding:14px 16px; }
  .research { background:#fff; border:2px dashed #d9c79a; border-radius:18px; padding:12px 14px; font-size:14px; font-weight:700; line-height:1.4; color:#76603f; }
  .research .hr { display:inline-block; background:#f0e4c8; color:#3b2817; font-weight:800; font-size:10px; letter-spacing:.6px; padding:2px 8px; border-radius:8px; margin-bottom:4px; }
  .dots { display:flex; justify-content:space-between; }
  .dot { width:44px; height:44px; border-radius:22px; border:2px solid #f0e4c8; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:17px; background:#fff; }
  .dot.sel { border:3px solid #3b2817; transform:scale(1.16); }
  .ends { display:flex; justify-content:space-between; font-size:12px; font-weight:800; color:#76603f; margin-top:6px; }
  .lbl { font-weight:800; font-size:15px; margin-bottom:10px; display:flex; justify-content:space-between; }
  .lbl span { color:#76603f; font-size:13px; }
  .chips { display:flex; gap:8px; flex-wrap:wrap; }
  .chip { padding:11px 16px; border-radius:16px; border:2px solid #f0e4c8; border-bottom-width:4px; background:#fff; font-weight:800; font-size:15px; }
  .chip.on { background:var(--face); border-color:var(--lip); color:#fff; }
  .tabbar { display:flex; justify-content:space-around; padding:10px 22px 0; margin-top:12px; border-top:2px solid #f0e4c8; }
  .tab { display:flex; flex-direction:column; align-items:center; gap:3px; font-weight:800; font-size:12px; color:#9a8665; }
  .tab i { width:30px; height:30px; border-radius:10px; background:#f0e4c8; display:block; }
  .tab.on { color:var(--lip); } .tab.on i { background:var(--face); }
  .home { margin:8px auto 8px; width:134px; height:5px; border-radius:3px; background:#3b2817; opacity:.8; flex-shrink:0; }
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
<div class="status"><span>9:41</span><span>▮▮▮ ⌁ ▰</span></div><div class="island"></div>
${body}
<div class="home"></div>
</body></html>`
}

/** The sky band: bee + speech bubble; decorations in the section colour. */
function sky({ line, sub = '', mood = 'talk', glow = 0.6, beeW = 150, color = '#ffb81c', height = 0, top = '', flip = false }) {
  const deco = `<span class="deco" style="width:120px;height:120px;right:-30px;top:30px"></span>
    <span class="deco" style="width:60px;height:60px;left:150px;top:44px"></span>
    <span class="hexdeco" style="right:24px;bottom:18px"></span><span class="hexdeco" style="right:70px;bottom:44px;transform:scale(.6)"></span>`
  const b = `<div class="beeholder">${beeSvg(beeW, { mood, glow, color, flip })}</div>`
  const bub = line ? `<div class="bubble">${line}${sub ? `<small>${sub}</small>` : ''}</div>` : ''
  const stack = beeW >= 180
  if (stack) return `<div class="sky stack"${height ? ` style="min-height:${height}px"` : ''}>${deco}${top}${bub}${b}</div>`
  return `<div class="sky"${height ? ` style="min-height:${height}px"` : ''}>${deco}${top}${b}${bub}</div>`
}

const backBtn = '<span class="back">←</span>'

function strip(done) {
  const left = 10 - done
  return `<div class="strip" role="progressbar" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${done}">
    ${Array.from({ length: 10 }, (_, i) => `<span class="unit${i < done ? ' on' : ''}"></span>`).join('')}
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
const tabbar = (on) => `<div class="tabbar">${['Today', 'Week', 'Profile'].map((t) => `<span class="tab${t === on ? ' on' : ''}"><i></i>${t}</span>`).join('')}</div>`

function scale(label, sel, ends = ['Drained', 'Fully rested'], n = 7, from = 1) {
  const vals = Array.from({ length: n }, (_, i) => i + from)
  return `<div><div class="lbl">${label}${sel != null ? `<span>${sel} of ${from + n - 1}</span>` : ''}</div>
  <div class="dots">${vals.map((v, i) => `<span class="dot${v === sel ? ' sel' : ''}" style="background:${GLOW[Math.min(6, Math.round((i / (n - 1)) * 6))]}">${v}</span>`).join('')}</div>
  <div class="ends"><span>${ends[0]}</span><span>${ends[1]}</span></div></div>`
}

const A = {
  A1: () => shell(XENON, `
    ${sky({ line: 'Hi, I’m ionie!', sub: 'I learn when you glow.', mood: 'happy', glow: 0.9, beeW: 190, height: 360 })}
    <div class="content">
      <h1>Plan your day<br>by <em>energy</em>, not by clock.</h1>
      <p>Two 15-second check-ins a day. I find your best slot for the task that matters.</p>
      <div class="push"></div>
      <div class="field focus">✉&nbsp; you@email.com</div>
    </div>
    ${cta(primary('Send my code'), ghost('Already have a code?'))}`),
  A2: () => shell(XENON, `
    ${backBtn}${strip(1)}
    ${sky({ line: 'Code’s on its way!', sub: 'Check you@email.com', mood: 'talk', glow: 0.6, beeW: 200, height: 340 })}
    <div class="content">
      <h1>Type the <em>6 digits</em></h1>
      <div class="codes">${['4', '8', '1', '', '', ''].map((d, i) => `<span class="cb${i === 3 ? ' cur' : ''}">${d}</span>`).join('')}</div>
      <p style="text-align:center">Codes last 10 minutes.</p>
      <div class="push"></div>
    </div>
    ${cta(primary('Verify'), ghost('Send a new code'))}`,
    { bodyClass: 'with-back', extraCss: '.codes { display:flex; gap:8px; justify-content:center; } .cb { width:50px; height:62px; border-radius:16px; border:2px solid #f0e4c8; border-bottom-width:5px; background:#fff; font-family:"Baloo 2"; font-size:30px; font-weight:800; display:flex; align-items:center; justify-content:center; } .cb.cur { border-color:#1670d4; box-shadow:0 0 0 4px #dcebff; }' }),
  A3: () => shell(XENON, `
    ${backBtn}${strip(2)}
    ${sky({ line: 'Quick paperwork,', sub: 'then the fun part.', mood: 'calm', glow: 0.5, beeW: 180, height: 300 })}
    <div class="content">
      <h1>Before we <em>start</em></h1>
      ${research('Consent summary: three short points about the 17-day pilot. Text from Juraj.')}
      <div class="push"></div>
      <div class="check card"><span class="box on">✓</span>I’m 18 or older</div>
      <div class="check card"><span class="box on">✓</span>I agree to take part</div>
    </div>
    ${cta(primary('Let’s go'))}`,
    { bodyClass: 'with-back', extraCss: '.check { display:flex; align-items:center; gap:14px; font-size:17px; font-weight:800; padding:14px 16px; } .box { width:30px; height:30px; border:3px solid #3b2817; border-radius:10px; display:flex; align-items:center; justify-content:center; color:#fff; font-weight:800; } .box.on { background:#1670d4; border-color:#0f57ad; }' }),
  A4: () => shell(XENON, `
    ${backBtn}${strip(4)}
    ${sky({ line: 'Three taps.', sub: 'Promise.', mood: 'wink', glow: 0.5, beeW: 190, height: 320 })}
    <div class="content">
      <div><div class="lbl">Age</div>${chips(['18–20', '21–24', '25–28'], 1)}</div>
      <div><div class="lbl">I’m a…</div>${chips(['Student', 'Marketer', 'Both'], 0)}</div>
      <div><div class="lbl">I usually focus best…</div>${chips(['Morning', 'Afternoon', 'Not sure'], 2)}</div>
      <div class="push"></div>
    </div>
    ${cta(primary('Continue'))}`, { bodyClass: 'with-back' }),
  A5: () => shell(XENON, `
    ${backBtn}${strip(6)}
    ${sky({ line: 'Five quick ones', sub: 'about the last two weeks.', mood: 'calm', glow: 0.5, beeW: 190, height: 330 })}
    <div class="content">
      <div class="qno">Question 2 of 5</div>
      ${research('WHO-5 item 2. Croatian text from Juraj, shown exactly as approved.')}
      <div class="card">${scale('', 3, ['Never', 'All the time'], 6, 0)}</div>
      <div class="push"></div>
    </div>
    ${cta(primary('Next'))}`,
    { bodyClass: 'with-back', extraCss: '.qno { font-weight:800; color:#0f57ad; font-size:14px; letter-spacing:.4px; } .card .lbl { display:none; }' }),
  A6: () => shell(XENON, `
    ${sky({ line: 'Can I buzz you twice a day?', sub: 'Never more. Promise.', mood: 'happy', glow: 0.8, beeW: 220, height: 420 })}
    <div class="content">
      <div class="times"><div class="card t"><b>10:00</b><span>morning check-in</span></div><div class="card t"><b>16:00</b><span>afternoon check-in</span></div></div>
      <p style="text-align:center">You can switch nudges off anytime.</p>
      <div class="push"></div>
    </div>
    ${cta(primary('Turn on nudges'), ghost('Not now'))}`,
    { extraCss: '.times { display:flex; gap:12px; } .t { flex:1; display:flex; flex-direction:column; align-items:center; gap:2px; } .t b { font-family:"Baloo 2"; font-size:34px; color:#0f57ad; } .t span { font-size:13px; font-weight:800; color:#76603f; }' }),
}

const B = {
  B2: () => shell(SODIUM, `
    ${sky({ line: 'How charged are you right now?', mood: 'talk', glow: 0.8, beeW: 140, height: 190, color: GLOW[5] })}
    <div class="content">
      <div class="card">${scale('Mind', 6)}</div>
      <div class="card">${scale('Body', 4)}</div>
      ${research('Karolinska item, on measurement days only. Croatian text from Juraj.')}
      <div class="push"></div>
    </div>
    ${cta(primary('Save', true))}
    ${tabbar('Today')}`, { extraCss: '.bubble u { text-decoration-color:#ffb81c; text-decoration-thickness:4px; }' }),
  B3: () => shell(BARIUM, `
    ${sky({ line: 'Yesterday you planned', sub: '“Finish the Q4 report”', mood: 'calm', glow: 0.5, beeW: 140, height: 260 })}
    <div class="content">
      <h1>Did you do it in<br>your <em>slot</em>?</h1>
      <div class="push"></div>
      <div class="opts">${['Yes, in my slot', 'Partly', 'Not this time'].map((t, i) => `<div class="card opt${i === 0 ? ' on' : ''}"><span class="em">${['✓', '½', '–'][i]}</span>${t}</div>`).join('')}</div>
      ${research('Adherence question. Croatian text from Juraj.')}
    </div>
    ${cta(primary('Continue'))}`,
    { extraCss: '.opts { display:flex; flex-direction:column; gap:10px; } .opt { display:flex; align-items:center; gap:14px; font-weight:800; font-size:17px; padding:14px 16px; } .opt .em { width:34px; height:34px; border-radius:12px; background:#ddf5e2; display:flex; align-items:center; justify-content:center; color:#1f7f36; } .opt.on { border-color:#2fa84a; background:#f3fcf5; } .opt.on .em { background:#2fa84a; color:#fff; }' }),
  B4: () => shell(BARIUM, `
    ${sky({ line: 'What’s your big one today?', sub: 'I’ll find it a time slot.', mood: 'talk', glow: 0.7, beeW: 140, height: 260 })}
    <div class="content">
      <div class="field focus">Finish the Q4 report<span class="caret"></span></div>
      <div><div class="lbl">Ideas</div>${chips(['Write', 'Study', 'Design', 'Plan'], -1)}</div>
      <div class="push"></div>
    </div>
    ${peek('right', 470, { w: 190, mood: 'wink', color: GLOW[4] })}
    ${cta(primary('Find my slot'), ghost('Skip for today'))}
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
    ${cta(primary('Add to my day'), ghost('Extra check-in'))}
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
    ${sky({ line: 'Here’s your pattern', sub: 'from 12 check-ins so far.', mood: 'calm', glow: 0.6, beeW: 130, height: 230 })}
    <div class="content">
      <div class="card">
        <div class="lbl">Your day, on average</div>
        <div class="curve">${[3.8, 5.4, 5.1, 4.1, 3.6].map((v, i) => `<div class="cbar"><span style="height:${v * 22}px;background:${i === 1 ? '#8550f2' : '#d6c4ff'}"></span><b>${['8', '10', '12', '14', '16'][i]}h</b></div>`).join('')}</div>
      </div>
      <div class="stats"><div class="card s"><b>10:00</b><span>your peak</span></div><div class="card s"><b>12</b><span>check-ins</span></div></div>
      <div class="push"></div>
    </div>
    ${cta(primary('See my week'))}
    ${tabbar('Profile')}`,
    { extraCss: '.curve { display:flex; align-items:flex-end; justify-content:space-between; height:140px; padding:0 6px; } .cbar { display:flex; flex-direction:column; align-items:center; gap:6px; } .cbar span { width:38px; border-radius:12px; display:block; } .cbar b { font-size:12px; color:#76603f; } .stats { display:flex; gap:12px; } .s { flex:1; display:flex; flex-direction:column; align-items:center; } .s b { font-family:"Baloo 2"; font-size:30px; color:#6633d1; line-height:1.1; } .s span { font-size:13px; font-weight:800; color:#76603f; }' }),
  C2: () => shell(POTASSIUM, `
    ${backBtn}
    ${sky({ line: 'Your week, cell by cell', sub: 'Brighter = more energy', mood: 'happy', glow: 0.8, beeW: 130, height: 230 })}
    <div class="content">
      <div class="card">${honeycomb()}<div class="hleg"><span>top: morning</span><span>bottom: afternoon</span></div></div>
      <div class="insight"><span class="ic">★</span><div><b>Monday morning</b> was your brightest.<br>Afternoons dip mid-week.</div></div>
      <div class="push"></div>
    </div>
    ${peek('right', 560, { w: 170, mood: 'wink', glow: 0.4 })}
    ${cta(primary('Back to today'))}
    ${tabbar('Week')}`,
    { bodyClass: 'with-back', extraCss: '.hgrid { display:flex; justify-content:center; gap:2px; } .hcol { display:flex; flex-direction:column; align-items:center; gap:2px; } .hcol.off { margin-top:24px; } .hex { width:46px; height:52px; clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:16px; } .hex.best { outline:none; filter:drop-shadow(0 0 6px #ffb81c); } .hd { font-size:12px; font-weight:800; color:#76603f; margin-top:4px; } .hleg { display:flex; justify-content:space-between; font-size:12px; font-weight:800; color:#76603f; margin-top:10px; } .insight { display:flex; gap:12px; align-items:center; background:#ede4ff; border-radius:20px; padding:14px 16px; font-weight:700; font-size:15px; line-height:1.35; } .ic { width:40px; height:40px; border-radius:14px; background:#8550f2; color:#fff; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0; }' }),
  C3: () => shell(POTASSIUM, `
    ${backBtn}
    ${sky({ line: 'One last look back.', sub: 'Five taps, like day one.', mood: 'calm', glow: 0.6, beeW: 190, height: 330 })}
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
    ${sky({ line: 'How was it for you?', sub: 'Honest answers help most.', mood: 'talk', glow: 0.6, beeW: 130, height: 230 })}
    <div class="content">
      ${['Useful', 'Easy to use', 'Would keep using it'].map((q, i) => `<div><div class="lbl">${q}</div>${chips(['1', '2', '3', '4', '5', '6', '7'], [5, 6, 4][i])}</div>`).join('')}
      <div class="field">Anything else? (optional)</div>
      <div class="push"></div>
    </div>
    ${cta(primary('Finish'))}`,
    { bodyClass: 'with-back', extraCss: '.chip { padding:9px 0; width:40px; text-align:center; }' }),
  C5: () => shell(POTASSIUM, `
    <div class="confetti">${Array.from({ length: 18 }, (_, i) => `<span style="left:${(i * 53) % 380}px;top:${60 + ((i * 97) % 300)}px;background:${['#ffb81c', '#8550f2', '#2fa84a', '#1670d4'][i % 4]};transform:rotate(${i * 37}deg)"></span>`).join('')}</div>
    ${sky({ line: 'You did it!', sub: '17 days of glow, mapped.', mood: 'happy', glow: 1, beeW: 240, height: 460, color: GLOW[6] })}
    <div class="content">
      <div class="card story"><span class="tag">YOUR STORY</span><b>You’re a morning glower.</b><span>Mornings beat afternoons 5.4 vs 4.1.</span></div>
      <div class="push"></div>
    </div>
    ${cta(primary('See my full pattern'), ghost('What’s next for ionie'))}`,
    { extraCss: '.confetti span { position:absolute; z-index:1; width:10px; height:16px; border-radius:4px; } .story { display:flex; flex-direction:column; align-items:center; gap:4px; text-align:center; } .story .tag { font-size:12px; font-weight:800; letter-spacing:1px; color:#6633d1; } .story b { font-family:"Baloo 2"; font-size:26px; } .story span:last-child { font-weight:700; color:#76603f; }' }),
}

function softScreen(accent, { line, sub, title, body, actions, mood = 'sleepy', glow = 0.15, color = GLOW[1] }) {
  return shell(accent, `
    ${sky({ line, sub, mood, glow, beeW: 240, height: 470, color })}
    <div class="content"><h1>${title}</h1><p>${body}</p><div class="push"></div></div>
    ${cta(...actions)}`)
}

const E = {
  E1: () => softScreen(STRONTIUM, { line: 'Oops, that code went stale.', title: 'Let’s get you a fresh one', body: 'Codes last 10 minutes. We’ll send a new one to the same e-mail.', actions: [primary('Send a new code'), ghost('Change e-mail')] }),
  E2: () => softScreen(SODIUM, { line: 'No signal here.', sub: 'Your answers are safe with me.', mood: 'calm', glow: 0.3, color: GLOW[3], title: 'Saved on this phone', body: 'I’ll send it the moment you’re back online. Nothing is lost.', actions: [primary('OK', true)] }),
  E3: () => softScreen(XENON, { line: 'Bonus check-in!', mood: 'wink', glow: 0.4, color: GLOW[3], title: 'Saved as extra', body: 'It’s outside the 08–20 window or a second entry. It still counts for your pattern, just not for today’s slot.', actions: [primary('Back to today')] }),
  E4: () => softScreen(BARIUM, { line: 'Still learning you!', sub: 'Two more check-ins.', mood: 'calm', glow: 0.4, color: GLOW[3], title: 'Not enough glow yet', body: 'Until your pattern shows, I’ll suggest the morning.', actions: [primary('Got it')] }),
  E5: () => softScreen(XENON, { line: 'Welcome back!', mood: 'happy', glow: 0.6, color: GLOW[5], title: 'Pick up where you left off', body: 'Your consent is saved. Only the five well-being questions start again: about a minute.', actions: [primary('Continue')] }),
  E6: () => softScreen(XENON, { line: 'No nudges? No problem.', mood: 'calm', glow: 0.4, color: GLOW[3], title: 'I’ll e-mail you instead', body: 'On check-in days you get a link at 10:00 and 16:00.', actions: [primary('Continue to check-in')] }),
  E7: () => softScreen(STRONTIUM, { line: 'Something’s blocking me.', title: 'Your network blocks ionie', body: 'Work and campus networks sometimes block new sites. Try mobile data. Your data is safe either way.', actions: [primary('Try again'), ghost('Help')] }),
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

const BUILDER = { ...A, ...B, ...C, ...E, ...K }

mkdirSync(OUT, { recursive: true })
let count = 0
const all = [...screens.filter((x) => PHONE_SCREENS.has(x.id)), ...SKELETONS.map(([id, title]) => ({ id, title }))]
for (const s of all) {
  const html = s.id === 'B1' ? lockScreen() : BUILDER[s.id](s)
  writeFileSync(new URL(`${s.id}-${slug(s.title)}.html`, OUT), html)
  count++
}
console.log(`${count} mockup HTML files in ${OUT.pathname}`)

function lockScreen() {
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Nunito:wght@600;800&display=swap" rel="stylesheet">
<style>
  body { margin:0; width:402px; height:874px; overflow:hidden; position:relative; background:radial-gradient(circle at 50% 30%, #4a3216 0%, #1e1409 70%); font-family:'Nunito',sans-serif; color:#fff8e7; display:flex; flex-direction:column; }
  .status { display:flex; justify-content:space-between; padding:16px 30px 0; font-weight:800; font-size:15px; }
  .island { position:absolute; top:11px; left:50%; transform:translateX(-50%); width:125px; height:36px; background:#000; border-radius:20px; }
  .clock { text-align:center; margin-top:58px; font-family:'Baloo 2',sans-serif; font-size:92px; font-weight:800; line-height:1; }
  .date { text-align:center; font-size:18px; font-weight:600; opacity:.85; margin-top:4px; }
  .notif { margin:auto 14px 0; background:rgba(255,248,231,.16); border-radius:26px; padding:16px; backdrop-filter:blur(10px); display:flex; gap:12px; align-items:center; }
  .notif .icon { width:48px; height:48px; border-radius:13px; background:#fff8e7; flex-shrink:0; display:flex; align-items:center; justify-content:center; overflow:hidden; }
  .notif .head { display:flex; font-size:14px; font-weight:800; } .notif .time { margin-left:auto; opacity:.6; font-weight:600; }
  .notif .body { font-size:16px; font-weight:800; margin-top:2px; } .notif .sub { font-size:14px; font-weight:600; opacity:.8; }
  .bigbee { position:absolute; right:-40px; top:300px; transform:rotate(-14deg); opacity:.95; }
  .tools { display:flex; justify-content:space-between; padding:20px 44px 0; } .tools span { width:50px; height:50px; border-radius:25px; background:rgba(255,248,231,.16); }
  .home { margin:16px auto 8px; width:134px; height:5px; border-radius:3px; background:#fff8e7; opacity:.85; }
</style></head><body>
<div class="status"><span></span><span>▮▮▮ ⌁ ▰</span></div><div class="island"></div>
<div class="clock">10:00</div>
<div class="date">Monday, 23 November</div>
<div class="bigbee">${beeSvg(220, { mood: 'talk', glow: 0.9, shadow: false, flip: true })}</div>
<div class="notif">
  <span class="icon">${beeSvg(52, { mood: 'happy', glow: 0, shadow: false })}</span>
  <div style="flex:1"><div class="head">ionie <span class="time">now</span></div>
  <div class="body">Bzz! How charged are you?</div>
  <div class="sub">15-second check-in</div></div>
</div>
<div class="tools"><span></span><span></span></div>
<div class="home"></div>
</body></html>`
}
