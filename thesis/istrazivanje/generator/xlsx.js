// Generates the study data workbook with live formulas.
// Usage: node xlsx.js <out.xlsx> [--sample]   (--sample fills fake data for testing)
const ExcelJS = require('exceljs');

const N = 60;          // participant rows P01–P60
const LONG = 3000;     // rows for check-ins
const TASKS = 1000;    // rows for daily tasks
const out = process.argv[2] || 'podaci.xlsx';
const SAMPLE = process.argv.includes('--sample');

const wb = new ExcelJS.Workbook();
wb.creator = 'Juraj Vešligaj';

const HEAD = { font: { bold: true, color: { argb: 'FF3B2817' } }, fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFEDC2' } }, alignment: { vertical: 'middle', wrapText: true } };
const CALC = { fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F2F2' } } };
const code = (i) => `P${String(i).padStart(2, '0')}`;

function header(ws, cols) {
	ws.columns = cols.map(([h, w]) => ({ header: h, width: w || 12 }));
	const r = ws.getRow(1); r.height = 42;
	r.eachCell((c) => Object.assign(c, { style: HEAD }));
	ws.views = [{ state: 'frozen', xSplit: 1, ySplit: 1 }];
}
const f = (ws, addr, formula) => { const c = ws.getCell(addr); c.value = { formula }; c.style = CALC; };
const intRule = (min, max) => ({ type: 'whole', operator: 'between', allowBlank: true, formulae: [min, max], showErrorMessage: true, errorTitle: 'Izvan raspona', error: `Dopušteno ${min}–${max}` });
const listRule = (items) => ({ type: 'list', allowBlank: true, formulae: [`"${items.join(',')}"`], showErrorMessage: true });
function validate(ws, col, from, to, rule) { for (let r = from; r <= to; r++) ws.getCell(`${col}${r}`).dataValidation = rule; }

// ---------------- Upute ----------------
const up = wb.addWorksheet('Upute');
up.getColumn(1).width = 110;
[
	'PODACI I ANALIZA — 14-dnevno istraživanje (poglavlje 3)',
	'',
	'Bijele ćelije se upisuju (ili lijepe iz izvoza programskog rješenja / Google Formsa). Sive ćelije su formule — ne dirati.',
	'',
	'1. Sudionici — svaki sudionik dobiva šifru P01–P60. Ime i e-pošta NE idu u ovu tablicu (čuvati odvojeno).',
	'2. WHO-5 — odgovori 0–5 za pet tvrdnji, 1. dan (T0) i 14. dan (T1). Bodovi, razlika i prag od 10 bodova računaju se sami.',
	'3. Provjere — jedan redak po provjeri energije: šifra, datum, dan studije (1–14), termin, kognitivna (1–7), fizička (1–7), Karolinska (1–9).',
	'4. Zadaci — jedan redak po danu s preporukom (dani 4–14): šifra, dan, preporučeni termin, pridržavanje (da / djelomično / ne).',
	'5. Po sudioniku — sve izračunato: Karolinska T0 (dani 1–3) i T1 (dani 12–14), redovitost, pridržavanje, uključenost u H1/H2.',
	'6. Rezultati — H1, H2, H3 i izvedivost. Brojke idu izravno u poglavlje 3.5.',
	'',
	'Napomene:',
	'• t-test i korelacija ovdje su za brzu provjeru. Normalnost razlika (Shapiro–Wilk) i konačne testove napraviti u JASP-u ili jamoviju; ako razlike nisu normalno raspodijeljene, izvijestiti Wilcoxonov test.',
	'• p-vrijednost Spearmanove korelacije računa se aproksimacijom preko t-razdiobe — za n ≥ 10 dovoljno točno za provjeru.',
	'• Karolinska T0/T1 traži najmanje 2 procjene u svakom razdoblju; inače sudionik ne ulazi u H2.',
].forEach((t, i) => { const c = up.getCell(`A${i + 1}`); c.value = t; if (i === 0) c.font = { bold: true, size: 14 }; c.alignment = { wrapText: true }; });

// ---------------- Sudionici ----------------
const su = wb.addWorksheet('Sudionici');
header(su, [['Šifra', 9], ['Kanal regrutacije', 18], ['Datum početka (1. dan)', 14], ['Status', 14], ['Dob', 8], ['Student / zaposlen', 16], ['Napomena', 40]]);
for (let i = 1; i <= N; i++) su.getCell(`A${i + 1}`).value = code(i);
validate(su, 'B', 2, N + 1, listRule(['WhatsApp', 'Facebook', 'LinkedIn', 'Instagram', 'osobno', 'anketa', 'drugo']));
validate(su, 'D', 2, N + 1, listRule(['aktivan', 'završio', 'odustao']));
validate(su, 'F', 2, N + 1, listRule(['student', 'zaposlen', 'oboje']));
for (let r = 2; r <= N + 1; r++) su.getCell(`C${r}`).numFmt = 'dd.mm.yyyy.';

// ---------------- WHO-5 ----------------
const wh = wb.addWorksheet('WHO-5');
header(wh, [['Šifra', 9],
	['T0 #1', 7], ['T0 #2', 7], ['T0 #3', 7], ['T0 #4', 7], ['T0 #5', 7], ['T0 zbroj (0–25)', 10], ['T0 rezultat (0–100)', 11],
	['T1 #1', 7], ['T1 #2', 7], ['T1 #3', 7], ['T1 #4', 7], ['T1 #5', 7], ['T1 zbroj (0–25)', 10], ['T1 rezultat (0–100)', 11],
	['Razlika T1−T0', 10], ['Porast ≥ 10', 9], ['Pad ≥ 10', 9], ['Ima oba mjerenja', 10]]);
for (let i = 1; i <= N; i++) {
	const r = i + 1;
	f(wh, `A${r}`, `Sudionici!A${r}`);
	f(wh, `G${r}`, `IF(COUNT(B${r}:F${r})=5,SUM(B${r}:F${r}),"")`);
	f(wh, `H${r}`, `IF(G${r}="","",G${r}*4)`);
	f(wh, `N${r}`, `IF(COUNT(I${r}:M${r})=5,SUM(I${r}:M${r}),"")`);
	f(wh, `O${r}`, `IF(N${r}="","",N${r}*4)`);
	f(wh, `P${r}`, `IF(OR(H${r}="",O${r}=""),"",O${r}-H${r})`);
	f(wh, `Q${r}`, `IF(P${r}="","",IF(P${r}>=10,1,0))`);
	f(wh, `R${r}`, `IF(P${r}="","",IF(P${r}<=-10,1,0))`);
	f(wh, `S${r}`, `IF(P${r}="",0,1)`);
}
for (const col of ['B', 'C', 'D', 'E', 'F', 'I', 'J', 'K', 'L', 'M']) validate(wh, col, 2, N + 1, intRule(0, 5));

// ---------------- Provjere (long format) ----------------
const pr = wb.addWorksheet('Provjere');
header(pr, [['Šifra', 9], ['Datum', 12], ['Dan studije (1–14)', 10], ['Termin', 10], ['Kognitivna (1–7)', 10], ['Fizička (1–7)', 10], ['Karolinska (1–9)', 10]]);
validate(pr, 'C', 2, LONG + 1, intRule(1, 14));
validate(pr, 'D', 2, LONG + 1, listRule(['10:00', '16:00', 'dodatna']));
validate(pr, 'E', 2, LONG + 1, intRule(1, 7));
validate(pr, 'F', 2, LONG + 1, intRule(1, 7));
validate(pr, 'G', 2, LONG + 1, intRule(1, 9));

// ---------------- Zadaci ----------------
const za = wb.addWorksheet('Zadaci');
header(za, [['Šifra', 9], ['Dan studije (4–14)', 10], ['Preporučeni termin', 14], ['Pridržavanje', 14]]);
validate(za, 'B', 2, TASKS + 1, intRule(4, 14));
validate(za, 'C', 2, TASKS + 1, listRule(['jutro', 'sredina dana', 'poslijepodne', 'večer']));
validate(za, 'D', 2, TASKS + 1, listRule(['da', 'djelomično', 'ne']));

// ---------------- Po sudioniku ----------------
const ps = wb.addWorksheet('Po sudioniku');
const P = `Provjere!$A$2:$A$${LONG + 1}`, PC = `Provjere!$C$2:$C$${LONG + 1}`, PG = `Provjere!$G$2:$G$${LONG + 1}`;
const ZA = `Zadaci!$A$2:$A$${TASKS + 1}`, ZD = `Zadaci!$D$2:$D$${TASKS + 1}`;
const dayCols = Array.from({ length: 14 }, (_, d) => [`D${d + 1}`, 5]);
header(ps, [['Šifra', 9],
	['KSS T0 (dani 1–3)', 10], ['Br. KSS T0', 8], ['KSS T1 (dani 12–14)', 10], ['Br. KSS T1', 8], ['Razlika KSS T1−T0', 10],
	...dayCols,
	['Dana s provjerom (od 14)', 10], ['Redovitost', 10], ['Ukupno provjera', 10],
	['Pridržavanje: da', 10], ['Pridržavanje: djelomično', 11], ['Pridržavanje: ne', 10], ['Udio „da”', 9],
	['Razlika WHO-5', 10], ['Ulazi u H1', 8], ['Ulazi u H2', 8],
	['H3: redovitost (H1 uzorak)', 11], ['H3: rang redovitosti', 10], ['H3: rang razlike WHO-5', 10],
	['H3: redovitost (H2 uzorak)', 11], ['H3: rang redovitosti (H2)', 10], ['H3: rang razlike KSS', 10], ['Započeo', 9]]);
// column letters
const L = (n) => { let s = ''; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
const C = {}; ['code', 'kss0', 'n0', 'kss1', 'n1', 'dk'].forEach((k, i) => (C[k] = L(i)));
for (let d = 1; d <= 14; d++) C[`d${d}`] = L(5 + d);
['days', 'reg', 'total', 'da', 'dj', 'ne', 'pda', 'dw', 'h1', 'h2', 'r1', 'rk1', 'rw', 'r2', 'rk2', 'rkss', 'st'].forEach((k, i) => (C[k] = L(20 + i)));
const last = N + 1;
for (let i = 1; i <= N; i++) {
	const r = i + 1, A = `$A${r}`;
	f(ps, `A${r}`, `Sudionici!A${r}`);
	f(ps, `${C.n0}${r}`, `COUNTIFS(${P},${A},${PC},">=1",${PC},"<=3",${PG},">=1")`);
	f(ps, `${C.kss0}${r}`, `IF(${C.n0}${r}=0,"",SUMIFS(${PG},${P},${A},${PC},">=1",${PC},"<=3")/${C.n0}${r})`);
	f(ps, `${C.n1}${r}`, `COUNTIFS(${P},${A},${PC},">=12",${PC},"<=14",${PG},">=1")`);
	f(ps, `${C.kss1}${r}`, `IF(${C.n1}${r}=0,"",SUMIFS(${PG},${P},${A},${PC},">=12",${PC},"<=14")/${C.n1}${r})`);
	f(ps, `${C.dk}${r}`, `IF(AND(${C.n0}${r}>=2,${C.n1}${r}>=2),${C.kss1}${r}-${C.kss0}${r},"")`);
	for (let d = 1; d <= 14; d++) f(ps, `${C[`d${d}`]}${r}`, `IF(COUNTIFS(${P},${A},${PC},${d})>0,1,0)`);
	f(ps, `${C.days}${r}`, `SUM(${C.d1}${r}:${C.d14}${r})`);
	f(ps, `${C.reg}${r}`, `${C.days}${r}/14`);
	f(ps, `${C.total}${r}`, `COUNTIF(${P},${A})`);
	f(ps, `${C.da}${r}`, `COUNTIFS(${ZA},${A},${ZD},"da")`);
	f(ps, `${C.dj}${r}`, `COUNTIFS(${ZA},${A},${ZD},"djelomično")`);
	f(ps, `${C.ne}${r}`, `COUNTIFS(${ZA},${A},${ZD},"ne")`);
	f(ps, `${C.pda}${r}`, `IF((${C.da}${r}+${C.dj}${r}+${C.ne}${r})=0,"",${C.da}${r}/(${C.da}${r}+${C.dj}${r}+${C.ne}${r}))`);
	f(ps, `${C.dw}${r}`, `'WHO-5'!P${r}`);
	f(ps, `${C.h1}${r}`, `'WHO-5'!S${r}`);
	f(ps, `${C.h2}${r}`, `IF(${C.dk}${r}="",0,1)`);
	f(ps, `${C.r1}${r}`, `IF(${C.h1}${r}=1,${C.reg}${r},"")`);
	f(ps, `${C.rk1}${r}`, `IF(${C.h1}${r}=1,COUNTIF($${C.r1}$2:$${C.r1}$${last},"<"&${C.r1}${r})+(COUNTIF($${C.r1}$2:$${C.r1}$${last},${C.r1}${r})+1)/2,"")`);
	f(ps, `${C.rw}${r}`, `IF(${C.h1}${r}=1,COUNTIF($${C.dw}$2:$${C.dw}$${last},"<"&${C.dw}${r})+(COUNTIF($${C.dw}$2:$${C.dw}$${last},${C.dw}${r})+1)/2,"")`);
	f(ps, `${C.r2}${r}`, `IF(${C.h2}${r}=1,${C.reg}${r},"")`);
	f(ps, `${C.rk2}${r}`, `IF(${C.h2}${r}=1,COUNTIF($${C.r2}$2:$${C.r2}$${last},"<"&${C.r2}${r})+(COUNTIF($${C.r2}$2:$${C.r2}$${last},${C.r2}${r})+1)/2,"")`);
	f(ps, `${C.rkss}${r}`, `IF(${C.h2}${r}=1,COUNTIF($${C.dk}$2:$${C.dk}$${last},"<"&${C.dk}${r})+(COUNTIF($${C.dk}$2:$${C.dk}$${last},${C.dk}${r})+1)/2,"")`);
	f(ps, `${C.st}${r}`, `IF(OR(${C.total}${r}>0,'WHO-5'!G${r}<>""),1,0)`);
	ps.getCell(`${C.reg}${r}`).numFmt = '0%';
	ps.getCell(`${C.pda}${r}`).numFmt = '0%';
	for (const k of ['kss0', 'kss1', 'dk']) ps.getCell(`${C[k]}${r}`).numFmt = '0.00';
}

// ---------------- Rezultati ----------------
const re = wb.addWorksheet('Rezultati');
re.getColumn(1).width = 52; re.getColumn(2).width = 14; re.getColumn(3).width = 70;
const rng = (sheet, col) => `'${sheet}'!$${col}$2:$${col}$${last}`;
const W = (col) => rng('WHO-5', col), S = (col) => rng('Po sudioniku', col);
const rows = [
	['UZORAK', null, null, true],
	['Započelo (barem jedna provjera ili T0)', `SUM(${S(C.st)})`, 'Prijavljeni koji su išta ispunili'],
	['Završilo oba WHO-5 (uzorak za H1)', `SUM(${W('S')})`, 'Prikazati kao: započelo X, završilo Y'],
	['Uzorak za H2 (≥2 procjene u danima 1–3 i 12–14)', `SUM(${S(C.h2)})`, ''],
	[null],
	['H1 — DOBROBIT (WHO-5, 0–100)', null, null, true],
	['T0 prosjek', `IFERROR(SUMIFS(${W('H')},${W('S')},1)/B3,"")`, 'Samo sudionici s oba mjerenja'],
	['T1 prosjek', `IFERROR(SUMIFS(${W('O')},${W('S')},1)/B3,"")`, ''],
	['Razlika: prosjek (T1−T0)', `IFERROR(AVERAGE(${W('P')}),"")`, 'Pozitivno = dobrobit porasla'],
	['Razlika: standardna devijacija', `IFERROR(STDEV.S(${W('P')}),"")`, ''],
	['Razlika: medijan', `IFERROR(MEDIAN(${W('P')}),"")`, ''],
	['t (zavisni uzorci)', `IFERROR(B9/(B10/SQRT(B3)),"")`, 't = prosjek razlika / (SD / √n)'],
	['df', `IF(B3>1,B3-1,"")`, ''],
	['p (dvosmjerno)', `IFERROR(T.DIST.2T(ABS(B12),B13),"")`, 'Provjeriti u JASP-u; ako razlike nisu normalne → Wilcoxon'],
	['Cohenov d_z', `IFERROR(B9/B10,"")`, '0,2 mali · 0,5 srednji · 0,8 velik učinak'],
	['Broj s porastom ≥ 10 bodova', `SUM(${W('Q')})`, 'Prag praktične značajnosti (Topp i sur., 2015)'],
	['Broj s padom ≥ 10 bodova', `SUM(${W('R')})`, ''],
	[null],
	['H2 — UMOR (Karolinska skala, 1–9)', null, null, true],
	['T0 prosjek (dani 1–3)', `IFERROR(SUMIFS(${S(C.kss0)},${S(C.h2)},1)/B4,"")`, ''],
	['T1 prosjek (dani 12–14)', `IFERROR(SUMIFS(${S(C.kss1)},${S(C.h2)},1)/B4,"")`, ''],
	['Razlika: prosjek (T1−T0)', `IFERROR(AVERAGE(${S(C.dk)}),"")`, 'Negativno = manje pospanosti (H2)'],
	['Razlika: standardna devijacija', `IFERROR(STDEV.S(${S(C.dk)}),"")`, ''],
	['t (zavisni uzorci)', `IFERROR(B22/(B23/SQRT(B4)),"")`, ''],
	['df', `IF(B4>1,B4-1,"")`, ''],
	['p (dvosmjerno)', `IFERROR(T.DIST.2T(ABS(B24),B25),"")`, ''],
	['Cohenov d_z', `IFERROR(B22/B23,"")`, ''],
	[null],
	['H3 — REDOVITOST I PROMJENA (Spearman)', null, null, true],
	['ρ: redovitost × razlika WHO-5', `IFERROR(CORREL(${S(C.rk1)},${S(C.rw)}),"")`, 'H3 očekuje pozitivnu vezu'],
	['p (aproksimacija)', `IFERROR(T.DIST.2T(ABS(B30*SQRT((B3-2)/(1-B30^2))),B3-2),"")`, ''],
	['ρ: redovitost × razlika KSS', `IFERROR(CORREL(${S(C.rk2)},${S(C.rkss)}),"")`, 'H3 očekuje negativnu vezu'],
	['p (aproksimacija)', `IFERROR(T.DIST.2T(ABS(B32*SQRT((B4-2)/(1-B32^2))),B4-2),"")`, ''],
	[null],
	['IZVEDIVOST (praktični doprinos)', null, null, true],
	['Prosječna redovitost (udio dana s provjerom)', `IFERROR(SUMIFS(${S(C.reg)},${S(C.total)},">0")/COUNTIF(${S(C.total)},">0"),"")`, 'Među onima koji su započeli'],
	['Prosječan broj provjera po sudioniku', `IFERROR(SUM(${S(C.total)})/COUNTIF(${S(C.total)},">0"),"")`, ''],
	['Pridržavanje preporuke: „da”', `IFERROR(SUM(${S(C.da)})/(SUM(${S(C.da)})+SUM(${S(C.dj)})+SUM(${S(C.ne)})),"")`, 'Udio svih odgovora'],
	['Pridržavanje preporuke: „djelomično”', `IFERROR(SUM(${S(C.dj)})/(SUM(${S(C.da)})+SUM(${S(C.dj)})+SUM(${S(C.ne)})),"")`, ''],
	['Aktivnih 14. dan (udio započetih)', `IFERROR(SUM(${S(C.d14)})/B2,"")`, 'Krivulja odustajanja: stupci D1–D14 u „Po sudioniku”'],
];
rows.forEach((row, i) => {
	const r = i + 1; const [label, formula, note, section] = row;
	if (label) re.getCell(`A${r}`).value = label;
	if (section) { re.getCell(`A${r}`).font = { bold: true, size: 12 }; re.getCell(`A${r}`).fill = HEAD.fill; return; }
	if (formula) { f(re, `B${r}`, formula); re.getCell(`B${r}`).numFmt = '0.00'; }
	if (note) { re.getCell(`C${r}`).value = note; re.getCell(`C${r}`).font = { color: { argb: 'FF76603F' } }; }
});
for (const r of [2, 3, 4, 13, 16, 17, 25]) re.getCell(`B${r}`).numFmt = '0';
for (const r of [14, 26, 31, 33]) re.getCell(`B${r}`).numFmt = '0.000';
for (const r of [36, 38, 39, 40]) re.getCell(`B${r}`).numFmt = '0%';

// ---------------- Kodna knjiga ----------------
const kk = wb.addWorksheet('Kodna knjiga');
header(kk, [['Varijabla', 28], ['Opis', 70], ['Raspon', 14]]);
[
	['Šifra', 'Pseudonim sudionika; poveznica s imenom čuva se odvojeno', 'P01–P60'],
	['WHO-5 #1–#5', 'Vedro i dobro raspoložen · smiren i opušten · aktivan i pun energije · budio se svjež i odmoran · svakodnevica ispunjena zanimljivim stvarima (posljednja 2 tjedna)', '0 nikada – 5 cijelo vrijeme'],
	['WHO-5 rezultat', 'Zbroj × 4 (Topp i sur., 2015)', '0–100'],
	['Kognitivna energija', 'Samoprocjena mentalne energije u trenutku provjere', '1–7'],
	['Fizička energija', 'Samoprocjena tjelesne energije u trenutku provjere', '1–7'],
	['Karolinska (KSS)', 'Pospanost u posljednjih 10 minuta (Åkerstedt i Gillberg, 1990)', '1 izrazito budan – 9 vrlo pospan'],
	['Dan studije', 'Dan od početka za tog sudionika (1. dan = prijava i WHO-5 T0)', '1–14'],
	['Termin', 'Obavijest u 10:00, 16:00 ili dodatna provjera na inicijativu sudionika', ''],
	['Pridržavanje', 'Je li najvažniji zadatak obavljen u preporučenom terminu', 'da / djelomično / ne'],
	['Redovitost', 'Broj dana s barem jednom provjerom / 14', '0–100 %'],
].forEach((r) => kk.addRow(r));
kk.eachRow((row) => row.eachCell((c) => { c.alignment = { wrapText: true, vertical: 'top' }; }));

// ---------------- optional sample data ----------------
if (SAMPLE) {
	let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
	const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
	let pr_r = 2, za_r = 2;
	for (let i = 1; i <= 40; i++) {
		const r = i + 1;
		const t0 = Array.from({ length: 5 }, () => ri(1, 4));
		for (let k = 0; k < 5; k++) wh.getCell(r, 2 + k).value = t0[k];
		if (i <= 32) for (let k = 0; k < 5; k++) wh.getCell(r, 9 + k).value = Math.min(5, t0[k] + ri(0, 1));
		const days = i <= 32 ? 14 : ri(2, 8);
		for (let d = 1; d <= days; d++) {
			if (rnd() < 0.15) continue;
			for (const slot of ['10:00', '16:00']) {
				const row = pr.getRow(pr_r++);
				row.getCell(1).value = code(i); row.getCell(3).value = d; row.getCell(4).value = slot;
				row.getCell(5).value = ri(2, 7); row.getCell(6).value = ri(2, 7); row.getCell(7).value = d <= 3 ? ri(4, 7) : ri(3, 6);
			}
			if (d >= 4) { const t = za.getRow(za_r++); t.getCell(1).value = code(i); t.getCell(2).value = d; t.getCell(3).value = 'jutro'; t.getCell(4).value = ['da', 'djelomično', 'ne'][ri(0, 2)]; }
		}
	}
}

wb.xlsx.writeFile(out).then(() => console.log('wrote', out));
module.exports = { C };
