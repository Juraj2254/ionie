// Ikone aplikacije ionie: 5 varijanti × (iPhone, Android) = 10.
// Ionie je čestica nacrtana Duolingovim jezikom oblika: krug, pill oči sa zjenicom gore,
// bez obruba, bez prijelaza boja, najviše jedan korak sjene, orbite su ravni krugovi (energetske razine).
// Pokretanje: node design/app-icons/build.mjs
//   ios/vN-ime.svg                    1024 × 1024, puna površina, bez prozirnosti (iOS sam reže kutove)
//   android/vN-ime/background.svg     adaptivna ikona, 108 dp
//   android/vN-ime/foreground.svg     sadržaj unutar sigurne zone (krug promjera 66 dp)
//   android/vN-ime/monochrome.svg     tematske ikone (Android 13+)
//   preview.html                      sve ikone u maskama i na malim veličinama
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSet } from './iconset.mjs';
import { T, particle, ring, dot, onRing, sparkle } from './ionie.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

// Svaka varijanta: pozadina, sadržaj (fg) i monokromni sadržaj, sve u kutiji 100 × 100.
// Sve bitno je unutar kruga r = 40 oko središta, kako bi stalo u Androidovu sigurnu zonu.
const VARIANTS = [
	{
		id: 'v1-lice', name: 'Lice', idea: 'Cijela ikona je Ionie, kao što je Duolingova ikona Duovo lice. Najjače na malim veličinama.',
		bg: T.sodium,
		fg: m => particle({ cx: 50, cy: 51, r: 40, mood: 'smile', showBody: m, mono: m }) + dot(79, 25, 5.5, m ? '#fff' : T.white),
		ios: { scale: 1.08 },
	},
	{
		id: 'v2-razine', name: 'Energetske razine', idea: 'Bohrov model: orbite su ravni krugovi, a elektron skače među razinama. Priča „Energy Levels” u jednom znaku.',
		bg: T.xenon,
		fg: m => ring(27, m ? '#fff' : T.xenonLip, 3.6) + ring(38, m ? '#fff' : T.xenonLip, 3.6)
			+ particle({ r: 18, mood: 'smile', mono: m })
			+ dot(...onRing(38, -42), 5.4, m ? '#fff' : T.white) + dot(...onRing(27, 150), 4.2, m ? '#fff' : T.sodiumTint),
	},
	{
		id: 'v3-sjaj', name: 'Sjaj u mraku', idea: 'Find when you glow: čestica svijetli na tamnom, a sjaj je ravan, u dva koraka umjesto prijelaza.',
		bg: T.carbon,
		fg: m => (m ? ring(34, '#fff', 3) : dot(50, 50, 39, T.carbonUp) + dot(50, 50, 31.5, T.carbonUp2))
			+ particle({ r: 24, mood: 'happy', look: [2, -2], mono: m })
			+ (m ? '' : sparkle(80, 24, 8, T.sodium)),
	},
	{
		id: 'v4-skok', name: 'Skok energije', idea: 'Karakter s Duovim „lebdećim nogama”: čestica skače od sreće. Najviše osobnosti, najbliže Duolingovom duhu.',
		bg: T.potassium,
		fg: m => `<rect x="33" y="82" width="34" height="6" rx="3" fill="${m ? '#fff' : T.potassiumLip}"/>`
			+ `<rect x="38" y="70" width="10" height="7" rx="3.5" fill="${m ? '#fff' : T.sodiumLip}"/><rect x="52" y="70" width="10" height="7" rx="3.5" fill="${m ? '#fff' : T.sodiumLip}"/>`
			+ particle({ cx: 50, cy: 46, r: 24, mood: 'laugh', mono: m, tilt: -8 })
			+ (m ? '' : sparkle(22, 30, 9, T.sodiumTint) + sparkle(80, 58, 7, T.potassiumTint))
			+ dot(76, 26, 5, m ? '#fff' : T.white),
	},
	{
		id: 'v5-i', name: 'Točka na i', idea: 'Slovo „i” iz riječi ionie, a točka na i je Ionie. Povezuje ikonu i logotip.',
		bg: T.latte,
		fg: m => `<rect x="40" y="46" width="20" height="38" rx="10" fill="${m ? '#fff' : T.carbon}"/>`
			+ particle({ cx: 50, cy: 27, r: 15, mood: 'smile', look: [3, -1], mono: m })
			+ dot(68, 15, 3.6, m ? '#fff' : T.sodiumLip),
	},
];

buildSet({ variants: VARIANTS, dir: here, title: 'ionie · ikone aplikacije · 5 × 2', tokens: '../brand/tokens.css' });
