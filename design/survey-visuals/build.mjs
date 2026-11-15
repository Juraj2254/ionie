// Slike za odjeljke ankete (Google Forms, 1600 × 500). Bez teksta: naslov odjeljka piše forma.
// Ionie je čestica iz ikone V4 (app-icons/ionie.mjs), likovi su iz skilla duolingo-character-style.
// Pokretanje: node design/survey-visuals/build.mjs  →  design/survey-visuals/index.html (+ PNG preko preglednika)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHARACTERS, person, partToSvg } from '../../.agents/skills/duolingo-character-style/reference/kit.mjs';
import { T, particle, dot, sparkle } from '../app-icons/ionie.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

const FACE = { eyeWhite: '#FFFFFF', pupil: '#3C3C3C', mouth: '#B03A3A', tongue: '#F15A5A', teeth: '#FFFFFF' };
const SKIN = {
	light: { skin: '#FFCBA3', skinShade: '#F5B585', feature: '#E99B5F' },
	warm: { skin: '#F5B092', skinShade: '#E8946F', feature: '#D97856' },
	deep: { skin: '#C98A62', skinShade: '#B0724C', feature: '#8F5434' },
};
// Ista četiri lika kao na vision boardu.
Object.assign(CHARACTERS, {
	ana: { hair: 'bob', clothes: 'sweater', nose: 'round', noseX: 2, palette: { ...SKIN.warm, hair: '#5A2E1A', top: '#8550F2', topShade: '#6633D1', topTrim: '#FFFFFF', bottom: '#1670D4', shoe: '#FFB81C', ...FACE } },
	luka: { hair: 'curls', clothes: 'hoodie', nose: 'wide', noseX: 1, palette: { ...SKIN.light, hair: '#3B2817', top: '#1670D4', topShade: '#0F57AD', topTrim: '#FFFFFF', bottom: '#3B2817', shoe: '#FFB81C', ...FACE } },
	mia: { hair: 'bob', clothes: 'hoodie', nose: 'wide', noseX: 1, palette: { ...SKIN.deep, hair: '#2A1A10', top: '#2FA84A', topShade: '#1F7F36', topTrim: '#FFFFFF', bottom: '#1670D4', shoe: '#8550F2', ...FACE } },
	noa: { hair: 'curls', clothes: 'sweater', nose: 'round', noseX: 2, palette: { ...SKIN.warm, hair: '#7C3F25', top: '#FFB81C', topShade: '#D98C00', topTrim: '#FFFFFF', bottom: '#1670D4', shoe: '#2FA84A', ...FACE } },
});

// Lik u kutiji: glava (100 jedinica) u (x, y), mjerilo s.
const who = (pose, character, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${person(pose, { character }).map(partToSvg).join('')}</g>`;
// Ionie u stilu ikone V4: sjena na podu, lebdeće noge, elektron.
function ionie(x, y, r, { mood = 'laugh', body = T.sodium, feet = T.sodiumLip, floor = true, hop = 0, tilt = 0, electron = true } = {}) {
	const k = r / 24;
	return `<g transform="translate(${x} ${y}) scale(${k}) translate(-50 -46)">`
		+ (floor ? `<rect x="33" y="${81}" width="34" height="6" rx="3" fill="#000" opacity=".12"/>` : '')
		+ `<rect x="38" y="${70 - hop}" width="10" height="7" rx="3.5" fill="${feet}"/><rect x="52" y="${70 - hop}" width="10" height="7" rx="3.5" fill="${feet}"/>`
		+ particle({ cx: 50, cy: 46 - hop, r: 24, mood, body, tilt })
		+ (electron ? dot(76, 26 - hop, 5, T.white) : '')
		+ `</g>`;
}
const blob = (cx, cy, rx, ry, color) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
const pill = (x, y, w, h, color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${color}"/>`;
const ground = (color) => `<rect x="0" y="440" width="1600" height="60" fill="${color}"/>`;

// Odjeljci ankete (thesis/istrazivanje/anketa.md, odjeljci 1–5)
const SECTIONS = [
	{
		id: '1-planiranje', title: 'Kako planirate dan', bg: '#FFF8E7',
		art: () => ground('#F0E4C8')
			+ blob(420, 250, 300, 190, '#FFEDC2')
			// kalendar: mreža dana, jedna ćelija istaknuta
			+ `<g transform="translate(250 120)"><rect width="340" height="270" rx="34" fill="#fff"/><rect width="340" height="62" rx="31" fill="${T.xenon}"/>`
			+ [0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => `<rect x="${28 + c * 75}" y="${84 + r * 44}" width="58" height="30" rx="15" fill="${r === 1 && c === 2 ? T.sodium : '#F0E4C8'}"/>`)).join('')
			+ `</g>`
			+ who('scrolling', 'luka', 830, 150, 1.05)
			+ who('thumbsUp', 'ana', 1200, 160, 1.0)
			+ sparkle(1080, 110, 30, T.sodium),
	},
	{
		id: '2-energija', title: 'Energija tijekom dana', bg: '#1E1409',
		art: () => {
			// luk dana: ionie gasne i pali se, ujutro jako, oko podneva slabije, navečer ljubičasto
			const arc = `<path d="M200 430 Q800 -40 1400 430" fill="none" stroke="#3B2817" stroke-width="14" stroke-linecap="round"/>`;
			const glow = (x, y, r, c, o) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`;
			return arc
				+ glow(420, 205, 130, T.sodium, 0.16) + ionie(420, 205, 62, { mood: 'laugh', floor: false, hop: 4 })
				+ glow(800, 170, 90, '#FFDC75', 0.1) + ionie(800, 170, 50, { mood: 'drowsy', body: '#FFDC75', feet: '#E3B544', floor: false })
				+ glow(1180, 205, 120, T.potassium, 0.18) + ionie(1180, 205, 58, { mood: 'smile', body: T.sodium, floor: false, tilt: -6 })
				+ pill(200, 455, 1200, 10, '#3B2817');
		},
	},
	{
		id: '3-ionie', title: 'Aplikacija ionie', bg: T.potassium,
		art: () => blob(800, 520, 520, 120, T.potassiumLip)
			+ ionie(800, 230, 150, { mood: 'laugh', hop: 6, tilt: -8, floor: false })
			+ `<rect x="${800 - 120}" y="430" width="240" height="22" rx="11" fill="#6633D1"/>`
			+ sparkle(470, 150, 46, T.sodiumTint) + sparkle(1150, 330, 36, T.potassiumTint) + sparkle(1210, 120, 26, T.sodium),
	},
	{
		id: '4-kanali', title: 'Kako do vas dolaze nove aplikacije', bg: '#DCEBFF',
		art: () => {
			// oblačići poruka i objava oko dvoje ljudi: preporuka, objava, video
			const bubble = (x, y, w, c, tail = 1) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="76" rx="38" fill="${c}"/>`
				+ `<path d="M${tail > 0 ? 34 : w - 34} 70 l${tail * 22} 26 l${tail * 4} -26z" fill="${c}"/>`
				+ pill(24, 28, w * 0.45, 20, '#ffffff99') + `</g>`;
			const card = (x, y, c) => `<g transform="translate(${x} ${y})"><rect width="150" height="190" rx="26" fill="#fff"/><rect x="14" y="14" width="122" height="104" rx="16" fill="${c}"/>`
				+ `<path d="M64 48 l30 18 l-30 18z" fill="#fff"/>` + pill(14, 134, 90, 16, '#F0E4C8') + pill(14, 160, 60, 16, '#F0E4C8') + `</g>`;
			return ground('#C4DCFB')
				+ who('phoneAndCoffee', 'mia', 520, 160, 1.0)
				+ who('cheering', 'noa', 1080, 160, 0.95)
				+ bubble(170, 70, 220, T.xenon, 1) + bubble(650, 40, 170, '#2FA84A', -1)
				+ card(1290, 120, T.potassium) + card(760, 250, T.sodium)
				+ ionie(1430, 395, 34, { mood: 'smile' });
		},
	},
	{
		id: '5-o-vama', title: 'O vama', bg: '#FFF8E7',
		art: () => ground('#F0E4C8')
			+ who('thumbsUp', 'mia', 330, 165, 0.9)
			+ who('cheering', 'luka', 640, 150, 0.95)
			+ who('phoneAndCoffee', 'ana', 960, 160, 0.92)
			+ who('thumbsUp', 'noa', 1270, 165, 0.9)
			+ ionie(800, 70, 30, { mood: 'laugh', floor: false, hop: 2 }),
	},
];

const svg = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 500" width="1600" height="500"><defs><clipPath id="c-${s.id}"><rect width="1600" height="500"/></clipPath></defs><g clip-path="url(#c-${s.id})"><rect width="1600" height="500" fill="${s.bg}"/>${s.art()}</g></svg>`;

fs.mkdirSync(path.join(here, 'svg'), { recursive: true });
for (const s of SECTIONS) fs.writeFileSync(path.join(here, 'svg', `${s.id}.svg`), svg(s) + '\n');
fs.writeFileSync(path.join(here, 'index.html'), `<!doctype html><html lang="hr"><head><meta charset="utf-8"><title>ionie · slike odjeljaka ankete</title>
<style>body{margin:0;background:#fff;font:700 15px Nunito,sans-serif;color:#3B2817;padding:24px;width:1000px}figure{margin:0 0 22px}img{width:640px;border-radius:8px;display:block;border:1px solid #F0E4C8}figcaption{margin:6px 0 0}</style></head><body>
${SECTIONS.map((s, i) => `<figure><img src="svg/${s.id}.svg" alt="${s.title}"><figcaption>${i + 1} · ${s.title} (prikaz u širini Google Forme, 640 px)</figcaption></figure>`).join('\n')}
</body></html>\n`);
console.log('ok:', SECTIONS.length, 'slika →', path.join(here, 'svg'));
