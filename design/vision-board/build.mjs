// Vision board — stanje projekta 26. 10. 2026.
// Likovi: skill duolingo-character-style (kit.mjs), odjeveni u boje branda (design/brand/tokens.css).
// Pokretanje: node design/vision-board/build.mjs  →  design/vision-board/index.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHARACTERS, person, partToSvg, fill, rrect } from '../../.agents/skills/duolingo-character-style/reference/kit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

const FACE = { eyeWhite: '#FFFFFF', pupil: '#3C3C3C', mouth: '#B03A3A', tongue: '#F15A5A', teeth: '#FFFFFF' };
const SKIN = {
	light: { skin: '#FFCBA3', skinShade: '#F5B585', feature: '#E99B5F' },
	warm: { skin: '#F5B092', skinShade: '#E8946F', feature: '#D97856' },
	deep: { skin: '#C98A62', skinShade: '#B0724C', feature: '#8F5434' },
};

// Četiri originalna lika u bojama branda (nijedan nije Duolingov).
Object.assign(CHARACTERS, {
	ana: {
		hair: 'bob', clothes: 'sweater', nose: 'round', noseX: 2,
		palette: { ...SKIN.warm, hair: '#5A2E1A', top: '#8550F2', topShade: '#6633D1', topTrim: '#FFFFFF', bottom: '#1670D4', shoe: '#FFB81C', ...FACE },
	},
	luka: {
		hair: 'curls', clothes: 'hoodie', nose: 'wide', noseX: 1,
		palette: { ...SKIN.light, hair: '#3B2817', top: '#1670D4', topShade: '#0F57AD', topTrim: '#FFFFFF', bottom: '#3B2817', shoe: '#FFB81C', ...FACE },
	},
	mia: {
		hair: 'bob', clothes: 'hoodie', nose: 'wide', noseX: 1,
		palette: { ...SKIN.deep, hair: '#2A1A10', top: '#2FA84A', topShade: '#1F7F36', topTrim: '#FFFFFF', bottom: '#1670D4', shoe: '#8550F2', ...FACE },
	},
	noa: {
		hair: 'curls', clothes: 'sweater', nose: 'round', noseX: 2,
		palette: { ...SKIN.warm, hair: '#7C3F25', top: '#FFB81C', topShade: '#D98C00', topTrim: '#FFFFFF', bottom: '#1670D4', shoe: '#2FA84A', ...FACE },
	},
});

const DESK = fill(rrect(-170, 150, 340, 120, 18), '#C9B48C');

function char(pose, character, { muted = false, desk = false, w = 220, cls = '' } = {}) {
	const parts = person(pose, { character, muted });
	const all = desk ? [...parts, DESK] : parts;
	const vb = pose === 'meditating' ? '-175 -125 350 440' : '-175 -125 350 395';
	return `<svg class="ch ${cls}" viewBox="${vb}" width="${w}" role="img" aria-label="${character}, ${pose}">${all.map(partToSvg).join('')}</svg>`;
}

const ionie = (size = 140, color = '#ffb81c', halo = 1) =>
	`<svg class="ionie" viewBox="0 0 260 260" width="${size}" height="${size}" aria-label="Ionie">` +
	`<circle cx="130" cy="130" r="${Math.round(128 * halo)}" fill="url(#halo)" opacity="${0.35 + 0.65 * halo}"/>` +
	`<use href="#ionie-sym" x="30" y="30" width="200" height="200" style="color:${color}"/></svg>`;

const timeline = [
	['26. 10.', 'Plan i brend', 'now'],
	['1. 11.', 'Landing + nacrt ankete', ''],
	['2.–15. 11.', 'Anketa o publici', ''],
	['22. 11.', 'Rješenje spremno', 'crit'],
	['23. 11.–6. 12.', 'Studija, 14 dana', 'crit'],
	['15. 12.', 'Nacrt mentoru', ''],
	['29. 1. 2027.', 'Mentor predaje rad', ''],
	['ožujak', 'Obrana', ''],
];

const html = `<!doctype html>
<html lang="hr">
<head>
<meta charset="utf-8">
<title>ionie — vision board, 26. 10. 2026.</title>
<link rel="stylesheet" href="../brand/tokens.css">
<style>
	* { box-sizing: border-box; margin: 0; }
	body { background: var(--cosmic-latte); color: var(--carbon); font: 600 17px/1.45 var(--font-text); padding: 56px; width: 1600px; }
	h1, h2, h3, .big { font-family: var(--font-display); font-weight: 800; line-height: 1.1; }
	h2 { font-size: 30px; margin-bottom: 14px; }
	.board { display: grid; grid-template-columns: repeat(12, 1fr); gap: 20px; }
	.tile { background: var(--white); border: 2px solid var(--stardust); border-bottom-width: 6px; border-radius: 28px; padding: 28px; position: relative; overflow: hidden; }
	.label { display: inline-block; font: 900 12px/1 var(--font-text); letter-spacing: .1em; text-transform: uppercase; padding: 7px 11px; border-radius: 99px; margin-bottom: 14px; }
	.l-sod { background: var(--sodium-tint); color: #8a5a00; }
	.l-xen { background: var(--xenon-tint); color: var(--xenon-lip); }
	.l-pot { background: var(--potassium-tint); color: var(--potassium-lip); }
	.l-bar { background: var(--barium-tint); color: var(--barium-lip); }
	.l-str { background: var(--strontium-tint); color: var(--strontium-lip); }
	.muted { color: var(--regolith); }
	.c12 { grid-column: span 12; } .c8 { grid-column: span 8; } .c7 { grid-column: span 7; } .c6 { grid-column: span 6; } .c5 { grid-column: span 5; } .c4 { grid-column: span 4; }

	/* hero */
	.hero { background: var(--carbon); color: var(--cosmic-latte); border: 0; display: grid; grid-template-columns: 1.2fr 1fr; align-items: center; min-height: 430px; padding: 48px 56px; }
	.hero .word { font: 800 140px/0.9 var(--font-display); color: var(--sodium); letter-spacing: -.02em; }
	.hero .tag { font: 800 40px/1.1 var(--font-display); margin: 14px 0 22px; }
	.hero p { color: #e9dcbf; max-width: 620px; }
	.hero .meta { margin-top: 22px; font-size: 14px; letter-spacing: .08em; text-transform: uppercase; color: var(--sodium); }
	.hero .scene { position: relative; height: 380px; }
	.hero .scene .ionie { position: absolute; right: 10px; top: -10px; }
	.hero .scene .ch { position: absolute; bottom: -60px; }

	/* persona */
	.persona { display: grid; grid-template-columns: 1fr; gap: 18px; align-items: end; background: var(--potassium-tint); border-color: #d9c8ff; }
	.persona ul { padding-left: 20px; margin-top: 10px; }
	.persona li { margin: 4px 0; }
	.quote { font: 800 24px/1.2 var(--font-display); margin: 6px 0 8px; }

	/* loop */
	.loop { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; margin-top: 4px; }
	.step { background: var(--cosmic-latte); border-radius: 22px; padding: 14px 12px 16px; text-align: center; display: flex; flex-direction: column; align-items: center; }
	.step .num { font: 800 15px/1 var(--font-display); background: var(--sodium); border-radius: 99px; width: 30px; height: 30px; display: grid; place-items: center; margin-bottom: 6px; }
	.step b { font: 800 19px/1.15 var(--font-display); margin-top: 6px; }
	.step span { font-size: 14px; color: var(--regolith); margin-top: 4px; }
	.step .art { height: 175px; display: grid; place-items: end center; }
	.hc { display: grid; grid-template-columns: repeat(4, 22px); gap: 4px; }
	.hc i { width: 22px; height: 22px; border-radius: 7px; display: block; }

	.glow { margin-top: 18px; background: var(--cosmic-latte); border-radius: 22px; padding: 16px 18px 12px; }
	.glow .lv { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; margin-top: 6px; }
	.glow .lv b { display: block; font: 800 20px/1 var(--font-display); margin-top: -4px; }
	.glow .ends { display: flex; justify-content: space-between; font: 900 11px/1 var(--font-text); letter-spacing: .1em; text-transform: uppercase; color: var(--regolith); margin-top: 8px; }
	/* study */
	.days { display: grid; grid-template-columns: repeat(14, 1fr); gap: 4px; margin: 14px 0 8px; }
	.days i { height: 34px; border-radius: 9px; font: 800 12px/34px var(--font-text); text-align: center; font-style: normal; }
	.d-base { background: var(--glow-2); } .d-act { background: var(--sodium); } .d-who { background: var(--potassium); color: #fff; }
	.legend { display: flex; gap: 16px; font-size: 13px; color: var(--regolith); }
	.legend em { display: inline-block; width: 12px; height: 12px; border-radius: 4px; margin-right: 6px; vertical-align: -1px; }
	.hyp { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px; }
	.hyp div { background: var(--cosmic-latte); border-radius: 16px; padding: 12px 14px; font-size: 15px; }
	.hyp b { font-family: var(--font-display); font-size: 18px; }
	.ba { display: flex; align-items: flex-end; justify-content: center; gap: 0; margin-top: 6px; }
	.ba .q { font: 800 56px/1 var(--font-display); color: var(--potassium); margin: 0 14px 130px; }
	.cap { text-align: center; font-size: 13px; color: var(--regolith); }
	.nums { display: flex; gap: 22px; margin-top: 4px; }
	.nums .big { font-size: 46px; color: var(--carbon); }
	.nums span { display: block; font-size: 13px; color: var(--regolith); }

	/* channels */
	.ch4 { background: var(--xenon-tint); border-color: #c4dcfb; }
	.chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0 14px; }
	.chip { background: var(--white); border: 2px solid #c4dcfb; border-bottom-width: 4px; border-radius: 14px; padding: 8px 12px; font-weight: 800; font-size: 15px; }
	.ch4 .art { position: absolute; right: 8px; bottom: -48px; }

	/* timeline */
	.tl { display: grid; grid-template-columns: repeat(8, 1fr); position: relative; margin-top: 70px; }
	.tl::before { content: ''; position: absolute; left: 6%; right: 6%; top: 21px; height: 8px; border-radius: 8px; background: var(--stardust); }
	.ms { text-align: center; position: relative; padding: 0 6px; }
	.ms .dot { width: 50px; height: 50px; border-radius: 99px; background: var(--white); border: 6px solid var(--stardust); margin: 0 auto 10px; position: relative; }
	.ms.crit .dot { border-color: var(--xenon); }
	.ms.now .dot { border-color: var(--sodium); background: var(--sodium); }
	.ms b { display: block; font: 800 18px/1.1 var(--font-display); }
	.ms span { font-size: 14px; color: var(--regolith); }
	.ms .ionie { position: absolute; top: -78px; left: 50%; transform: translateX(-50%); }
	.ms .here { font: 900 11px/1 var(--font-text); letter-spacing: .1em; color: #8a5a00; text-transform: uppercase; margin-top: 4px; display: block; }

	/* status */
	.status { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
	.col h3 { font-size: 22px; margin-bottom: 8px; display: flex; align-items: center; gap: 10px; }
	.col h3 i { width: 16px; height: 16px; border-radius: 99px; display: inline-block; }
	.col ul { list-style: none; padding: 0; }
	.col li { background: var(--cosmic-latte); border-radius: 14px; padding: 10px 13px; margin-bottom: 8px; font-size: 15px; }
	.col li small { display: block; color: var(--regolith); font-size: 13px; font-weight: 700; }
	.status-art { display: flex; justify-content: space-around; align-items: flex-end; margin-bottom: 4px; }

	/* risks */
	.risks { background: #fff; }
	.risks ol { padding-left: 22px; }
	.risks li { margin: 7px 0; font-size: 15.5px; }
	.risks li b { font-family: var(--font-display); font-size: 17px; }
	.risks .art { float: right; margin: -10px -6px 0 8px; }
	.foot { margin-top: 18px; font-size: 13px; color: var(--regolith); display: flex; justify-content: space-between; }
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
	<symbol id="ionie-sym" viewBox="0 0 200 200">
		<ellipse cx="100" cy="104" rx="88" ry="30" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" opacity=".55" transform="rotate(-18 100 104)"/>
		<circle cx="100" cy="100" r="52" fill="currentColor"/>
		<ellipse cx="82" cy="96" rx="7" ry="10" fill="#3b2817"/><ellipse cx="118" cy="96" rx="7" ry="10" fill="#3b2817"/>
		<circle cx="85" cy="92" r="2.6" fill="#fff"/><circle cx="121" cy="92" r="2.6" fill="#fff"/>
		<path d="M88 116 Q100 126 112 116" fill="none" stroke="#3b2817" stroke-width="5" stroke-linecap="round"/>
		<circle cx="176" cy="78" r="9" fill="currentColor"/>
	</symbol>
	<radialGradient id="halo"><stop offset="0" stop-color="#ffb81c" stop-opacity=".75"/><stop offset="1" stop-color="#ffb81c" stop-opacity="0"/></radialGradient>
</defs></svg>

<div class="board">

	<section class="tile hero c12">
		<div>
			<div class="word">ionie</div>
			<div class="tag">Find when you glow.</div>
			<p>Programsko rješenje koje iz kratkih provjera energije uči kada si najjači i predlaže termin za najzahtjevniji zadatak u danu.</p>
			<div class="meta">Vision board · stanje 26. 10. 2026. · završni rad, Algebra Bernays</div>
		</div>
		<div class="scene">
			${ionie(250)}
			${char('cheering', 'noa', { w: 330, cls: 'hero-ch' }).replace('class="ch ', 'style="left:20px" class="ch ')}
		</div>
	</section>

	<section class="tile persona c4">
		<div style="text-align:center;margin:-10px 0 -6px">${char('holdHead', 'ana', { desk: true, w: 230 })}</div>
		<div>
			<span class="label l-pot">Za koga · pretpostavka</span>
			<div class="quote">„Faks, posao, rokovi. Najteže stvari radim kad sam već prazna.”</div>
			<ul>
				<li>20–28 godina, studenti i juniori u digitalnom marketingu</li>
				<li>Već koriste alate za produktivnost</li>
				<li>Uvijek na mobitelu: Instagram, LinkedIn, WhatsApp grupe</li>
			</ul>
			<p class="muted" style="margin-top:10px;font-size:14px">Citat je izmišljen. Pravi glas publike stiže tek iz ankete u studenom.</p>
		</div>
	</section>

	<section class="tile c8">
		<span class="label l-sod">Kako radi · FZ1–FZ12</span>
		<h2>Jedna petlja, 30 sekundi dnevno</h2>
		<div class="loop">
			<div class="step"><div class="num">1</div><div class="art">${char('scrolling', 'luka', { w: 150 })}</div><b>Provjera energije</b><span>10 h i 16 h · kognitivna, fizička, pospanost</span></div>
			<div class="step"><div class="num">2</div><div class="art">${char('phoneAndCoffee', 'mia', { w: 150 })}</div><b>Najvažniji zadatak</b><span>jedan redak ujutro</span></div>
			<div class="step"><div class="num">3</div><div class="art" style="place-items:center">${ionie(150)}</div><b>Preporuka termina</b><span>„guide star” za tvoj dan</span></div>
			<div class="step"><div class="num">4</div><div class="art">${char('thumbsUp', 'ana', { w: 150 })}</div><b>Jesi li ga obavio?</b><span>jedan dodir: da · djelomično · ne</span></div>
			<div class="step"><div class="num">5</div><div class="art" style="place-items:center">
				<div class="hc">${['glow-2','glow-4','sodium','glow-3','glow-3','sodium','glow-5','glow-2','glow-1','glow-3','glow-4','glow-2','potassium-tint','glow-1','glow-2','potassium-tint'].map(c => `<i style="background:var(--${c})"></i>`).join('')}</div>
			</div><b>Tjedni pregled</b><span>7. i 14. dan</span></div>
		</div>
		<div class="glow">
			<span class="label l-sod" style="margin:0">Provjera energije · skala 1–7</span>
			<div class="lv">${['#fff4d6','#ffe9a8','#ffdc75','#ffcd47','#ffc229','#ffb81c','#ffb81c'].map((c, i) => `<div>${ionie(78, c, 0.15 + i * 0.14)}<b>${i + 1}</b></div>`).join('')}</div>
			<div class="ends"><span>potpuno iscrpljen</span><span>potpuno odmoran</span></div>
		</div>
	</section>

	<section class="tile c7">
		<span class="label l-pot">Poglavlje 3 · istraživanje</span>
		<h2>14 dana, dva puta WHO-5</h2>
		<div class="days">${Array.from({ length: 14 }, (_, i) => {
			const d = i + 1;
			const cls = d === 1 || d === 14 ? 'd-who' : d <= 3 ? 'd-base' : 'd-act';
			return `<i class="${cls}">${d}</i>`;
		}).join('')}</div>
		<div class="legend"><span><em style="background:var(--potassium)"></em>WHO-5</span><span><em style="background:var(--glow-2)"></em>samo provjere, polazni umor</span><span><em style="background:var(--sodium)"></em>s preporukama termina</span></div>
		<div class="hyp">
			<div><b>H1</b> WHO-5 na kraju viši nego na početku</div>
			<div><b>H2</b> Karolinska skala u 12.–14. danu niža nego u 1.–3.</div>
			<div><b>H3</b> Redovitiji korisnici, veća promjena</div>
			<div><b>IP4</b> Izvedivost: koliko ih ostane i pridržava se termina</div>
		</div>
		<div class="nums" style="margin-top:16px">
			<div><div class="big">~50</div><span>regrutirati</span></div>
			<div><div class="big">30+</div><span>mora završiti</span></div>
			<div><div class="big">0</div><span>regrutirano do danas</span></div>
		</div>
	</section>

	<section class="tile c5">
		<span class="label l-pot">Hipoteza, ne rezultat</span>
		<div class="ba">
			<div>${char('sighing', 'luka', { muted: true, w: 190 })}<div class="cap">1. dan</div></div>
			<div class="q">?</div>
			<div>${char('meditating', 'luka', { w: 190 })}<div class="cap">14. dan</div></div>
		</div>
		<p class="muted" style="font-size:14px;margin-top:10px">Bez kontrolne skupine, pa promjena neće dokazati uzrok. Nulti rezultat je jednako valjan rezultat.</p>
	</section>

	<section class="tile ch4 c12" style="min-height:250px">
		<span class="label l-xen">Poglavlje 4 · glavni fokus rada</span>
		<h2>Plan digitalnog nastupa</h2>
		<div class="chips">
			<span class="chip">Instagram reels</span><span class="chip">LinkedIn objava autora</span><span class="chip">WhatsApp i Facebook studentske grupe</span><span class="chip">osobna mreža na studiju</span>
		</div>
		<p style="max-width:1020px">Najprije organski. <b>Regrutacija sudionika je pilot kanala:</b> UTM poveznica za svaki kanal daje stvarne brojke od klika do prijave za 4.2, 4.3 i 4.6. Zadržavanje korisnika prate obavijesti za provjeru energije i tjedni pregled. Pozicioniranje: „human-made”, energija umjesto sata.</p>
		<div class="art">${char('phoneAndCoffee', 'noa', { w: 260 })}</div>
	</section>

	<section class="tile c12">
		<span class="label l-sod">Put do obrane · ciklus B</span>
		<div class="tl">${timeline.map(([d, t, k]) => `
			<div class="ms ${k}">${k === 'now' ? ionie(90) : ''}<div class="dot"></div><b>${d}</b><span>${t}</span>${k === 'now' ? '<span class="here">ovdje smo</span>' : ''}${k === 'crit' ? '<span class="here" style="color:var(--xenon-lip)">kritični put</span>' : ''}</div>`).join('')}
		</div>
	</section>

	<section class="tile c8">
		<div class="status-art">
			${char('thumbsUp', 'mia', { w: 150 })}
			${char('phoneAndCoffee', 'ana', { w: 150 })}
			${char('sighing', 'noa', { w: 150 })}
		</div>
		<div class="status">
			<div class="col"><h3><i style="background:var(--barium)"></i>Gotovo</h3><ul>
				<li>Odobrena tema i obrazac<small>izvor istine za sve</small></li>
				<li>PLAN.md<small>FZ1–FZ12, hipoteze, raspored</small></li>
				<li>Supabase shema i RLS<small>testirano end-to-end</small></li>
				<li>Pravila, krivulja prema Pinku<small>s testovima</small></li>
				<li>Brend v2 „Energy Levels”<small>tokeni, Baloo 2 i Nunito</small></li>
			</ul></div>
			<div class="col"><h3><i style="background:var(--sodium)"></i>U tijeku</h3><ul>
				<li>Ime Ionie<small>žig nije provjeren</small></li>
				<li>Landing stranica<small>rok kraj listopada, još ne postoji</small></li>
				<li>Nacrt ankete<small>rok 1. 11.</small></li>
				<li>Prilagodba sheme<small>više provjera dnevno, zadaci, zapisi korištenja</small></li>
			</ul></div>
			<div class="col"><h3><i style="background:var(--potassium)"></i>Još nema</h3><ul>
				<li>Primarni podaci o publici<small>0 ispitanika</small></li>
				<li>Sučelje<small>App.tsx je još Vite predložak</small></li>
				<li>Tekst rada<small>0 od ~14.400 riječi</small></li>
				<li>Stručna praksa, predložak, lektor<small>O4–O6 otvoreno</small></li>
			</ul></div>
		</div>
	</section>

	<section class="tile risks c4">
		<span class="label l-str">Rizici, iskreno</span>
		<div class="art">${char('selfHug', 'mia', { muted: true, w: 120 })}</div>
		<ol>
			<li><b>Odustajanje.</b> Cijela petlja ovisi o svakodnevnom bilježenju, a upravo to obično ne uspijeva.</li>
			<li><b>Prosinac.</b> Ispitni rokovi i blagdani padaju usred studije.</li>
			<li><b>iPhone.</b> Obavijesti rade tek kad se rješenje doda na početni zaslon.</li>
			<li><b>Ime.</b> Blizu IONIQ i IONNA.</li>
			<li><b>Pozicioniranje.</b> Priča je drugačija, proizvod nije. Konkurencija također planira prema energiji.</li>
		</ol>
	</section>

</div>
<div class="foot"><span>Izvori: thesis/PLAN.md · research/brand-story.md · design/brand/tokens.css</span><span>Likovi: originalni, prema pravilima skilla duolingo-character-style</span></div>
</body>
</html>`;

fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('ok:', path.join(here, 'index.html'));
