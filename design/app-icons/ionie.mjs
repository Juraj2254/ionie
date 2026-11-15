// Ionie u Duolingovom jeziku oblika: zajednički lik za ikone (build.mjs) i stanja prisutnosti (states.mjs).
export const T = {
	sodium: '#FFB81C', sodiumLip: '#D98C00', sodiumTint: '#FFEDC2', sodiumDeep: '#A35F00',
	xenon: '#1670D4', xenonLip: '#0F57AD',
	potassium: '#8550F2', potassiumLip: '#6633D1', potassiumTint: '#EDE4FF',
	carbon: '#3B2817', carbonUp: '#56391F', carbonUp2: '#7A5216',
	latte: '#FFF8E7', stardust: '#F0E4C8', white: '#FFFFFF',
	mouth: '#B03A3A', tongue: '#F15A5A',
};

export const f = n => +n.toFixed(2);

// ── Ionie, Duolingo stil. Okvir kao u skillu: "glava" široka 100 jedinica, ovdje k = r / 50. ──
export function particle({ cx = 50, cy = 50, r = 20, mood = 'smile', look = [2, 0], body = T.sodium, showBody = true, mono = false, tilt = 0 }) {
	const k = r / 50;
	const C = mono
		? { body: '#fff', eye: '#000', pupil: '#fff', shine: '#000', line: '#000', mouth: '#000', teeth: '#fff', tongue: '#000', feature: '#000' }
		: { body, eye: T.white, pupil: T.carbon, shine: T.white, line: T.carbon, mouth: T.mouth, teeth: T.white, tongue: T.tongue, feature: T.sodiumDeep };
	const out = [];
	if (showBody) out.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.body}"/>`);
	const eyes = [-1, 1].map(s => [cx + s * 19.5 * k, cy - 8 * k]);
	if (mood === 'sleep') {
		// zatvoreno, mirno: crta koja se spušta, u tamnom tonu tijela (nikad crno)
		for (const [ex, ey] of eyes) out.push(`<path d="M${f(ex - 11 * k)} ${f(ey + 2 * k)} Q${f(ex)} ${f(ey + 9 * k)} ${f(ex + 11 * k)} ${f(ey + 2 * k)}" fill="none" stroke="${C.feature}" stroke-width="${f(6 * k)}" stroke-linecap="round"/>`);
	} else if (mood === 'laugh') {
		for (const [ex, ey] of eyes) out.push(`<path d="M${f(ex - 11 * k)} ${f(ey + 4 * k)} Q${f(ex)} ${f(ey - 12 * k)} ${f(ex + 11 * k)} ${f(ey + 4 * k)}" fill="none" stroke="${C.feature}" stroke-width="${f(6 * k)}" stroke-linecap="round"/>`);
	} else {
		for (const [ex, ey] of eyes) {
			out.push(`<rect x="${f(ex - 15 * k)}" y="${f(ey - 20 * k)}" width="${f(30 * k)}" height="${f(40 * k)}" rx="${f(15 * k)}" fill="${C.eye}"/>`);
			const px = ex + look[0] * k, py = ey - 7 * k + look[1] * k;
			out.push(`<rect x="${f(px - 6.5 * k)}" y="${f(py - 10 * k)}" width="${f(13 * k)}" height="${f(20 * k)}" rx="${f(6.5 * k)}" fill="${C.pupil}"/>`);
			out.push(`<circle cx="${f(px + 2.5 * k)}" cy="${f(py - 5 * k)}" r="${f(2.8 * k)}" fill="${C.shine}"/>`);
			// sretno: obraz guramo odozdo (rez u boji tijela)
			// umorno: ravni kapak preko vrha oka (rez u boji tijela)
			// pospano: kapak do polovice oka, zjenica ispod njega, bez dojma prijekora
			if (mood === 'drowsy') out.push(`<rect x="${f(ex - 18 * k)}" y="${f(ey - 26 * k)}" width="${f(36 * k)}" height="${f(27 * k)}" fill="${C.body}"/>`);
			if (mood === 'tired') out.push(`<rect x="${f(ex - 18 * k)}" y="${f(ey - 26 * k)}" width="${f(36 * k)}" height="${f(20 * k)}" fill="${C.body}"/>`);
			if (mood === 'happy') out.push(`<rect x="${f(ex - 18 * k)}" y="${f(ey + 11 * k)}" width="${f(36 * k)}" height="${f(16 * k)}" rx="${f(8 * k)}" fill="${C.body}"/>`);
		}
	}
	if (mood === 'smile' || mood === 'wait') {
		out.push(`<path d="M${f(cx - 13 * k)} ${f(cy + 21 * k)} Q${f(cx)} ${f(cy + 33 * k)} ${f(cx + 13 * k)} ${f(cy + 21 * k)}" fill="none" stroke="${C.line}" stroke-width="${f(6 * k)}" stroke-linecap="round"/>`);
	} else if (mood === 'drowsy') {
		out.push(`<path d="M${f(cx - 8 * k)} ${f(cy + 23 * k)} Q${f(cx)} ${f(cy + 29 * k)} ${f(cx + 8 * k)} ${f(cy + 23 * k)}" fill="none" stroke="${C.line}" stroke-width="${f(6 * k)}" stroke-linecap="round"/>`);
	} else if (mood === 'tired') {
		out.push(`<path d="M${f(cx - 9 * k)} ${f(cy + 25 * k)} H${f(cx + 9 * k)}" stroke="${C.line}" stroke-width="${f(6 * k)}" stroke-linecap="round"/>`);
	} else if (mood === 'sleep') {
		out.push(`<rect x="${f(cx - 5 * k)}" y="${f(cy + 20 * k)}" width="${f(10 * k)}" height="${f(12 * k)}" rx="${f(5 * k)}" fill="${C.mouth}"/>`);
	} else if (mood === 'happy') {
		// veliki osmijeh: samo bijeli oblik zuba
		out.push(`<path d="M${f(cx - 16 * k)} ${f(cy + 18 * k)} H${f(cx + 16 * k)} Q${f(cx + 15 * k)} ${f(cy + 35 * k)} ${f(cx)} ${f(cy + 35 * k)} Q${f(cx - 15 * k)} ${f(cy + 35 * k)} ${f(cx - 16 * k)} ${f(cy + 18 * k)} Z" fill="${mono ? C.mouth : C.teeth}"/>`);
	} else if (mood === 'laugh') {
		// otvorena usta: zubi gore, jezik u sredini
		const top = cy + 14 * k, bot = cy + 38 * k;
		out.push(`<path d="M${f(cx - 17 * k)} ${f(top)} H${f(cx + 17 * k)} Q${f(cx + 16 * k)} ${f(bot)} ${f(cx)} ${f(bot)} Q${f(cx - 16 * k)} ${f(bot)} ${f(cx - 17 * k)} ${f(top)} Z" fill="${C.mouth}"/>`);
		if (!mono) {
			out.push(`<rect x="${f(cx - 12 * k)}" y="${f(top)}" width="${f(24 * k)}" height="${f(5 * k)}" rx="${f(2.5 * k)}" fill="${C.teeth}"/>`);
			out.push(`<rect x="${f(cx - 8 * k)}" y="${f(cy + 27 * k)}" width="${f(16 * k)}" height="${f(9 * k)}" rx="${f(4.5 * k)}" fill="${C.tongue}"/>`);
		}
	}
	const g = out.join('');
	return tilt ? `<g transform="rotate(${tilt} ${cx} ${cy})">${g}</g>` : g;
}

export const ring = (r, color, w) => `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
export const dot = (x, y, r, color) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${color}"/>`;
export const onRing = (r, deg) => [50 + r * Math.cos(deg * Math.PI / 180), 50 + r * Math.sin(deg * Math.PI / 180)];
export const sparkle = (x, y, s, color) =>
	`<rect x="${f(x - s / 2)}" y="${f(y - s / 6)}" width="${s}" height="${f(s / 3)}" rx="${f(s / 6)}" fill="${color}"/>` +
	`<rect x="${f(x - s / 6)}" y="${f(y - s / 2)}" width="${f(s / 3)}" height="${s}" rx="${f(s / 6)}" fill="${color}"/>`;

