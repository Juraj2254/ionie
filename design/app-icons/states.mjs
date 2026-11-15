// V4 „Skok energije” u pet stanja prisutnosti, kao Duolingove ikone koje se mijenjaju kad korisnika nema.
// Razlika od Duolinga: Ionie se ne rastužuje i ne posramljuje. Kad nema provjera, gasi se i zaspi,
// jer bez provjera nema što očitati. Pozadina je ista u svim stanjima da ikona ostane prepoznatljiva.
// Pokretanje: node design/app-icons/states.mjs  →  design/app-icons/v4-states/
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSet } from './iconset.mjs';
import { T, f, particle, dot, sparkle } from './ionie.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

const GLOW3 = '#FFDC75', GLOW3_LIP = '#E3B544';
const GLOW1 = '#FFF4D6', GLOW1_LIP = '#E8D7A8';

const zed = (x, y, s, color) =>
	`<path d="M${f(x - s / 2)} ${f(y - s / 2)} H${f(x + s / 2)} L${f(x - s / 2)} ${f(y + s / 2)} H${f(x + s / 2)}" fill="none" stroke="${color}" stroke-width="${f(s / 3.2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const confetti = (x, y, rot, color) =>
	`<rect x="${f(x - 3.6)}" y="${f(y - 1.7)}" width="7.2" height="3.4" rx="1.7" fill="${color}" transform="rotate(${rot} ${x} ${y})"/>`;

// Kompozicija V4: sjena na podu, lebdeće noge, čestica, ukrasi.
function pose(m, { cy, r = 24, feetY, feetX = [38, 52], shadowW, body, feet, mood, look, tilt = 0, extras = '', monoExtras = '' }) {
	const W = m ? '#fff' : null;
	return `<rect x="${f(50 - shadowW / 2)}" y="81" width="${shadowW}" height="6" rx="3" fill="${W ?? T.potassiumLip}"/>`
		+ feetX.map(x => `<rect x="${x}" y="${feetY}" width="10" height="7" rx="3.5" fill="${W ?? feet}"/>`).join('')
		+ particle({ cx: 50, cy, r, mood, look, body, mono: m, tilt })
		+ (m ? monoExtras : extras);
}

const STATES = [
	{
		id: 's1-puna-energija', name: 'Puna energija', idea: 'Danas je provjera energije obavljena. Ionie skače.',
		bg: T.potassium,
		fg: m => pose(m, {
			cy: 46, feetY: 70, shadowW: 34, body: T.sodium, feet: T.sodiumLip, mood: 'laugh', tilt: -8,
			extras: sparkle(22, 30, 9, T.sodiumTint) + sparkle(80, 58, 7, T.potassiumTint) + dot(76, 26, 5, T.white),
			monoExtras: dot(76, 26, 5, '#fff'),
		}),
	},
	{
		id: 's2-ceka', name: 'Čeka te', idea: 'Danas još nema provjere. Ionie stoji na tlu i gleda gore, prema tebi.',
		bg: T.potassium,
		fg: m => pose(m, {
			cy: 50, feetY: 72, shadowW: 38, body: T.sodium, feet: T.sodiumLip, mood: 'wait', look: [4, -5],
			extras: dot(76, 24, 5, T.white), monoExtras: dot(76, 24, 5, '#fff'),
		}),
	},
	{
		id: 's3-gasne', name: 'Gasne', idea: '2–3 dana bez provjere. Sjaj blijedi, kapci su teški, elektron usporava. Pospano, ne prijekorno.',
		bg: T.potassium,
		fg: m => pose(m, {
			cy: 52, feetY: 74, shadowW: 38, body: GLOW3, feet: GLOW3_LIP, mood: 'drowsy', look: [0, 8], tilt: 5,
			extras: dot(73, 32, 4, T.potassiumTint), monoExtras: dot(73, 32, 4, '#fff'),
		}),
	},
	{
		id: 's4-spava', name: 'Spava', idea: '5 i više dana bez provjere. Ionie je zaspala, a elektron se odmara na podu. Nije tužna i ne zove u pomoć.',
		bg: T.potassium,
		fg: m => pose(m, {
			cy: 55, feetY: 75, feetX: [34, 56], shadowW: 40, body: GLOW1, feet: GLOW1_LIP, mood: 'sleep', tilt: 10,
			extras: zed(69, 32, 8, T.potassiumTint) + zed(76, 23, 6, T.potassiumTint) + dot(76, 79, 4, T.potassiumTint),
			monoExtras: zed(69, 32, 8, '#fff') + zed(76, 23, 6, '#fff') + dot(76, 79, 4, '#fff'),
		}),
	},
	{
		id: 's5-dobrodoslica', name: 'Dobrodošlica', idea: 'Prva provjera nakon pauze. Najviši skok i konfeti, bez ijedne riječi o propuštenim danima.',
		bg: T.potassium,
		fg: m => pose(m, {
			cy: 42, feetY: 66, shadowW: 24, body: T.sodium, feet: T.sodiumLip, mood: 'laugh', tilt: 6,
			extras: confetti(18, 40, -30, T.sodium) + confetti(28, 20, 20, T.white) + confetti(82, 44, 60, '#DCEBFF')
				+ confetti(78, 70, -20, T.sodium) + confetti(22, 66, 40, '#DDF5E2')
				+ sparkle(79, 30, 8, T.sodiumTint) + dot(68, 18, 4.5, T.white),
			monoExtras: dot(68, 18, 4.5, '#fff'),
		}),
	},
];

buildSet({ variants: STATES, dir: path.join(here, 'v4-states'), title: 'ionie · V4 · pet stanja prisutnosti', label: 'S', tokens: '../../brand/tokens.css' });
