// One-page methodology proposal for the mentor. Usage: node metod.js <out.docx>
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType } = require('docx');
const pt = (n) => n * 2;
const P = (...r) => new Paragraph({ spacing: { after: 80 }, children: r.map((x) => new TextRun(x)) });
const H = (t) => new Paragraph({ spacing: { before: 160, after: 60 }, children: [new TextRun({ text: t, bold: true, size: pt(12), color: '3B2817' })] });
const cell = (t, i) => new TableCell({
	width: { size: i ? 72 : 28, type: WidthType.PERCENTAGE },
	shading: i === 0 ? { type: ShadingType.CLEAR, fill: 'F7F3EA', color: 'auto' } : undefined,
	margins: { top: 50, bottom: 50, left: 90, right: 90 },
	children: [new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: t, bold: i === 0, size: pt(10) })] })],
});
const T = (rows) => new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: rows.map((r) => new TableRow({ children: r.map(cell) })) });

const doc = new Document({
	styles: { default: { document: { run: { font: 'Calibri', size: pt(10.5), language: { value: 'hr-HR' } } } } },
	sections: [{ properties: { page: { margin: { top: 900, bottom: 900, left: 1000, right: 1000 } } }, children: [
		new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: 'Prijedlog metodologije empirijskog istraživanja', bold: true, size: pt(16) })] }),
		P({ text: 'Završni rad: ', color: '76603F' }, { text: 'Razvoj i ispitivanje programskog rješenja za planiranje radnog dana prema energetskim razinama korisnika', italics: true }),
		P({ text: 'Juraj Vešligaj, JMBAG 0321024347 · mentor Tomislav Krištof · 27. 10. 2026.', color: '76603F' }),
		H('Cilj (prema odobrenom obrascu)'),
		P('Utvrditi mijenja li redovito korištenje programskog rješenja percipiranu dobrobit i razinu subjektivnog umora korisnika u usporedbi s polaznom mjernom točkom.'),
		H('Hipoteze'),
		T([
			['H1 — dobrobit', 'Rezultat na upitniku WHO-5 viši je na završnom nego na polaznom mjerenju.'],
			['H2 — umor', 'Prosječna pospanost na Karolinskoj skali niža je u posljednja tri dana nego u prva tri dana.'],
			['H3 — redovitost', 'Sudionici koji redovitije koriste programsko rješenje imaju veću promjenu dobrobiti i umora.'],
			['Izvedivost', 'Opisno: udio dana s provjerom energije, pridržavanje preporučenog termina, odustajanje.'],
		]),
		H('Metoda'),
		T([
			['Vrsta', 'Kvantitativno empirijsko istraživanje.'],
			['Nacrt', 'Longitudinalni jednoskupinski nacrt s polaznim i završnim mjerenjem na istim sudionicima, bez kontrolne skupine, uz ponovljene dnevne samoprocjene (ekološka momentalna procjena).'],
			['Trajanje', '14 dana po sudioniku: dani 1–3 samo provjere energije (bez preporuka), dani 4–14 korištenje s preporukom termina. Planirano razdoblje: 23. 11. – 6. 12. 2026.'],
			['Uzorak', 'Prigodni uzorak, najmanje 30 sudionika (regrutira se oko 50): studenti i junior stručnjaci digitalnog marketinga; regrutacija kroz studentske grupe, LinkedIn i osobnu mrežu.'],
		]),
		H('Mjerni instrumenti i postupak'),
		T([
			['WHO-5 Well-Being Index', '5 čestica, ljestvica 0–5, rezultat 0–100 (Topp i sur., 2015). 1. dan (obuhvaća 2 tjedna prije korištenja) i 14. dan (obuhvaća 14 dana korištenja).'],
			['Karolinska skala pospanosti', '1 čestica, ljestvica 1–9 (Åkerstedt i Gillberg, 1990). Uz svaku provjeru energije u 10:00 i 16:00; polazna vrijednost = prosjek dana 1–3, završna = prosjek dana 12–14.'],
			['Zapisi o korištenju', 'Automatski: broj i vrijeme provjera energije, preporuke, odgovor o pridržavanju preporučenog termina.'],
			['Prihvaćanje tehnologije', '14. dan: 3 čestice (korisnost, jednostavnost, namjera korištenja; Davis, 1989), ljestvica 1–7, i jedno otvoreno pitanje.'],
		]),
		H('Obrada podataka'),
		P('Deskriptivna statistika; t-test za zavisne uzorke za H1 i H2 (Wilcoxonov test ako razlike nisu normalno raspodijeljene, Shapiro–Wilk); veličina učinka d_z; Spearmanova korelacija za H3; prag praktične značajnosti WHO-5 od 10 bodova (Topp i sur., 2015). Alat: JASP.'),
		H('Dodatno, za poglavlje 4'),
		P('Jednokratna anonimna anketa ciljane skupine (2. – 15. 11. 2026.): navike planiranja, doživljaj koncepta, kanali komunikacije. Na kraju poziv na sudjelovanje u 14-dnevnom istraživanju.'),
		H('Etika i ograničenja'),
		P('Informirani pristanak, dobrovoljnost i pravo na odustajanje, pseudonimizacija, pohrana podataka u EU. Ograničenja: bez kontrolne skupine promjena se ne može uzročno pripisati programskom rješenju; prigodni uzorak; samoprocjena; kratko trajanje; razdoblje ispitnih rokova.'),
	] }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(process.argv[2], b); console.log('ok'); });
