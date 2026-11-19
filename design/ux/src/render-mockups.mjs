// Renders every phone-shaped screen from src/spec.js as a self-contained HTML mockup
// (402 x 874 CSS px = 1206 x 2622 at 3x, iPhone 18 Pro portrait) into ../mockups/src/.
// Screenshot each file at deviceScaleFactor 3, then wrap with frames-cli for the bezel.
import { mkdirSync, writeFileSync } from 'node:fs'
import { screens } from './spec.js'

const OUT = new URL('../mockups/src/', import.meta.url)
const PHONE_SCREENS = new Set(
  screens.filter((s) => !['E8', 'F1', 'F2', 'F3', 'F4'].includes(s.id)).map((s) => s.id),
)
/** Filled setup-progress units on onboarding screens (truthful counts, no endowed unit). */
const SETUP_DONE = { A1: 0, A2: 1, A3: 2, A4: 2, A5: 5 }

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

const status = (dark) => `
  <div class="status${dark ? ' dark' : ''}">
    <span>9:41</span>
    <span class="icons">▮▮▮ ⌁ ▰</span>
  </div>
  <div class="island"></div>`

const setupStrip = (done) => `
  <div class="units">${Array.from({ length: 10 }, (_, i) => `<span class="unit${i < done ? ' on' : ''}"></span>`).join('')}</div>`

const itemsHtml = (items) => items.map((it) => {
  switch (it.kind) {
    case 'text': return it.big ? `<h1>${esc(it.text)}</h1>` : `<p>${esc(it.text)}</p>`
    case 'field': return `<div class="field">${esc(it.text)}</div>`
    case 'primary': return `<div class="primary">${esc(it.text)}</div>`
    case 'btn': return `<div class="btn">${esc(it.text)}</div>`
    case 'row': return `<div class="row">${esc(it.text)}</div>`
    case 'quote': return `<div class="quote">${esc(it.text)}</div>`
    case 'banner': return `<div class="banner">${esc(it.text)}</div>`
    case 'toggle': return `<div class="toggle"><span class="box"></span>${esc(it.text)}</div>`
    case 'load': return `<div class="load">${esc(it.text)}</div>`
    default: return ''
  }
}).join('\n')

const tabsHtml = (active) => `
  <div class="tabbar">
    <span class="tab${active === 'Today' ? ' on' : ''}">Today</span>
    <span class="tab${active === 'Profile' ? ' on' : ''}">Profile</span>
  </div>
  <div class="home"></div>`

function lockScreen(s) {
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Nunito:wght@600;800&display=swap" rel="stylesheet">
<style>
  body { margin:0; width:402px; height:874px; overflow:hidden; background:#0b0b10; font-family:'Nunito',sans-serif; color:#fff; display:flex; flex-direction:column; }
  .status { display:flex; justify-content:space-between; padding:16px 26px 0; font-weight:800; font-size:15px; }
  .island { position:absolute; top:11px; left:50%; transform:translateX(-50%); width:125px; height:36px; background:#000; border-radius:20px; border:1px solid #1c1c22; }
  .clock { text-align:center; margin-top:70px; font-family:'Baloo 2',sans-serif; font-size:80px; font-weight:800; line-height:1; }
  .date { text-align:center; font-size:17px; font-weight:600; opacity:.85; margin-top:6px; }
  .notif { margin:52px 16px 0; background:rgba(255,255,255,.14); border-radius:22px; padding:14px 16px; backdrop-filter:blur(10px); }
  .notif .head { display:flex; align-items:center; gap:8px; font-size:13px; font-weight:800; }
  .notif .dot { width:22px; height:22px; border-radius:6px; background:#ffb81c; color:#3b2817; display:flex; align-items:center; justify-content:center; font-size:12px; font-family:'Baloo 2',sans-serif; }
  .notif .body { margin-top:8px; font-size:15px; line-height:1.35; }
  .notif .time { margin-left:auto; opacity:.6; font-weight:600; }
  .home { margin-top:auto; margin-bottom:8px; width:134px; height:5px; border-radius:3px; background:#fff; opacity:.85; align-self:center; }
</style></head><body>
${status(true)}
<div class="clock">10:00</div>
<div class="date">Monday, 23 November</div>
<div class="notif">
  <div class="head"><span class="dot">i</span> ionie <span class="time">now</span></div>
  <div class="body">${esc(s.items.find((i) => i.kind === 'banner')?.text ?? '')}</div>
</div>
<div class="home"></div>
</body></html>`
}

function appScreen(s) {
  const done = SETUP_DONE[s.id]
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Nunito:wght@600;700;800&display=swap" rel="stylesheet">
<style>
  body { margin:0; width:402px; height:874px; overflow:hidden; background:#fff8e7; font-family:'Nunito',sans-serif; color:#3b2817; display:flex; flex-direction:column; }
  .status { display:flex; justify-content:space-between; padding:14px 26px 0; font-weight:800; font-size:15px; color:#3b2817; }
  .island { position:absolute; top:11px; left:50%; transform:translateX(-50%); width:125px; height:36px; background:#000; border-radius:20px; }
  .content { flex:1; display:flex; flex-direction:column; gap:14px; padding:14px 20px 0; }
  h1 { font-family:'Baloo 2',sans-serif; font-size:30px; font-weight:800; margin:0; }
  h1.back:before { content:'\\2190  '; font-size:22px; color:#76603f; }
  p { margin:0; font-size:16px; font-weight:600; color:#76603f; }
  .units { display:flex; gap:5px; }
  .unit { width:30px; height:10px; border-radius:6px; border:2px solid #3b2817; background:#fff; }
  .unit.on { background:#ffb81c; }
  .field { min-height:50px; background:#fff; border:2px solid #f0e4c8; border-radius:14px; display:flex; align-items:center; padding:0 16px; font-size:16px; color:#76603f; font-weight:600; }
  .primary { min-height:56px; background:#ffb81c; border-bottom:5px solid #d98c00; border-radius:18px; display:flex; align-items:center; justify-content:center; font-size:18px; font-weight:800; color:#3b2817; }
  .btn { min-height:56px; background:#fff; border:2px solid #f0e4c8; border-radius:18px; display:flex; align-items:center; justify-content:center; font-size:18px; font-weight:800; color:#3b2817; }
  .row { background:#fff; border:2px solid #f0e4c8; border-radius:14px; padding:12px 14px; font-size:15px; font-weight:700; line-height:1.35; }
  .quote { background:#fff9db; border:2px dashed #d9a441; border-radius:14px; padding:12px 14px; font-size:15px; font-weight:600; line-height:1.35; }
  .banner { background:#f1f3f5; border-radius:14px; padding:12px 14px; font-size:15px; font-weight:700; line-height:1.35; }
  .toggle { display:flex; align-items:center; gap:12px; font-size:16px; font-weight:700; min-height:44px; }
  .toggle .box { width:26px; height:26px; border:3px solid #3b2817; border-radius:8px; background:#fff; }
  .load { background:repeating-linear-gradient(45deg,#f0e4c8,#f0e4c8 8px,#fff8e7 8px,#fff8e7 16px); border:2px solid #f0e4c8; border-radius:14px; padding:26px 14px; text-align:center; font-size:14px; font-weight:700; color:#76603f; }
  .tabbar { margin-top:auto; display:flex; gap:10px; padding:10px 20px 6px; }
  .tab { flex:1; text-align:center; padding:12px 0; border-radius:14px; font-weight:800; font-size:16px; background:transparent; color:#76603f; }
  .tab.on { background:#ffb81c; color:#3b2817; }
  .home { margin:4px auto 10px; width:134px; height:5px; border-radius:3px; background:#3b2817; opacity:.8; }
</style></head><body>
${status(false)}
<div class="content">
${done !== undefined ? setupStrip(done) : ''}
<h1 class="${s.back ? 'back' : ''}">${esc(s.title)}</h1>
${itemsHtml(s.items.filter((i) => i.kind !== 'tabs'))}
</div>
${s.tabs ? tabsHtml(s.tabs) : '<div class="home"></div>'}
</body></html>`
}

mkdirSync(OUT, { recursive: true })
let count = 0
for (const s of screens.filter((x) => PHONE_SCREENS.has(x.id))) {
  const html = s.id === 'B1' ? lockScreen(s) : appScreen(s)
  writeFileSync(new URL(`${s.id}-${slug(s.title)}.html`, OUT), html)
  count++
}
console.log(`${count} mockup HTML files in ${OUT.pathname}`)
