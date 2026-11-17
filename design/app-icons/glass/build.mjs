// Glass icons and widgets for ionie. Run: node design/app-icons/glass/build.mjs
//   ios/<id>.svg      1024 × 1024, opaque, full bleed (the system cuts the corners)
//   preview.html      icons, home screen, Lock Screen, widgets
//   anim.html         one icon driven by window.frame(t), for render.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { T, f, lin, filters, orb, svg, mode } from './glass.mjs';
import { ICONS } from './icons.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

// ── store exports ──
fs.mkdirSync(path.join(here, 'ios'), { recursive: true });
mode.fullBleed = true;
for (const icon of ICONS) fs.writeFileSync(path.join(here, 'ios', `${icon.id}.svg`), svg(1024, icon.draw('i')) + '\n');
mode.fullBleed = false;

let n = 0;
const icon = (ic, size) => svg(size, ic.draw(`${ic.id}${++n}`));
const byId = Object.fromEntries(ICONS.map(i => [i.id, i]));

// A glass particle on its own, for widgets.
const particle = (size, opts = {}) => {
	const p = `w${++n}`, o = orb(p, { cx: 50, cy: 50, r: 30, shadow: false, bloom: 0.5, ...opts });
	return svg(size, `<defs>${filters(p)}${o.defs}</defs>${o.body}`);
};

// ── widgets (sizes in points; iPhone 6.1": small 170 × 170, medium 364 × 170) ──
const HOURS = [7, 22];
const x = (h, w) => f(((h - HOURS[0]) / (HOURS[1] - HOURS[0])) * w);

const peakSmall = () => `
<div class="w s ember">
	<div class="lbl">Peak</div>
	<div class="big">10:00</div>
	<div class="sub">to 12:00</div>
	<svg class="bar" viewBox="0 0 138 14" width="138" height="14">
		<rect x="0" y="5" width="138" height="4" rx="2" fill="#fff" opacity=".14"/>
		<rect x="${x(10, 138)}" y="3" width="${x(12, 138) - x(10, 138)}" height="8" rx="4" fill="${T.sodium}" filter="drop-shadow(0 0 4px ${T.sodium})"/>
		<circle cx="${x(8.67, 138)}" cy="7" r="4" fill="#fff"/>
	</svg>
</div>`;

// Today's energy curve (illustrative values on the 1–7 scale).
const CURVE = [[7, 3], [8, 4], [9, 5.4], [10, 6.4], [11, 6.6], [12, 5.6], [13, 4.4], [14, 3.4], [15, 3.6], [16, 4.6], [17, 4.8], [18, 4], [20, 3], [22, 2.2]];
function curve(w, h) {
	const pts = CURVE.map(([hr, e]) => [x(hr, w), f(h - ((e - 1) / 6) * (h - 8) - 4)]);
	let d = `M${pts[0][0]} ${pts[0][1]}`;
	for (let i = 1; i < pts.length; i++) {
		const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = f((x0 + x1) / 2);
		d += ` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
	}
	return { d, area: `${d} L${w} ${h} L0 ${h} Z` };
}
const todayMedium = () => {
	const W = 220, H = 96, c = curve(W, H);
	return `
<div class="w m lilac">
	<div class="col">
		<div class="lbl dark">Today</div>
		${particle(64)}
		<div class="peakline"><b>10–12</b> peak</div>
	</div>
	<svg class="chart" viewBox="0 0 ${W} ${H + 18}" width="${W}" height="${H + 18}">
		${lin('area', [[0, T.potassium, 0.35], [1, T.potassium, 0]]).replace(/^/, '<defs>')}</defs>
		<rect x="${x(10, W)}" y="0" width="${x(12, W) - x(10, W)}" height="${H}" rx="8" fill="${T.sodium}" opacity=".28"/>
		<path d="${c.area}" fill="url(#area)"/>
		<path d="${c.d}" fill="none" stroke="${T.potassiumLip}" stroke-width="3" stroke-linecap="round"/>
		<line x1="${x(8.67, W)}" x2="${x(8.67, W)}" y1="4" y2="${H}" stroke="#3B2817" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="2 3"/>
		<circle cx="${x(8.67, W)}" cy="${H - ((4.9 - 1) / 6) * (H - 8) - 4}" r="5" fill="#fff" stroke="${T.potassiumLip}" stroke-width="2.5"/>
		${[8, 12, 16, 20].map(hr => `<text x="${x(hr, W)}" y="${H + 15}" text-anchor="middle">${hr}</text>`).join('')}
	</svg>
</div>`;
};

const checkinSmall = () => `
<div class="w s graphite">
	<div class="lbl">Energy now</div>
	<div class="dots">
		${T.glow.map((c, i) => `<span style="background:${c};box-shadow:0 0 ${i < 5 ? 0 : i === 5 ? 10 : 18}px ${T.sodium}">${i + 1}</span>`).join('')}
	</div>
</div>`;

const lockWidgets = () => `
<div class="lockrow">
	<div class="lw circ"><svg viewBox="0 0 64 64" width="64" height="64">
		<circle cx="32" cy="32" r="26" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="5"/>
		<path d="M32 6 A26 26 0 0 1 56.7 40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
		<text x="32" y="38" text-anchor="middle" class="lt">1:20</text></svg></div>
	<div class="lw rect"><div class="lr1">Peak 10:00–12:00</div>
		<svg viewBox="0 0 150 10" width="150" height="10"><rect y="3" width="150" height="4" rx="2" fill="#fff" opacity=".25"/><rect x="${x(10, 150)}" y="1" width="${x(12, 150) - x(10, 150)}" height="8" rx="4" fill="#fff"/><circle cx="${x(8.67, 150)}" cy="5" r="3.5" fill="#fff"/></svg></div>
</div>`;

// ── pages ──
const css = `
	* { box-sizing: border-box; margin: 0; }
	body { background: #000; color: #fff; font: 700 16px/1.3 var(--font-text); padding: 56px; width: 1600px; }
	h1 { font: 800 44px/1 var(--font-display); margin-bottom: 8px; }
	h2 { font: 800 26px/1 var(--font-display); margin: 56px 0 22px; color: #FFEDC2; }
	.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 36px 28px; }
	.cell { display: flex; gap: 22px; align-items: center; }
	.cell svg { flex: none; filter: drop-shadow(0 18px 30px rgba(0,0,0,.55)); }
	.cell h3 { font: 800 24px/1 var(--font-display); margin-bottom: 8px; }
	.cell p { font-size: 14px; color: #B9AE9A; }
	.phones { display: flex; gap: 48px; align-items: flex-start; }
	.phone { width: 393px; height: 852px; border-radius: 56px; padding: 62px 14px 0; position: relative; overflow: hidden; flex: none;
		background: radial-gradient(120% 70% at 80% 0%, #8550F2 0%, #3A1F8A 40%, #160B33 75%, #0A0618 100%); box-shadow: 0 0 0 10px #1c1c1e, 0 0 0 12px #3a3a3c; }
	.phone.lock { background: radial-gradient(90% 60% at 50% 100%, #FF9A2E 0%, #9C4A0E 35%, #2A1408 70%, #0C0704 100%); padding-top: 110px; text-align: center; }
	.home { display: grid; grid-template-columns: repeat(4, 1fr); gap: 22px 0; justify-items: center; }
	.home .span4 { grid-column: span 4; } .home .span2 { grid-column: span 2; }
	.app { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: #fff; }
	.app svg { filter: drop-shadow(0 6px 10px rgba(0,0,0,.45)); }
	.dock { position: absolute; left: 14px; right: 14px; bottom: 18px; height: 94px; border-radius: 34px; display: flex; justify-content: space-around; align-items: center;
		background: rgba(255,255,255,.14); backdrop-filter: blur(20px); box-shadow: inset 0 1px 0 rgba(255,255,255,.35); }
	.w { border-radius: 24px; padding: 16px; position: relative; overflow: hidden; box-shadow: inset 0 1px 0 rgba(255,255,255,.45), inset 0 -1px 0 rgba(255,255,255,.12), 0 10px 26px rgba(0,0,0,.4); }
	.w.s { width: 170px; height: 170px; } .w.m { width: 364px; height: 170px; display: flex; gap: 10px; align-items: stretch; }
	.w::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,0) 45%); pointer-events: none; }
	.ember { background: radial-gradient(90% 80% at 100% 100%, #E07A12 0%, #6B3207 45%, #1B1009 80%); }
	.lilac { background: linear-gradient(180deg, #FCFAFF 0%, #DCCBFF 55%, #B699FF 100%); color: #3B2817; }
	.graphite { background: linear-gradient(180deg, #44444C, #18181C); }
	.lbl { font: 900 12px/1 var(--font-text); letter-spacing: .08em; text-transform: uppercase; color: #FFEDC2; opacity: .9; }
	.lbl.dark { color: #6633D1; }
	.big { font: 800 44px/1 var(--font-display); margin-top: 12px; color: #FFB81C; text-shadow: 0 0 18px rgba(255,184,28,.55); }
	.sub { font-size: 15px; color: #FFEDC2; opacity: .85; margin-top: 2px; }
	.bar { position: absolute; left: 16px; bottom: 18px; }
	.col { display: flex; flex-direction: column; justify-content: space-between; width: 104px; }
	.peakline { font-size: 13px; color: #76603F; } .peakline b { font: 800 18px/1 var(--font-display); color: #3B2817; }
	.chart text { font: 800 11px var(--font-text); fill: #76603F; }
	.dots { display: flex; flex-wrap: wrap; gap: 10px 8px; margin: 18px auto 0; width: 144px; justify-content: center; }
	.dots span { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; color: #3B2817; font: 900 13px/1 var(--font-text);
		box-shadow: inset 0 1px 0 rgba(255,255,255,.8); }
	.clock { font: 800 96px/1 var(--font-display); letter-spacing: -2px; }
	.date { font-size: 18px; opacity: .85; margin-bottom: 12px; }
	.lockrow { display: flex; gap: 12px; justify-content: center; align-items: center; }
	.lw { background: rgba(255,255,255,.16); backdrop-filter: blur(16px); border-radius: 20px; display: grid; place-items: center; }
	.lw.circ { width: 72px; height: 72px; border-radius: 50%; } .lw.rect { width: 172px; height: 72px; padding: 10px 12px; gap: 8px; }
	.lt { font: 800 15px var(--font-display); fill: #fff; } .lr1 { font: 800 15px/1 var(--font-display); }
	.widgets { display: flex; gap: 24px; align-items: center; }
	.note { color: #B9AE9A; font-size: 14px; max-width: 980px; }
	.motion { display: flex; gap: 28px; align-items: center; }
	.motion svg { filter: drop-shadow(0 18px 30px rgba(0,0,0,.55)); }
`;

const homeApps = ['ember', 'lilac', 'orbit', 'switch', 'peak', 'levels', 'lilac', 'ember'];
const preview = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>ionie · glass icons and widgets</title>
<link rel="stylesheet" href="../../brand/tokens.css"><style>${css}</style></head><body>
<h1>ionie · glass icons and widgets</h1>
<p class="note">Exploration after Juraj's references (17 Nov 2026). The flat set in ../ stays the shipped icon until Juraj picks.</p>

<h2>Icons</h2>
<div class="grid">
${ICONS.map(ic => `<div class="cell">${icon(ic, 200)}<div><h3>${ic.name}</h3><p>${ic.idea}</p></div></div>`).join('')}
</div>

<h2>Small sizes</h2>
<div class="cell">${ICONS.map(ic => icon(ic, 60)).join('')}${ICONS.map(ic => icon(ic, 40)).join('')}${ICONS.map(ic => icon(ic, 29)).join('')}</div>

<h2>Home screen and Lock Screen</h2>
<div class="phones">
	<div class="phone"><div class="home">
		<div class="span4">${todayMedium()}</div>
		<div class="span2">${peakSmall()}</div><div class="span2">${checkinSmall()}</div>
		${homeApps.map((id, i) => `<div class="app">${icon(byId[id], 62)}<span>${i === 0 ? 'ionie' : byId[id].name.split(' ')[0]}</span></div>`).join('')}
	</div>
	<div class="dock">${['lilac', 'orbit', 'peak', 'switch'].map(id => icon(byId[id], 62)).join('')}</div></div>
	<div class="phone lock">
		<div class="date">Tuesday 17 November</div>
		<div class="clock">8:40</div>
		<div style="height:18px"></div>
		${lockWidgets()}
	</div>
	<div>
		<div class="widgets" style="flex-direction:column;align-items:flex-start;gap:24px">
			${todayMedium()}
			<div class="widgets">${peakSmall()}${checkinSmall()}</div>
		</div>
	</div>
</div>
</body></html>`;
fs.writeFileSync(path.join(here, 'preview.html'), preview.replace(/[ \t]+$/gm, ''));

// ── animation page: render.mjs calls frame(id, t) and screenshots #stage ──
const anim = `<!doctype html><html><head><meta charset="utf-8"><style>
	html, body { margin: 0; background: #000; } #stage { width: 1080px; height: 1080px; display: grid; place-items: center; }
	#stage svg { filter: drop-shadow(0 40px 60px rgba(0,0,0,.45)); }
</style></head><body><div id="stage"></div><script type="module">
	import { ICONS } from './icons.mjs';
	const byId = Object.fromEntries(ICONS.map(i => [i.id, i]));
	window.frame = (id, t, bg) => {
		document.getElementById('stage').style.background = bg;
		document.getElementById('stage').innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="620" height="620">' + byId[id].draw('a', t) + '</svg>';
		return true;
	};
	window.ready = true;
</script></body></html>`;
fs.writeFileSync(path.join(here, 'anim.html'), anim);

console.log('ok:', ICONS.length, 'icons →', here);
