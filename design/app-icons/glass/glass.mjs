// Glass style for ionie: glossy tiles with a bevelled rim, inner glow and one bold glyph.
// Every SVG is drawn in a 100 × 100 box. Ids carry a prefix so many SVGs can share one HTML page.
export const T = {
	sodium: '#FFB81C', sodiumLip: '#D98C00', sodiumTint: '#FFEDC2',
	xenon: '#1670D4', xenonLip: '#0F57AD',
	potassium: '#8550F2', potassiumLip: '#6633D1', potassiumTint: '#EDE4FF',
	carbon: '#3B2817', latte: '#FFF8E7', white: '#FFFFFF',
	glow: ['#FFF4D6', '#FFE9A8', '#FFDC75', '#FFCD47', '#FFC229', '#FFB81C', '#FFB81C'],
};

export const f = n => +n.toFixed(2);
const stops = list => list.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
export const lin = (id, list, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
	`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
export const rad = (id, list, { cx = 0.5, cy = 0.5, r = 0.5, fx = cx, fy = cy } = {}) =>
	`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${stops(list)}</radialGradient>`;

// Shared filters: soft blurs and a bevel (light top edge, dark bottom edge) for glass shapes.
export const filters = p => `
	<filter id="${p}-b1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="0.7"/></filter>
	<filter id="${p}-b2" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="2.4"/></filter>
	<filter id="${p}-b3" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>
	<filter id="${p}-bevel" x="-20%" y="-20%" width="140%" height="140%">
		<feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="b"/>
		<feOffset in="b" dy="1.3" result="down"/><feComposite in="SourceAlpha" in2="down" operator="out" result="top"/>
		<feFlood flood-color="#fff" flood-opacity=".8"/><feComposite in2="top" operator="in" result="hi"/>
		<feOffset in="b" dy="-1.6" result="up"/><feComposite in="SourceAlpha" in2="up" operator="out" result="bot"/>
		<feFlood flood-color="#000" flood-opacity=".28"/><feComposite in2="bot" operator="in" result="lo"/>
		<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="hi"/><feMergeNode in="lo"/></feMerge>
	</filter>
	<filter id="${p}-well" x="-10%" y="-10%" width="120%" height="120%">
		<feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="b"/>
		<feOffset in="b" dy="2" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="edge"/>
		<feFlood flood-color="#000" flood-opacity=".7"/><feComposite in2="edge" operator="in" result="sh"/>
		<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="sh"/></feMerge>
	</filter>`;

// The tile: gradient fill, top sheen and a glass rim that follows the iOS corner (22.4 %).
export const RX = 22.4;
export function tile(p, fillDefs, { rimTop = 0.85, rimBottom = 0.4, sheen = 0.22, fullBleed = false } = {}) {
	return {
		defs: fillDefs
			+ lin(`${p}-sheen`, [[0, '#fff', sheen], [0.5, '#fff', 0]])
			+ lin(`${p}-rim`, [[0, '#fff', rimTop], [0.3, '#fff', 0.12], [0.7, '#fff', 0.04], [1, '#fff', rimBottom]]),
		body: `<rect width="100" height="100" rx="${fullBleed ? 0 : RX}" fill="url(#${p}-bg)"/>`,
		top: `<rect width="100" height="100" rx="${RX}" fill="url(#${p}-sheen)"/>`
			+ `<rect x="0.9" y="0.9" width="98.2" height="98.2" rx="${RX - 0.9}" fill="none" stroke="url(#${p}-rim)" stroke-width="1.8"/>`,
	};
}

// ionie as a glass particle. look: pupil offset in eye widths; blink 0 open … 1 shut.
const BODIES = {
	sodium: [[0, '#FFF7D6'], [0.32, '#FFD75E'], [0.72, '#FFB81C'], [1, '#E08600']],
	dark: [[0, '#5B4380'], [0.4, '#1E1430'], [1, '#07040D']],
	frost: [[0, '#FFFFFF'], [0.55, '#F4EEFF'], [1, '#C9B3FF']],
};
export function orb(p, { cx = 50, cy = 50, r = 24, sx = 1, sy = 1, body = 'sodium', look = [0, 0], blink = 0, bloom = 0.55, eyes = true, shadow = true }) {
	const id = `${p}-orb-${body}`;
	const rx = r * sx, ry = r * sy;
	const eyeFill = body === 'dark' ? '#FFFFFF' : T.carbon;
	const defs = rad(id, BODIES[body], { cx: 0.38, cy: 0.3, r: 0.75 })
		+ rad(`${p}-bloom`, [[0, T.sodium, bloom], [0.5, T.sodium, bloom * 0.35], [1, T.sodium, 0]]);
	let g = '';
	if (shadow) g += `<ellipse cx="${cx}" cy="${f(cy + ry * 0.98)}" rx="${f(rx * 0.75)}" ry="${f(r * 0.14)}" fill="#000" opacity=".3" filter="url(#${p}-b2)"/>`;
	if (bloom) g += `<circle cx="${cx}" cy="${cy}" r="${f(r * 2)}" fill="url(#${p}-bloom)"/>`;
	g += `<ellipse cx="${cx}" cy="${cy}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#${id})" filter="url(#${p}-bevel)"/>`;
	if (body === 'dark') g += `<ellipse cx="${cx}" cy="${cy}" rx="${f(rx - 0.6)}" ry="${f(ry - 0.6)}" fill="none" stroke="#C9A8FF" stroke-opacity=".35" stroke-width="1"/>`;
	if (eyes) {
		const w = r * 0.24, h = r * 0.42 * (1 - blink * 0.9);
		for (const s of [-1, 1]) {
			const ex = cx + s * rx * 0.32 + look[0] * w * 0.5, ey = cy - ry * 0.04 + look[1] * w * 0.5;
			g += `<rect x="${f(ex - w / 2)}" y="${f(ey - h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(Math.min(w, h) / 2)}" fill="${eyeFill}"/>`;
		}
	}
	g += `<ellipse cx="${f(cx - rx * 0.36)}" cy="${f(cy - ry * 0.5)}" rx="${f(rx * 0.3)}" ry="${f(ry * 0.15)}" fill="#fff" opacity=".75" transform="rotate(-28 ${f(cx - rx * 0.36)} ${f(cy - ry * 0.5)})" filter="url(#${p}-b1)"/>`;
	return { defs, body: g };
}

// The electron: a white spark with a halo.
export const electron = (p, x, y, r = 3.2, color = '#fff') =>
	`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.6)}" fill="${color}" opacity=".35" filter="url(#${p}-b2)"/>`
	+ `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${color}"/>`;

export const sparkle = (x, y, s, color = '#fff', o = 1) =>
	`<path d="M${f(x)} ${f(y - s)} Q${f(x + s * 0.18)} ${f(y - s * 0.18)} ${f(x + s)} ${f(y)} Q${f(x + s * 0.18)} ${f(y + s * 0.18)} ${f(x)} ${f(y + s)} Q${f(x - s * 0.18)} ${f(y + s * 0.18)} ${f(x - s)} ${f(y)} Q${f(x - s * 0.18)} ${f(y - s * 0.18)} ${f(x)} ${f(y - s)}Z" fill="${color}" opacity="${o}"/>`;

export const svg = (size, inner, vb = '0 0 100 100') =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}">${inner}</svg>`;

// Assemble one icon from a tile and glyph parts.
// mode.fullBleed: opaque square for store export (iOS and Android cut the corners themselves).
// mode.layer: 'all', 'norim' (for circle masks), 'bg' (tile only, no rim) or 'glyph' (transparent, for Android adaptive foregrounds).
// mode.glyphScale shrinks the glyph around the centre to fit maskable and adaptive safe zones.
export const mode = { fullBleed: false, layer: 'all', glyphScale: 1 };
export function compose(p, t, parts) {
	const clip = !mode.fullBleed && mode.layer === 'all';
	const defs = filters(p) + t.defs + parts.map(x => x.defs ?? '').join('') + `<clipPath id="${p}-clip"><rect width="100" height="100" rx="${RX}"/></clipPath>`;
	let glyph = parts.map(x => typeof x === 'string' ? x : x.body).join('');
	if (mode.glyphScale !== 1) glyph = `<g transform="translate(50 50) scale(${mode.glyphScale}) translate(-50 -50)">${glyph}</g>`;
	const body = clip ? t.body : t.body.replace(/rx="[\d.]+"/, '');
	const sheen = t.top.split('<rect x="0.9"')[0].replace(/rx="[\d.]+"/, clip ? `rx="${RX}"` : '');
	const content = mode.layer === 'bg' ? body + sheen : mode.layer === 'norim' ? body + glyph + sheen : mode.layer === 'glyph' ? glyph : body + glyph + t.top;
	return `<defs>${defs}</defs><g${clip ? ` clip-path="url(#${p}-clip)"` : ''}>${content}</g>`;
}
