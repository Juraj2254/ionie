// Renders every phone-shaped screen from src/spec.js as a self-contained HTML mockup
// (402 x 874 CSS px = 1206 x 2622 at 3x, iPhone 18 Pro portrait) into ../mockups/src/.
// Product-first direction (Juraj, 19 Nov 2026): playful, mascot on key moments, one brand
// accent per section (xenon onboarding, sodium energy, barium task, potassium summary,
// strontium errors only). Research items stay Croatian-verbatim placeholders, secondary.
import { mkdirSync, writeFileSync } from 'node:fs'
import { screens } from './spec.js'

const OUT = new URL('../mockups/src/', import.meta.url)
const PHONE_SCREENS = new Set(
  screens.filter((s) => !['E8', 'F1', 'F2', 'F3', 'F4'].includes(s.id)).map((s) => s.id),
)
/** Filled setup-progress units on onboarding screens (truthful counts, no endowed unit). */
const SETUP_DONE = { A1: 0, A2: 1, A3: 2, A4: 2, A5: 5 }
/** Brand accent per screen: [face, lip, tint] (text is white on xenon/potassium/barium lip). */
const ACCENT = {
  A1: ['#1670d4', '#0f57ad', '#dcebff'], A2: ['#1670d4', '#0f57ad', '#dcebff'],
  A3: ['#1670d4', '#0f57ad', '#dcebff'], A4: ['#1670d4', '#0f57ad', '#dcebff'],
  A5: ['#1670d4', '#0f57ad', '#dcebff'], A6: ['#1670d4', '#0f57ad', '#dcebff'],
  B2: ['#ffb81c', '#d98c00', '#ffedc2'], B3: ['#1f7f36', '#1f7f36', '#ddf5e2'],
  B4: ['#1f7f36', '#1f7f36', '#ddf5e2'], B5: ['#1f7f36', '#1f7f36', '#ddf5e2'],
  C1: ['#8550f2', '#6633d1', '#ede4ff'], C2: ['#8550f2', '#6633d1', '#ede4ff'],
  C3: ['#8550f2', '#6633d1', '#ede4ff'], C4: ['#8550f2', '#6633d1', '#ede4ff'],
  C5: ['#8550f2', '#6633d1', '#ede4ff'],
}
const GLOW = ['#fff4d6', '#ffe9a8', '#ffdc75', '#ffcd47', '#ffc229', '#ffb81c', '#ffb81c']

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

/** The mascot: a round charged particle with one tilted orbit and an electron. */
function mascot(size, glow = 1) {
  const r = size / 2
  const halo = r * (1.6 + 1.6 * glow)
  const eye = (dx) => `
    <ellipse cx="${r + dx * r}" cy="${r - 0.08 * r}" rx="${r * 0.12}" ry="${r * 0.18}" fill="#3b2817"/>
    <circle cx="${r + dx * r + r * 0.04}" cy="${r - 0.08 * r - r * 0.07}" r="${r * 0.045}" fill="#fff"/>`
  return `
  <svg width="${size * 2.4}" height="${size * 2.4}" viewBox="0 0 ${size * 2.4} ${size * 2.4}" style="display:block">
    <defs>
      <radialGradient id="halo"><stop offset="0%" stop-color="#ffb81c" stop-opacity="${0.55 * glow}"/>
      <stop offset="70%" stop-color="#ffb81c" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="${size * 1.2}" cy="${size * 1.2}" r="${halo}" fill="url(#halo)"/>
    <g transform="translate(${size * 0.7}, ${size * 0.7})">
      <g transform="rotate(-18 ${r} ${r})">
        <ellipse cx="${r}" cy="${r + r * 0.05}" rx="${r * 1.75}" ry="${r * 0.6}" fill="none" stroke="#d98c00" stroke-width="${r * 0.11}"/>
        <circle cx="${r + r * 1.75 * Math.cos(-0.7)}" cy="${r + r * 0.05 - r * 0.6 * Math.sin(-0.7)}" r="${r * 0.17}" fill="#ffb81c" stroke="#d98c00" stroke-width="${r * 0.04}"/>
      </g>
      <circle cx="${r}" cy="${r}" r="${r}" fill="#ffb81c" stroke="#d98c00" stroke-width="${r * 0.06}"/>
      ${eye(-0.33)}${eye(0.33)}
      <path d="M ${r - r * 0.32} ${r + r * 0.2} Q ${r} ${r + 0.42 * r} ${r + r * 0.32} ${r + r * 0.2}"
        fill="none" stroke="#3b2817" stroke-width="${r * 0.1}" stroke-linecap="round"/>
    </g>
  </svg>`
}

const status = (dark) => `
  <div class="status${dark ? ' dark' : ''}"><span>9:41</span><span>▮▮▮ ⌁ ▰</span></div>
  <div class="island"></div>`

const shell = (accent, body, extraCss = '') => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Nunito:wght@600;700;800&display=swap" rel="stylesheet">
<style>
  :root { --face:${accent[0]}; --lip:${accent[1]}; --tint:${accent[2]}; }
  body { margin:0; width:402px; height:874px; overflow:hidden; background:#fff8e7; font-family:'Nunito',sans-serif; color:#3b2817; display:flex; flex-direction:column; }
  .status { display:flex; justify-content:space-between; padding:14px 26px 0; font-weight:800; font-size:15px; color:#3b2817; }
  .island { position:absolute; top:11px; left:50%; transform:translateX(-50%); width:125px; height:36px; background:#000; border-radius:20px; }
  .content { flex:1; display:flex; flex-direction:column; padding:10px 22px 0; gap:14px; }
  h1 { font-family:'Baloo 2',sans-serif; font-size:28px; font-weight:800; margin:0; line-height:1.15; }
  h1.back:before { content:'\\2190  '; font-size:20px; color:#76603f; }
  p { margin:0; font-size:15px; font-weight:600; color:#76603f; line-height:1.35; }
  .strip { display:flex; gap:5px; align-items:center; }
  .unit { width:28px; height:10px; border-radius:6px; border:2px solid #3b2817; background:#fff; }
  .unit.on { background:var(--face); border-color:var(--lip); }
  .left { font-size:13px; font-weight:800; color:#76603f; margin-left:6px; }
  .primary { min-height:58px; background:var(--face); border-bottom:6px solid var(--lip); border-radius:20px; display:flex; align-items:center; justify-content:center; font-size:19px; font-weight:800; color:#fff; }
  .primary.sodium { color:#3b2817; }
  .btn { min-height:56px; background:#fff; border:2px solid #f0e4c8; border-radius:20px; display:flex; align-items:center; justify-content:center; font-size:17px; font-weight:800; color:#3b2817; }
  .field { min-height:54px; background:#fff; border:2px solid #f0e4c8; border-radius:16px; display:flex; align-items:center; padding:0 16px; font-size:16px; color:#76603f; font-weight:600; }
  .research { background:#fff9db; border:2px dashed #d9a441; border-radius:18px; padding:14px 16px; font-size:15px; font-weight:600; line-height:1.4; }
  .research .hr { display:inline-block; background:#d9a441; color:#3b2817; font-weight:800; font-size:11px; padding:2px 8px; border-radius:8px; margin-bottom:6px; }
  .dots { display:flex; justify-content:space-between; }
  .dot { width:48px; height:48px; border-radius:24px; border:2px solid #f0e4c8; background:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:17px; }
  .ends { display:flex; justify-content:space-between; font-size:12px; font-weight:700; color:#76603f; }
  .tabbar { margin-top:auto; display:flex; gap:10px; padding:10px 22px 6px; }
  .tab { flex:1; text-align:center; padding:12px 0; border-radius:16px; font-weight:800; font-size:16px; color:#76603f; }
  .tab.on { background:var(--face); color:#fff; }
  .home { margin:4px auto 10px; width:134px; height:5px; border-radius:3px; background:#3b2817; opacity:.8; }
  .hero { display:flex; flex-direction:column; align-items:center; text-align:center; gap:8px; }
  ${extraCss}
</style></head><body>
${status(false)}
<div class="content">
${body}
</div>
<div class="home"></div>
</body></html>`

const withStrip = (s, done, extra = '') => {
  const left = 10 - done
  return `<div class="strip">${Array.from({ length: 10 }, (_, i) => `<span class="unit${i < done ? ' on' : ''}"></span>`).join('')}
    <span class="left">${left === 0 ? 'setup complete' : left <= 3 ? `${left} left` : `${done} of 10`}</span></div>${extra}`
}

const A = {
  A1: (s) => shell(ACCENT.A1, `
    <div class="hero">${mascot(110, 0.9)}<h1>ionie</h1><p>Find when you glow.<br>Two 15-second check-ins a day.</p></div>
    <div class="field">you@email.com</div>
    <div class="primary">Send my code</div>`,
    '.hero { margin-top:30px; } .hero h1 { font-size:40px; } .hero p { margin-top:2px; }'),
  A2: (s) => shell(ACCENT.A2, `
    ${withStrip(s, 1)}
    <h1>Check your inbox</h1>
    <p>We sent a 6-digit code to you@email.com</p>
    <div class="codeboxes">${'<span class="cb"></span>'.repeat(6)}</div>
    <div class="primary">Verify</div>
    <div class="btn">Send a new code</div>`,
    '.codeboxes { display:flex; gap:8px; justify-content:center; margin:8px 0; } .cb { width:44px; height:56px; border-radius:12px; border:2px solid #f0e4c8; background:#fff; }'),
  A3: (s) => shell(ACCENT.A3, `
    ${withStrip(s, 2)}
    <h1 class="back">Almost there</h1>
    <div class="research"><span class="hr">CROATIAN · VERBATIM</span><br>Consent summary — 3 short points about the 17-day study.<br><small>Croatian, verbatim — Juraj</small></div>
    <div class="check"><span class="box"></span>I'm 18 or older</div>
    <div class="check"><span class="box on"></span>I consent to the study</div>
    <div class="primary">Let's go</div>`,
    '.check { display:flex; align-items:center; gap:12px; font-size:16px; font-weight:800; min-height:44px; } .check .box { width:26px; height:26px; border:3px solid #3b2817; border-radius:9px; background:#fff; } .check .box.on { background:#1670d4; border-color:#0f57ad; }'),
  A4: (s) => shell(ACCENT.A4, `
    ${withStrip(s, 2)}
    <h1 class="back">About you</h1>
    <p>Three taps. That's it.</p>
    ${chipsRow('Age', ['18–20', '21–24', '25–28'])}
    ${chipsRow('Role', ['Student', 'Marketer'])}
    ${chipsRow('Focus hours', ['Morning', 'Night'])}
    <div class="primary">Save</div>`,
    '.crow { display:flex; flex-direction:column; gap:8px; } .crow .lbl { font-weight:800; font-size:14px; color:#76603f; } .chips { display:flex; gap:8px; flex-wrap:wrap; } .chip { padding:10px 16px; border-radius:16px; border:2px solid #f0e4c8; background:#fff; font-weight:800; font-size:15px; } .chip.on { background:#1670d4; border-color:#0f57ad; color:#fff; }'),
  A5: (s) => shell(ACCENT.A5, `
    ${withStrip(s, 5)}
    <h1 class="back">How you've been</h1>
    <div class="research"><span class="hr">CROATIAN · VERBATIM</span><br>WHO-5 · item 1 of 5 — over the last two weeks.<br><small>Croatian, verbatim — Juraj</small></div>
    <div class="dots">${[0, 1, 2, 3, 4, 5].map((v) => `<span class="dot" style="background:${GLOW[Math.min(v * 1 + 1, 6)]}">${v}</span>`).join('')}</div>
    <div class="ends"><span>Never</span><span>All the time</span></div>
    <div class="primary">Continue</div>`),
  A6: (s) => shell(ACCENT.A6, `
    <div class="hero">${mascot(76, 0.6)}<h1>Two tiny check-ins</h1><p>A gentle nudge at 10:00 and 16:00.<br>Say no anytime — the app never nags.</p></div>
    <div class="primary">Turn on nudges</div>
    <div class="btn">Not now</div>`,
    '.hero { margin-top:26px; }'),
}

const chipsRow = (lbl, opts) => `<div class="crow"><span class="lbl">${lbl}</span><div class="chips">${opts.map((o, i) => `<span class="chip${i === 0 ? ' on' : ''}">${o}</span>`).join('')}</div></div>`

function scaleRow(label, sel) {
  return `<div><p style="font-weight:800;color:#3b2817;margin-bottom:8px">${label}</p>
  <div class="dots">${[1, 2, 3, 4, 5, 6, 7].map((v) => `<span class="dot${v === sel ? ' sel' : ''}" style="background:${GLOW[v - 1]}">${v}</span>`).join('')}</div>
  <div class="ends"><span>Drained</span><span>Fully rested</span></div></div>`
}

const B = {
  B2: (s) => shell(ACCENT.B2, `
    <h1>How's your energy <em style="font-style:normal;color:#d98c00">right now</em>?</h1>
    ${scaleRow('Mental', 6)}
    ${scaleRow('Physical', 4)}
    <div class="research"><span class="hr">CROATIAN · VERBATIM</span><br>Karolinska sleepiness 1–9 — on measurement days.<br><small>Croatian, verbatim — Juraj</small></div>
    <div class="primary sodium">Save · 15 seconds done</div>`,
    '.dot.sel { border:3px solid #3b2817; transform:scale(1.15); }'),
  B3: (s) => shell(ACCENT.B3, `
    <h1>Yesterday's slot — hit or miss?</h1>
    <p>Your task was: Q4 report.</p>
    <div class="big3"><div class="primary">Yes!</div><div class="btn">Partly</div><div class="btn">Nope</div></div>`,
    '.big3 { display:flex; flex-direction:column; gap:10px; }'),
  B4: (s) => shell(ACCENT.B4, `
    <h1>What matters most today?</h1>
    <p>One line. We'll find its best time slot.</p>
    <div class="field">e.g. Finish the Q4 report</div>
    <div class="primary">Find my slot</div>
    <div class="btn">Skip for today</div>`),
  B5: (s) => shell(ACCENT.B5, `
    <div class="hero">${mascot(84, 1.1)}<h1>Your slot is glowing</h1></div>
    <div class="slotcard">
      <span class="slotbig">Morning</span>
      <span class="slottime">09:00 – 12:00</span>
      <span class="slotwhy">Your mornings average 5.4 vs afternoons 4.1</span>
    </div>
    <div class="primary">Done — task scheduled</div>
    <div class="btn">+ Extra check-in</div>`,
    '.hero { margin-top:8px; } .slotcard { background:#ddf5e2; border:2px solid #1f7f36; border-radius:24px; padding:20px; display:flex; flex-direction:column; align-items:center; gap:6px; } .slotbig { font-family:\'Baloo 2\',sans-serif; font-size:34px; font-weight:800; color:#1f7f36; } .slottime { font-weight:800; font-size:20px; } .slotwhy { font-size:13px; font-weight:700; color:#76603f; }'),
}

function energyBars() {
  const bar = (lbl, val, w) => `<div class="brow"><span class="blbl">${lbl}</span>
    <span class="btrack"><span class="bfill" style="width:${w}%;background:${val >= 5 ? '#ffb81c' : '#ffcd47'}"></span></span>
    <span class="bval">${val}</span></div>`
  return bar('Morning', 5.4, 77) + bar('Afternoon', 4.1, 59)
}

function honeycomb() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const vals = [6, 5, 4, 3, 5, 6, 5, 4, 3, 3, 4, 5, 4, 3]
  const hexes = days.map((d, i) => `<div class="hcol"><span class="hex" style="background:${GLOW[vals[i] - 1]}">${vals[i]}</span>
    <span class="hex low" style="background:${GLOW[vals[i + 7] - 1]}">${vals[i + 7]}</span><span class="hd">${d}</span></div>`).join('')
  return `<div class="hgrid">${hexes}</div>`
}

const C = {
  C1: (s) => shell(ACCENT.C1, `
    <h1>Your energy pattern</h1>
    <p>Your own check-ins, no guesswork.</p>
    ${energyBars()}
    <div class="primary">See my week</div>
    <div class="tabbar"><span class="tab">Today</span><span class="tab on">Profile</span></div>`,
    '.brow { display:flex; align-items:center; gap:10px; } .blbl { width:86px; font-weight:800; } .btrack { flex:1; height:18px; border-radius:10px; background:#fff; border:2px solid #f0e4c8; overflow:hidden; } .bfill { display:block; height:100%; } .bval { font-weight:800; width:34px; text-align:right; }'),
  C2: (s) => shell(ACCENT.C2, `
    <h1 class="back">Your week in colour</h1>
    <p>Each hex is one check-in. Brighter = more energy.</p>
    ${honeycomb()}
    <div class="lowdays"><span>▼</span> Lowest energy: Wed & Fri afternoons</div>
    <div class="primary">Back to today</div>`,
    '.hgrid { display:flex; gap:6px; justify-content:center; margin:6px 0; } .hcol { display:flex; flex-direction:column; align-items:center; gap:3px; } .hex { width:40px; height:44px; clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:15px; color:#3b2817; border-radius:0; } .hex.low { opacity:.85; } .hd { font-size:11px; font-weight:800; color:#76603f; margin-top:2px; } .lowdays { background:#ede4ff; border:2px solid #8550f2; border-radius:16px; padding:12px 16px; font-weight:800; font-size:15px; }'),
  C3: (s) => shell(ACCENT.C3, `
    ${withStrip(s, 10)}
    <h1 class="back">One last look back</h1>
    <div class="research"><span class="hr">CROATIAN · VERBATIM</span><br>WHO-5 final · item 1 of 5.<br><small>Croatian, verbatim — Juraj</small></div>
    <div class="dots">${[0, 1, 2, 3, 4, 5].map((v) => `<span class="dot" style="background:${GLOW[Math.min(v + 1, 6)]}">${v}</span>`).join('')}</div>
    <div class="ends"><span>Never</span><span>All the time</span></div>
    <div class="primary">Save final answers</div>`),
  C4: (s) => shell(ACCENT.C4, `
    <h1 class="back">How did it feel?</h1>
    ${chipsRow('Useful', ['1', '2', '3', '4', '5', '6', '7'])}
    ${chipsRow('Easy', ['1', '2', '3', '4', '5', '6', '7'])}
    ${chipsRow('Keep using it?', ['1', '2', '3', '4', '5', '6', '7'])}
    <div class="field">Anything else? (optional)</div>
    <div class="primary">Finish</div>`,
    '.chip { padding:8px 12px; font-size:14px; }'),
  C5: (s) => shell(ACCENT.C5, `
    <div class="hero">${mascot(96, 1.2)}<h1>You did it!</h1><p>17 days of your energy, mapped.<br>The study is complete — thank you.</p></div>
    <div class="donestory">Your story: you're a morning glower.<br>Mornings beat afternoons 5.4 vs 4.1.</div>
    <div class="btn">What's next for ionie</div>`,
    '.hero { margin-top:22px; } .donestory { background:#ede4ff; border:2px solid #8550f2; border-radius:20px; padding:16px; font-weight:800; font-size:16px; line-height:1.4; text-align:center; }'),
}

function errorScreen(s, title, body) {
  return shell(['#d93a31', '#a82820', '#ffe1de'], `
    <div class="hero" style="margin-top:20px">${mascot(64, 0.15)}
    <h1>${title}</h1><p>${body}</p></div>
    <div class="primary" style="background:#d93a31;border-bottom-color:#a82820">Try again</div>
    <div class="btn">Back</div>`)
}

const E = {
  E1: () => errorScreen('E1', 'Code expired', 'No worries — codes are shy. We can send a fresh one to the same e-mail.'),
  E2: () => errorScreen('E2', 'Couldn\u2019t reach the cloud', 'Your answers are safe on this phone. We\u2019ll retry the moment you\u2019re back online.'),
  E3: () => shell(['#1670d4', '#0f57ad', '#dcebff'], `
    <div class="hero" style="margin-top:20px">${mascot(64, 0.4)}<h1>Saved as a bonus</h1><p>Outside the 08–20 window or a second entry — it still counts for your story, just not for today's slot.</p></div>
    <div class="primary">Back to today</div>`),
  E4: () => shell(['#1670d4', '#0f57ad', '#dcebff'], `
    <div class="hero" style="margin-top:20px">${mascot(64, 0.4)}<h1>Not enough glow yet</h1><p>Two more check-ins and your slot appears. Until then we'll suggest mornings.</p></div>
    <div class="primary">Got it</div>`),
  E5: () => errorScreen('E5', 'Let\u2019s pick up where you left off', 'Your consent and answers are saved. Just the well-being section restarts — 2 minutes, 5 quick taps.'),
  E6: () => shell(['#1670d4', '#0f57ad', '#dcebff'], `
    <div class="hero" style="margin-top:20px">${mascot(64, 0.4)}<h1>Nudges are off</h1><p>All good. On study days we\u2019ll e-mail you the 10:00 and 16:00 check-in links instead.</p></div>
    <div class="primary">Continue to check-in</div>`),
  E7: () => errorScreen('E7', 'ionie is out of reach', 'Corporate or campus networks sometimes block new domains. Try mobile data — your data is safe either way.'),
}

const BUILDER = { ...A, ...B, ...C, ...E }

mkdirSync(OUT, { recursive: true })
let count = 0
for (const s of screens.filter((x) => PHONE_SCREENS.has(x.id))) {
  const html = s.id === 'B1' ? lockScreen(s) : (BUILDER[s.id] ?? (() => shell(ACCENT.B2, `<h1>${esc(s.title)}</h1>`)))(s)
  writeFileSync(new URL(`${s.id}-${slug(s.title)}.html`, OUT), html)
  count++
}
console.log(`${count} mockup HTML files in ${OUT.pathname}`)

function lockScreen(s) {
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Nunito:wght@600;800&display=swap" rel="stylesheet">
<style>
  body { margin:0; width:402px; height:874px; overflow:hidden; background:#1e1409; font-family:'Nunito',sans-serif; color:#fff8e7; display:flex; flex-direction:column; }
  .status { display:flex; justify-content:space-between; padding:16px 26px 0; font-weight:800; font-size:15px; }
  .island { position:absolute; top:11px; left:50%; transform:translateX(-50%); width:125px; height:36px; background:#000; border-radius:20px; border:1px solid #3b2817; }
  .clock { text-align:center; margin-top:64px; font-family:'Baloo 2',sans-serif; font-size:82px; font-weight:800; line-height:1; }
  .date { text-align:center; font-size:17px; font-weight:600; opacity:.85; margin-top:6px; }
  .notif { margin:46px 16px 0; background:rgba(255,248,231,.12); border-radius:24px; padding:16px; backdrop-filter:blur(8px); }
  .notif .head { display:flex; align-items:center; gap:8px; font-size:13px; font-weight:800; }
  .notif .dot { width:26px; height:26px; border-radius:8px; background:#ffb81c; overflow:hidden; }
  .notif .body { margin-top:10px; font-family:'Baloo 2',sans-serif; font-size:19px; font-weight:800; }
  .notif .sub { font-size:14px; font-weight:600; opacity:.75; margin-top:4px; }
  .notif .time { margin-left:auto; opacity:.6; font-weight:600; }
  .home { margin-top:auto; margin-bottom:8px; width:134px; height:5px; border-radius:3px; background:#fff8e7; opacity:.85; align-self:center; }
</style></head><body>
${status(true)}
<div class="clock">10:00</div>
<div class="date">Monday, 23 November</div>
<div class="notif">
  <div class="head"><span class="dot"><svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="11" fill="#ffb81c" stroke="#d98c00" stroke-width="1.5"/><ellipse cx="9.5" cy="12" rx="1.4" ry="2.1" fill="#3b2817"/><ellipse cx="16.5" cy="12" rx="1.4" ry="2.1" fill="#3b2817"/><path d="M 9.5 16.5 Q 13 18.8 16.5 16.5" fill="none" stroke="#3b2817" stroke-width="1.4" stroke-linecap="round"/></svg></span> ionie <span class="time">now</span></div>
  <div class="body">How's your energy?</div>
  <div class="sub">A 15-second check-in · brighter days start here</div>
</div>
<div class="home"></div>
</body></html>`
}
