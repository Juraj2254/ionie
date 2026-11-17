// Six glass icon concepts for ionie. Each returns the inner SVG for a 100 × 100 box.
// `t` (0…1) drives the idle loop; t = 0 is the still icon.
import { T, f, lin, rad, tile, orb, electron, sparkle, compose } from './glass.mjs';

const TAU = Math.PI * 2;
const ease = x => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));

// Idle motion shared by the particle icons: breathing squash, a glance to the side and one blink.
export function idle(t) {
	const s = Math.sin(TAU * t);
	const glance = ease((t - 0.18) / 0.1) - ease((t - 0.62) / 0.12);
	const blinkPhase = (t - 0.8) / 0.07;
	const blink = blinkPhase > 0 && blinkPhase < 1 ? Math.sin(Math.PI * blinkPhase) : 0;
	return { sx: 1 - 0.035 * s, sy: 1 + 0.045 * s, dy: -1.6 * s, look: [1.1 * glance, -0.25 * glance], blink };
}

// A tilted orbit around a particle: ring and electron split into the half behind and the half in front.
function orbit(p, { cx, cy, rx, ry, rot, a, er = 3.4, color = '#fff', ring = 0.85, key = 'o' }) {
	const r = rot * Math.PI / 180;
	const ex = rx * Math.cos(a), ey = ry * Math.sin(a);
	const x = cx + ex * Math.cos(r) - ey * Math.sin(r), y = cy + ex * Math.sin(r) + ey * Math.cos(r);
	const half = side => `<g transform="rotate(${rot} ${cx} ${cy})"><clipPath id="${p}-${key}${side}"><rect x="-50" y="${side === 'back' ? cy - 80 : cy}" width="200" height="80"/></clipPath>`
		+ `<g clip-path="url(#${p}-${key}${side})"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#fff" stroke-opacity="${f(ring * 0.4)}" stroke-width="5" filter="url(#${p}-b2)"/>`
		+ `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#fff" stroke-opacity="${f(side === 'back' ? ring * 0.5 : ring)}" stroke-width="2.2"/></g></g>`;
	const front = Math.sin(a) > 0;
	const e = electron(p, x, y, er, color);
	return { back: half('back') + (front ? '' : e), front: half('front') + (front ? e : '') };
}

export const ICONS = [
	{
		id: 'ember', name: 'Ember',
		idea: 'ionie glows in the dark. The particle is the light source, the tile only warms where it shines.',
		draw(p, t = 0) {
			const m = idle(t);
			const tl = tile(p, lin(`${p}-bg`, [[0, '#24170C'], [1, '#0C0805']])
				+ rad(`${p}-heat`, [[0, '#FF8A1C', 0.85], [0.45, '#B4500A', 0.35], [1, '#000', 0]], { cx: 0.85, cy: 1, r: 0.75 }), { rimTop: 0.45, rimBottom: 0.25 });
			return compose(p, tl, [
				`<rect width="100" height="100" fill="url(#${p}-heat)"/>`,
				orb(p, { cx: 50, cy: 52 + m.dy, r: 24, sx: m.sx, sy: m.sy, look: m.look, blink: m.blink, bloom: 0.7 }),
				electron(p, 76 + 3 * Math.cos(TAU * t), 25 + 3 * Math.sin(TAU * t), 3, T.sodiumTint),
			]);
		},
	},
	{
		id: 'lilac', name: 'Lilac flame',
		idea: 'Potassium burns lilac. A dark glass particle with white eyes; the sodium electron circles it. Closest to the video.',
		draw(p, t = 0) {
			const m = idle(t);
			const tl = tile(p, lin(`${p}-bg`, [[0, '#FCFAFF'], [0.45, '#CDB8FF'], [1, '#7A42F0']]), { rimTop: 1, rimBottom: 0.6, sheen: 0.35 });
			const o = orbit(p, { cx: 50, cy: 56 + m.dy, rx: 38, ry: 10, rot: -14, a: 0.5 + TAU * t, er: 3.6, color: T.sodium, ring: 0.9 });
			return compose(p, tl, [
				o.back,
				orb(p, { cx: 50, cy: 54 + m.dy, r: 25, sx: m.sx, sy: m.sy * 1.04, body: 'dark', look: m.look, blink: m.blink, bloom: 0 }),
				o.front,
			]);
		},
	},
	{
		id: 'orbit', name: 'Orbit',
		idea: 'Energy levels as one glass orbit. The electron sits on the front of the ring, the particle in the centre.',
		draw(p, t = 0) {
			const m = idle(t);
			const tl = tile(p, lin(`${p}-bg`, [[0, '#6CC0FF'], [0.45, '#1670D4'], [1, '#0A1F4D']], [1, 0, 0, 1]), { rimTop: 0.9, rimBottom: 0.35 });
			const o = orbit(p, { cx: 50, cy: 52, rx: 37, ry: 12.5, rot: -18, a: 0.55 + TAU * t });
			return compose(p, tl, [
				o.back,
				orb(p, { cx: 50, cy: 52 + m.dy * 0.6, r: 18, sx: m.sx, sy: m.sy, look: m.look, blink: m.blink, bloom: 0.45, shadow: false }),
				o.front,
			]);
		},
	},
	{
		id: 'switch', name: 'Switched on',
		idea: 'Energy as a switch at dusk. The knob is ionie, on the "on" side, lighting its own track.',
		draw(p, t = 0) {
			const m = idle(t);
			const tl = tile(p, lin(`${p}-bg`, [[0, '#1B0E4A'], [0.55, '#4A27B8'], [1, '#9C7BFF']]), { rimTop: 0.7, rimBottom: 0.7 });
			const tw = 0.6 + 0.4 * Math.sin(TAU * t);
			return compose(p, tl, [
				lin(`${p}-track`, [[0, '#120838'], [1, '#2A1670']]).replace(/^/, '<defs>') + '</defs>',
				rad(`${p}-lit`, [[0, T.sodium, 0.7], [1, T.sodium, 0]], { cx: 0.78, cy: 0.5, r: 0.7 }).replace(/^/, '<defs>') + '</defs>',
				sparkle(26, 22, 3.4, '#fff', tw) + sparkle(74, 17, 2.2, '#fff', 1.2 - tw) + sparkle(84, 34, 1.6, '#fff', tw)
				+ `<circle cx="40" cy="31" r="0.9" fill="#fff" opacity=".7"/><circle cx="58" cy="26" r="0.7" fill="#fff" opacity=".6"/><circle cx="17" cy="38" r="0.7" fill="#fff" opacity=".6"/>`,
				`<rect x="12" y="54" width="76" height="30" rx="15" fill="url(#${p}-track)" filter="url(#${p}-well)"/>`
				+ `<rect x="12" y="54" width="76" height="30" rx="15" fill="url(#${p}-lit)"/>`
				+ `<rect x="12.6" y="54.6" width="74.8" height="28.8" rx="14.4" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1"/>`,
				orb(p, { cx: 72, cy: 69 + m.dy * 0.4, r: 12.2, sx: m.sx, sy: m.sy, look: [m.look[0] - 0.6, m.look[1]], blink: m.blink, bloom: 0.5, shadow: false }),
			]);
		},
	},
	{
		id: 'peak', name: 'Peak window',
		idea: 'A glass dial with the day\'s best slot lit in sodium. The product promise in one glance.',
		draw(p, t = 0) {
			const tl = tile(p, lin(`${p}-bg`, [[0, '#FFFFFF'], [1, '#FFE3A3']]), { rimTop: 1, rimBottom: 0.9, sheen: 0.5 });
			const cx = 50, cy = 52, R = 23;
			const pt = deg => [cx + R * Math.sin(deg * Math.PI / 180), cy - R * Math.cos(deg * Math.PI / 180)];
			const [a0, a1] = [-40, 50];
			const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
			const arc = `M${f(x0)} ${f(y0)} A${R} ${R} 0 0 1 ${f(x1)} ${f(y1)}`;
			const hand = -10 + 360 * t;
			const [hx, hy] = [cx + 15 * Math.sin(hand * Math.PI / 180), cy - 15 * Math.cos(hand * Math.PI / 180)];
			const ticks = Array.from({ length: 12 }, (_, i) => {
				const d = i * 30, [x, y] = [cx + 29 * Math.sin(d * Math.PI / 180), cy - 29 * Math.cos(d * Math.PI / 180)];
				return `<circle cx="${f(x)}" cy="${f(y)}" r="${i % 3 ? 0.9 : 1.4}" fill="${T.carbon}" opacity=".35"/>`;
			}).join('');
			return compose(p, tl, [
				rad(`${p}-face`, [[0, '#FFFFFF'], [0.8, '#FFF8E7'], [1, '#F6E3B8']], { cx: 0.4, cy: 0.3, r: 0.8 }).replace(/^/, '<defs>') + '</defs>',
				`<circle cx="${cx}" cy="${cy + 3}" r="34" fill="#A36A00" opacity=".25" filter="url(#${p}-b2)"/>`
				+ `<circle cx="${cx}" cy="${cy}" r="34" fill="url(#${p}-face)" filter="url(#${p}-bevel)"/>`
				+ `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${T.carbon}" stroke-opacity=".08" stroke-width="7"/>`
				+ ticks
				+ `<path d="${arc}" fill="none" stroke="${T.sodium}" stroke-width="9" stroke-linecap="round" opacity=".55" filter="url(#${p}-b2)"/>`
				+ `<path d="${arc}" fill="none" stroke="${T.sodium}" stroke-width="7" stroke-linecap="round"/>`
				+ `<path d="${arc}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round" transform="translate(0 -1.4)"/>`
				+ `<path d="M${cx} ${cy} L${f(hx)} ${f(hy)}" stroke="${T.carbon}" stroke-width="3.2" stroke-linecap="round"/>`
				+ `<circle cx="${cx}" cy="${cy}" r="4" fill="${T.carbon}"/><circle cx="${cx}" cy="${cy}" r="1.6" fill="${T.sodium}"/>`,
			]);
		},
	},
	{
		id: 'levels', name: 'Check-in',
		idea: 'Three glow levels in a recessed glass slot, pale to full sodium. A quiet hint at the 1–7 scale.',
		draw(p, t = 0) {
			const tl = tile(p, lin(`${p}-bg`, [[0, '#44444C'], [1, '#18181C']]), { rimTop: 0.5, rimBottom: 0.3 });
			const lit = Math.floor(t * 4) % 4; // 0: all, 1-3 step through
			const dots = [[30, T.glow[1], 0.15], [50, T.glow[3], 0.3], [70, T.glow[6], 0.6]];
			return compose(p, tl, [
				`<rect x="12" y="56" width="76" height="28" rx="14" fill="#0D0D10" filter="url(#${p}-well)"/>`
				+ `<rect x="12.5" y="56.5" width="75" height="27" rx="13.5" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1"/>`,
				...dots.map(([x, c, halo], i) => {
					const on = t === 0 || lit === 0 || lit === i + 1;
					return `<circle cx="${x}" cy="70" r="${f(9 + 8 * halo)}" fill="${c}" opacity="${on ? halo + 0.1 : 0.05}" filter="url(#${p}-b2)"/>`
						+ `<circle cx="${x}" cy="70" r="7.5" fill="${c}" opacity="${on ? 1 : 0.45}" filter="url(#${p}-bevel)"/>`
						+ `<ellipse cx="${x - 2.4}" cy="67" rx="2.6" ry="1.4" fill="#fff" opacity=".7"/>`;
				}),
				orb(p, { cx: 50, cy: 31, r: 11, bloom: 0.4, shadow: false }),
			]);
		},
	},
];
