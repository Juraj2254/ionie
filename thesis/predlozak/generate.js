// Generates the završni rad template (Croatian, Algebra Bernays).
// Usage: node build.js <output.docx>
const fs = require('fs');
const {
	Document, Packer, Paragraph, TextRun, AlignmentType, LevelFormat, LevelSuffix,
	TableOfContents, Footer, PageNumber, NumberFormat, SequentialIdentifier,
	Table, TableRow, TableCell, WidthType, BorderStyle, PageBreak, HeadingLevel, SimpleField, SectionType,
	convertMillimetersToTwip,
} = require('docx');

const out = process.argv[2] || 'zavrsni.docx';
const FONT = 'Times New Roman';
const pt = (n) => n * 2; // half-points

// ---------- helpers ----------
const P = (text, opts = {}) => new Paragraph({ children: [new TextRun(text)], ...opts });
const blank = (n = 1) => Array.from({ length: n }, () => new Paragraph({ children: [] }));
// Highlighted placeholder: everything inside [ ] must be replaced or deleted before submission.
const U = (text) => new Paragraph({ children: [new TextRun({ text: `[${text}]`, style: 'Uputa' })] });
const H1 = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_1 });
const H1n = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_1, numbering: false });
const H2 = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_2 });
const center = (text, size, bold = false, before = 0, after = 0) => new Paragraph({
	alignment: AlignmentType.CENTER,
	spacing: { before, after, line: 276 },
	children: [new TextRun({ text, size: pt(size), bold })],
});
const pageNumFooter = () => new Footer({
	children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT] })] })],
});

const TITLE_HR = 'Razvoj i ispitivanje programskog rješenja za planiranje radnog dana prema energetskim razinama korisnika';
const TITLE_EN = 'Development and Evaluation of a Software Solution for Workday Planning Based on User Energy Levels';

// ---------- title pages ----------
const naslovnica = [
	center('SVEUČILIŠTE ALGEBRA BERNAYS', 14, true, 0, 60),
	center('Preddiplomski studij digitalnog marketinga', 12, false, 0, 0),
	center('ZAVRŠNI RAD', 16, true, 3200, 360),
	center(TITLE_HR, 18, true, 0, 0),
	center('Juraj Vešligaj', 14, false, 1600, 0),
	center('Zagreb, siječanj 2027.', 12, false, 4200, 0),
	new Paragraph({ children: [new PageBreak()] }),
];

const unutarnja = [
	center('SVEUČILIŠTE ALGEBRA BERNAYS', 14, true, 0, 60),
	center('Preddiplomski studij digitalnog marketinga', 12, false, 0, 0),
	center('ZAVRŠNI RAD', 16, true, 2000, 360),
	center(TITLE_HR, 18, true, 0, 0),
	center('Student:', 12, true, 1800, 0),
	center('Juraj Vešligaj, JMBAG 0321024347', 12, false, 0, 0),
	center('Mentor:', 12, true, 480, 0),
	new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 276 }, children: [
		new TextRun({ text: '[titula]', style: 'Uputa' }), new TextRun(' Tomislav Krištof'),
	] }),
	center('Zagreb, siječanj 2027.', 12, false, 3000, 0),
];

// ---------- front matter ----------
const frontTitle = (text) => new Paragraph({ style: 'NaslovUvodni', text });
const prednji = [
	new Paragraph({ style: 'NaslovUvodni', pageBreakBefore: true, text: 'Zahvala' }),
	U('Neobavezno. Kratka zahvala mentoru i sudionicima istraživanja. Ako se ne koristi, obrisati cijelu stranicu.'),
	new Paragraph({ children: [new PageBreak()] }),

	frontTitle('Sažetak'),
	U('150–250 riječi, treće lice. Problem, cilj, metoda (programsko rješenje i longitudinalno istraživanje na najmanje 30 sudionika, WHO-5 i Karolinska skala pospanosti), glavni rezultati, plan digitalnog nastupa, zaključak.'),
	new Paragraph({ children: [new TextRun({ text: 'Ključne riječi: ', bold: true }), new TextRun({ text: '[3–5 pojmova, odvojeni točkom sa zarezom]', style: 'Uputa' })] }),
	new Paragraph({ children: [new PageBreak()] }),

	new Paragraph({ style: 'NaslovUvodni', children: [new TextRun(TITLE_EN)] }),
	frontTitle('Summary'),
	U('Prijevod sažetka na engleski jezik.'),
	new Paragraph({ children: [new TextRun({ text: 'Keywords: ', bold: true }), new TextRun({ text: '[3–5 terms, separated by semicolons]', style: 'Uputa' })] }),
	new Paragraph({ children: [new PageBreak()] }),

	frontTitle('Sadržaj'),
	new TableOfContents('Sadržaj', { hyperlink: true, headingStyleRange: '1-3' }),
];

// ---------- main body ----------
const slika = (n, opis) => [
	new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '[ovdje umetnuti sliku]', style: 'Uputa' })] }),
	new Paragraph({ style: 'Caption', children: [new TextRun('Slika '), new SimpleField(`SEQ Slika \\* ARABIC`, String(n)), new TextRun(`. ${opis}`)] }),
	new Paragraph({ style: 'Izvor', children: [new TextRun('Izvor: izrada autora')] }),
];

const cell = (text, bold = false) => new TableCell({
	width: { size: 50, type: WidthType.PERCENTAGE },
	children: [new Paragraph({ style: 'Tablica', children: [new TextRun({ text, bold })] })],
});
const tablica = (n, opis, rows) => [
	new Paragraph({ style: 'Caption', keepNext: true, children: [new TextRun('Tablica '), new SimpleField(`SEQ Tablica \\* ARABIC`, String(n)), new TextRun(`. ${opis}`)] }),
	new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: rows.map((r, i) => new TableRow({ tableHeader: i === 0, children: r.map((t) => cell(t, i === 0)) })) }),
	new Paragraph({ style: 'Izvor', children: [new TextRun('Izvor: izrada autora')] }),
];

const tijelo = [
	H1('Uvod'),
	U('≈ 800 riječi. Problem (organizacija radnog dana uz promjenjivu razinu energije), cilj rada, istraživačko pitanje, metode, struktura rada po poglavljima.'),

	H1('Teorijska i razvojna podloga programskog rješenja'),
	H2('Dnevne energetske oscilacije i kognitivna spremnost korisnika'),
	U('≈ 1.200 riječi, teorijski dio. Pink (2018); Åkerstedt i Gillberg (1990); Rijavec i Ljubin Golub (2018). Samo nužan kontekst.'),
	H2('Self-tracking kao osnova za personalizaciju digitalnih rješenja'),
	U('≈ 1.000 riječi, teorijski dio. Pri prvoj pojavi uvesti hrvatski pojam samopraćenje i dalje koristiti njega. Feng i sur. (2021); Davis (1989); Granić i Marangunić (2019); Krelja Kurelović i sur. (2014).'),
	H2('Razvoj programskog rješenja, funkcionalni zahtjevi i dizajn'),
	U('≈ 1.600 riječi. Funkcionalni zahtjevi FZ1–FZ12 (thesis/PLAN.md §3), arhitektura, vizualni identitet.'),
	...slika(1, '[Naziv slike]'),
	H2('Logika preporuke termina i korisničko sučelje'),
	U('≈ 1.200 riječi. Pravila preporuke termina u cijelosti (thesis/PLAN.md §3), zasloni sučelja.'),

	H1('Istraživanje utjecaja programskog rješenja na dobrobit i umor korisnika'),
	H2('Cilj istraživanja'),
	U('≈ 300 riječi. Istraživačka pitanja i hipoteze H1–H3.'),
	H2('Metodologija istraživanja'),
	U('≈ 700 riječi. Longitudinalni nacrt, 14 dana, polazno i završno mjerenje, statistička obrada.'),
	H2('Uzorak i ispitanici'),
	U('≈ 400 riječi. Najmanje 30 sudionika, studenti i junior stručnjaci digitalnog marketinga, način regrutacije, osipanje.'),
	H2('Mjerni instrumenti i postupak prikupljanja podataka'),
	U('≈ 700 riječi. WHO-5 (Topp i sur., 2015), Karolinska skala pospanosti (Åkerstedt i Gillberg, 1990), zapisi o korištenju, privola.'),
	...tablica(1, '[Naziv tablice]', [['Mjerna točka', 'Instrument'], ['1. dan', 'WHO-5'], ['14. dan', 'WHO-5']]),
	H2('Rezultati istraživanja'),
	U('≈ 1.200 riječi. Deskriptivna statistika, H1–H3, izvedivost.'),
	H2('Rasprava rezultata'),
	U('≈ 700 riječi. Tumačenje, ograničenja (bez kontrolne skupine, samoprocjena, kratko trajanje), preporuke za daljnji razvoj.'),

	H1('Plan digitalnog nastupa programskog rješenja'),
	H2('Analiza ciljane korisničke skupine'),
	U('≈ 800 riječi. Rezultati ankete.'),
	H2('Prijedlog kanala privlačenja korisnika'),
	U('≈ 600 riječi.'),
	H2('Taktike digitalnog marketinga po kanalu'),
	U('≈ 700 riječi.'),
	H2('Sadržaj prema kanalima'),
	U('≈ 700 riječi.'),
	H2('Budžet digitalnih marketinških aktivnosti'),
	U('≈ 400 riječi.'),
	H2('Metrike praćenja digitalnih marketinških aktivnosti'),
	U('≈ 500 riječi.'),
	H2('Izvedbeni plan digitalnih marketinških aktivnosti'),
	U('≈ 500 riječi.'),

	H1('Zaključak'),
	U('≈ 700 riječi. Odgovor na istraživačko pitanje, doprinos, ograničenja, daljnji razvoj.'),
	// Pravilnik o završnom radu, čl. 14: potpis iza zaključka.
	new Paragraph({ spacing: { before: 480 }, children: [new TextRun({ italics: true, text: '„Pod punom odgovornošću pismeno potvrđujem da je ovo moj autorski rad čiji niti jedan dio nije nastao kopiranjem ili plagiranjem tuđeg sadržaja. Prilikom izrade rada koristio sam tuđe materijale navedene u popisu literature, ali nisam kopirao niti jedan njihov dio, osim citata za koje sam naveo autora i izvor te ih jasno označio znakovima navodnika. U slučaju da se u bilo kojem trenutku dokaže suprotno, spreman sam snositi sve posljedice uključivo i poništenje javne isprave stečene dijelom i na temelju ovoga rada“.' })] }),
	new Paragraph({ spacing: { before: 360 }, alignment: AlignmentType.LEFT, children: [new TextRun('U Zagrebu, '), new TextRun({ text: '[datum]', style: 'Uputa' })] }),
	new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: 480 }, children: [new TextRun('______________________________')] }),
	new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun('Juraj Vešligaj')] }),
];

// ---------- references (Harvard, UNSW) ----------
const ref = (parts) => new Paragraph({ style: 'Literatura', children: parts.map((p) => typeof p === 'string' ? new TextRun(p) : new TextRun({ text: p.i, italics: true })) });
const literatura = [
	H1n('Literatura'),
	ref(["Åkerstedt, T & Gillberg, M 1990, 'Subjective and objective sleepiness in the active individual', ", { i: 'International Journal of Neuroscience' }, ', vol. 52, no. 1–2, str. 29–37, doi:10.3109/00207459008994241.']),
	ref(["Davis, FD 1989, 'Perceived usefulness, perceived ease of use, and user acceptance of information technology', ", { i: 'MIS Quarterly' }, ', vol. 13, no. 3, str. 319–340, doi:10.2307/249008.']),
	ref(["Feng, S, Mäntymäki, M, Dhir, A & Salmela, H 2021, 'How self-tracking and the quantified self promote health and well-being: systematic review', ", { i: 'Journal of Medical Internet Research' }, ', vol. 23, no. 9, e25171, doi:10.2196/25171.']),
	ref(["Granić, A & Marangunić, N 2019, 'Technology acceptance model in educational context: a systematic literature review', ", { i: 'British Journal of Educational Technology' }, ', vol. 50, no. 5, str. 2572–2593, doi:10.1111/bjet.12864.']),
	ref(["Krelja Kurelović, E, Tomljanović, J & Bronić, K 2014, 'Uporaba aplikacija u oblaku kod studenata', ", { i: 'Zbornik Veleučilišta u Rijeci' }, ', vol. 2, no. 1, str. 13–26.']),
	ref(["Linardon, J, Cuijpers, P, Carlbring, P, Messer, M & Fuller-Tyszkiewicz, M 2019, 'The efficacy of app-supported smartphone interventions for mental health problems: a meta-analysis of randomized controlled trials', ", { i: 'World Psychiatry' }, ', vol. 18, no. 3, str. 325–336, doi:10.1002/wps.20673.']),
	ref(['Pink, DH 2018, ', { i: 'When: the scientific secrets of perfect timing' }, ', Riverhead Books, New York.']),
	ref(["Rijavec, M & Ljubin Golub, T 2018, 'Zanesenost u akademskim aktivnostima i dobrobit studenata', ", { i: 'Psihologijske teme' }, ', vol. 27, no. 3, str. 519–541, doi:10.31820/pt.27.3.9.']),
	ref(["Topp, CW, Østergaard, SD, Søndergaard, S & Bech, P 2015, 'The WHO-5 Well-Being Index: a systematic review of the literature', ", { i: 'Psychotherapy and Psychosomatics' }, ', vol. 84, no. 3, str. 167–176, doi:10.1159/000376585.']),

	H1n('Popis slika'),
	new TableOfContents('Popis slika', { hyperlink: true, captionLabelIncludingNumbers: 'Slika' }),
	H1n('Popis tablica'),
	new TableOfContents('Popis tablica', { hyperlink: true, captionLabelIncludingNumbers: 'Tablica' }),

	H1n('Prilozi'),
	new Paragraph({ style: 'Heading2', numbering: false, text: 'Prilog 1. Upitnik WHO-5' }),
	U('Hrvatska inačica upitnika.'),
	new Paragraph({ style: 'Heading2', numbering: false, text: 'Prilog 2. Karolinska skala pospanosti' }),
	U('Hrvatska inačica skale.'),
	new Paragraph({ style: 'Heading2', numbering: false, text: 'Prilog 3. Anketni upitnik' }),
	U('Anketa o ciljanoj korisničkoj skupini.'),
	new Paragraph({ style: 'Heading2', numbering: false, text: 'Prilog 4. Vizualni identitet programskog rješenja' }),
	U('Sažetak priručnika vizualnog identiteta.'),
];

// ---------- document ----------
const margins = {
	top: convertMillimetersToTwip(25), bottom: convertMillimetersToTwip(25),
	left: convertMillimetersToTwip(30), right: convertMillimetersToTwip(25),
	header: convertMillimetersToTwip(12.5), footer: convertMillimetersToTwip(12.5),
};
const page = { size: { width: convertMillimetersToTwip(210), height: convertMillimetersToTwip(297) }, margin: margins };

const doc = new Document({
	creator: 'Juraj Vešligaj',
	title: TITLE_HR,
	description: 'Završni rad, Sveučilište Algebra Bernays',
	features: { updateFields: true },
	numbering: {
		config: [{
			reference: 'naslovi',
			levels: [
				{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', suffix: LevelSuffix.SPACE, alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 0, hanging: 0 } }, run: { font: FONT, bold: true, size: pt(16) } } },
				{ level: 1, format: LevelFormat.DECIMAL, text: '%1.%2.', suffix: LevelSuffix.SPACE, alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 0, hanging: 0 } }, run: { font: FONT, bold: true, size: pt(14) } } },
				{ level: 2, format: LevelFormat.DECIMAL, text: '%1.%2.%3.', suffix: LevelSuffix.SPACE, alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 0, hanging: 0 } }, run: { font: FONT, bold: true, size: pt(12) } } },
			],
		}],
	},
	styles: {
		default: {
			document: {
				run: { font: FONT, size: pt(12), language: { value: 'hr-HR' } },
				paragraph: { alignment: AlignmentType.JUSTIFIED, spacing: { line: 360, after: 120 } },
			},
			heading1: {
				run: { font: FONT, size: pt(16), bold: true, color: '000000' },
				paragraph: { alignment: AlignmentType.LEFT, pageBreakBefore: true, keepNext: true, spacing: { before: 0, after: 360, line: 276 }, numbering: { reference: 'naslovi', level: 0 } },
			},
			heading2: {
				run: { font: FONT, size: pt(14), bold: true, color: '000000' },
				paragraph: { alignment: AlignmentType.LEFT, keepNext: true, spacing: { before: 360, after: 180, line: 276 }, numbering: { reference: 'naslovi', level: 1 } },
			},
			heading3: {
				run: { font: FONT, size: pt(12), bold: true, color: '000000' },
				paragraph: { alignment: AlignmentType.LEFT, keepNext: true, spacing: { before: 240, after: 120, line: 276 }, numbering: { reference: 'naslovi', level: 2 } },
			},
		},
		paragraphStyles: [
			{ id: 'NaslovUvodni', name: 'Naslov uvodni', basedOn: 'Normal', next: 'Normal', quickFormat: true,
				run: { size: pt(16), bold: true }, paragraph: { alignment: AlignmentType.LEFT, keepNext: true, spacing: { after: 360, line: 276 } } },
			{ id: 'Caption', name: 'caption', basedOn: 'Normal', next: 'Normal', quickFormat: true,
				run: { size: pt(11) }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 120, after: 0, line: 276 } } },
			{ id: 'Izvor', name: 'Izvor', basedOn: 'Normal', next: 'Normal', quickFormat: true,
				run: { size: pt(10) }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 240, line: 276 } } },
			{ id: 'Tablica', name: 'Tekst tablice', basedOn: 'Normal', quickFormat: true,
				run: { size: pt(11) }, paragraph: { alignment: AlignmentType.LEFT, spacing: { before: 40, after: 40, line: 240 } } },
			{ id: 'Literatura', name: 'Literatura', basedOn: 'Normal', quickFormat: true,
				paragraph: { alignment: AlignmentType.LEFT, indent: { left: 567, hanging: 567 }, spacing: { after: 160, line: 276 } } },
		],
		characterStyles: [
			{ id: 'Uputa', name: 'Uputa (obrisati prije predaje)', basedOn: 'DefaultParagraphFont', quickFormat: true,
				run: { highlight: 'yellow', color: '595959' } },
		],
	},
	sections: [
		{ properties: { page }, children: [...naslovnica, ...unutarnja] },
		{ properties: { type: SectionType.NEXT_PAGE, page: { ...page, pageNumbers: { start: 1, formatType: NumberFormat.LOWER_ROMAN } } }, footers: { default: pageNumFooter() }, children: prednji },
		{ properties: { type: SectionType.NEXT_PAGE, page: { ...page, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } } }, footers: { default: pageNumFooter() }, children: [...tijelo, ...literatura] },
	],
});

Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(out, buf); console.log('wrote', out, buf.length, 'bytes'); });
