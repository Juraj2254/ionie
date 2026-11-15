// Generates the research kit (Croatian): protocol, participant texts, survey, messages, checklists.
// Usage: node kit.js <out.docx>
const fs = require('fs');
const {
	Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, Table, TableRow, TableCell,
	WidthType, ShadingType, TableOfContents, PageBreak, Footer, PageNumber, convertMillimetersToTwip,
} = require('docx');

const out = process.argv[2] || 'paket.docx';
const pt = (n) => n * 2;
const SODIUM_TINT = 'FFEDC2';

// ---------- helpers ----------
const run = (t) => typeof t === 'string' ? new TextRun(t) : new TextRun(t);
const p = (...parts) => new Paragraph({ children: parts.map(run) });
const b = (t) => ({ text: t, bold: true });
const i = (t) => ({ text: t, italics: true });
const ph = (t) => ({ text: `[${t}]`, highlight: 'yellow' });
const h1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, text: t, pageBreakBefore: true });
const h2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, text: t });
const h3 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_3, text: t });
const bullets = (items) => items.map((t) => new Paragraph({ bullet: { level: 0 }, children: (Array.isArray(t) ? t : [t]).map(run) }));
const nums = (items, ref = 'num') => items.map((t) => new Paragraph({ numbering: { reference: ref, level: 0 }, children: (Array.isArray(t) ? t : [t]).map(run) }));
const box = (lines) => new Table({
	width: { size: 100, type: WidthType.PERCENTAGE },
	rows: [new TableRow({ children: [new TableCell({
		shading: { type: ShadingType.CLEAR, fill: 'F7F3EA', color: 'auto' },
		margins: { top: 120, bottom: 120, left: 160, right: 160 },
		children: lines.map((l) => (l instanceof Paragraph ? l : new Paragraph({ children: (Array.isArray(l) ? l : [l]).map(run) }))),
	})] })],
});
const table = (head, rows, widths) => new Table({
	width: { size: 100, type: WidthType.PERCENTAGE },
	rows: [head, ...rows].map((r, ri) => new TableRow({
		tableHeader: ri === 0,
		children: r.map((c, ci) => new TableCell({
			width: widths ? { size: widths[ci], type: WidthType.PERCENTAGE } : undefined,
			shading: ri === 0 ? { type: ShadingType.CLEAR, fill: SODIUM_TINT, color: 'auto' } : undefined,
			margins: { top: 60, bottom: 60, left: 100, right: 100 },
			children: String(c).split('\n').map((line) => new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: line, bold: ri === 0 })] })),
		})),
	})),
});
const gap = () => new Paragraph({ children: [] });
// A questionnaire item: number, text, answer options (one line each).
const item = (n, text, options) => [
	new Paragraph({ keepNext: true, spacing: { before: 120, after: 40 }, children: [new TextRun({ text: `${n}. `, bold: true }), new TextRun({ text, bold: true })] }),
	...(options || []).map((o) => new Paragraph({ indent: { left: 400 }, spacing: { after: 0 }, children: [new TextRun(`○ ${o}`)] })),
];

const { WHO5_SCALE, WHO5_ITEMS, WHO5_UPUTA, STUDIJA, ANKETA } = require('./upitnici');
const items = (qs) => qs.flatMap((q) => item(q.id, q.tekst, q.odgovori));
const who5 = (prefix) => [
	p(i(WHO5_UPUTA)),
	...WHO5_ITEMS.flatMap((t, k) => item(`${prefix}${k + 1}`, t, WHO5_SCALE)),
];

// =====================================================================
const naslov = [
	new Paragraph({ alignment: AlignmentType.LEFT, spacing: { before: 2400, after: 120 }, children: [new TextRun({ text: 'Istraživački paket', bold: true, size: pt(32) })] }),
	new Paragraph({ spacing: { after: 480 }, children: [new TextRun({ text: 'ionie · 14-dnevno istraživanje i anketa o korisnicima', size: pt(16), color: '76603F' })] }),
	p('Završni rad: ', i('Razvoj i ispitivanje programskog rješenja za planiranje radnog dana prema energetskim razinama korisnika')),
	p('Juraj Vešligaj · Sveučilište Algebra Bernays · mentor Tomislav Krištof'),
	gap(),
	box([
		[b('Kako koristiti: '), 'tekstovi u okvirima kopiraju se doslovno (u Google Forms, programsko rješenje, WhatsApp, e-poštu). Žuto označeno ', ph('ovako'), ' treba popuniti.'],
		[b('Podaci: '), 'svi odgovori idu u tablicu ', i('Podaci i analiza.xlsx'), ' — ona sama računa rezultate za poglavlje 3.5.'],
		[b('Izvor plana: '), 'thesis/PLAN.md §4 i odobreni obrazac teme.'],
	]),
	gap(),
	new TableOfContents('Sadržaj', { hyperlink: true, headingStyleRange: '1-2' }),
];

// ---------------------------------------------------------------------
const pregled = [
	h1('1. Istraživanje na jednoj stranici'),
	p('Dva odvojena istraživanja. Anketa (A) je kratka i jednokratna, puni poglavlje 4.1 i ujedno regrutira sudionike za studiju (B). Studija (B) je obavezna prema obrascu i puni poglavlje 3.'),
	table(['', 'A — Anketa o korisnicima', 'B — 14-dnevna studija'], [
		['Kada', '2. – 15. 11. 2026.', '23. 11. – 6. 12. 2026.'],
		['Tko', 'što više (cilj 80–150)', 'najmanje 30 završenih (regrutirati ~50)'],
		['Trajanje za sudionika', '5–7 minuta, jednom', '2 × ~2 min (WHO-5) + dobrovoljno ~10 s, 2× dnevno'],
		['Alat', 'Google Forms ili Typeform', 'programsko rješenje ionie + e-pošta za WHO-5 14. dan'],
		['Poglavlje rada', '4.1 (i 4.2, 4.6 kroz UTM)', '3.1–3.6'],
	], [22, 39, 39]),
	gap(),
	h2('Tijek studije za jednog sudionika'),
	table(['Dan', 'Što sudionik radi', 'Što se mjeri'], [
		['1', 'prijava, privola, 3 pitanja o sebi, WHO-5', 'WHO-5 T0 (pokriva 2 tjedna prije)'],
		['1–3', 'provjera energije na obavijest u 10:00 i 16:00 (3 dodira)', 'Karolinska T0, osobni profil energije'],
		['4–14', 'isto + ujutro najvažniji zadatak → preporučeni termin; sljedeći put 1 dodir „jesi li ga obavio u terminu?”', 'pridržavanje, zapisi korištenja'],
		['12–14', 'isto', 'Karolinska T1 (isti termini kao 1–3)'],
		['14', 'WHO-5 + 3 pitanja o korisnosti + 1 otvoreno', 'WHO-5 T1 (pokriva točno 14 dana korištenja)'],
	], [10, 55, 35]),
	gap(),
	box([[b('Načelo: '), 'obavezna su samo dva WHO-5. Sve između je dobrovoljno i mjeri se. Tko malo koristi, ostaje u analizi — njegovo slabo korištenje je podatak za H3.']]),
	h2('Istraživačka pitanja i hipoteze'),
	table(['', 'Pitanje', 'Hipoteza', 'Test'], [
		['IP1', 'Mijenja li se percipirana dobrobit nakon korištenja?', 'H1: WHO-5 T1 > T0', 't-test za zavisne uzorke / Wilcoxon'],
		['IP2', 'Mijenja li se subjektivni umor?', 'H2: Karolinska T1 < T0', 't-test za zavisne uzorke / Wilcoxon'],
		['IP3', 'Je li redovitost korištenja povezana s promjenom?', 'H3: veća redovitost → veća promjena', 'Spearmanova korelacija'],
		['IP4', 'Je li pristup izvediv u stvarnim uvjetima?', 'opisno, bez hipoteze', 'udjeli, krivulja odustajanja'],
	], [8, 34, 28, 30]),
	p(i('Razina značajnosti 0,05, dvosmjerno. Uz p-vrijednost uvijek izvijestiti veličinu učinka (d_z) i broj sudionika s promjenom WHO-5 od barem 10 bodova (prag praktične značajnosti, Topp i sur., 2015).')),
];

// ---------------------------------------------------------------------
const prije = [
	h1('2. Prije početka — kontrolna lista'),
	h2('Odluke koje treba donijeti'),
	table(['Odluka', 'Prijedlog', 'Gotovo'], [
		['Jezik sučelja tijekom studije', 'Hrvatski za upitnike i provjeru energije (valjanost instrumenata ovisi o materinskom jeziku). Ime ionie i slogani mogu ostati na engleskom.', '☐'],
		['Etičko odobrenje', 'Pitati mentora traži li Sveučilište Algebra Bernays odobrenje etičkog povjerenstva za istraživanje s ljudima. Odgovor upisati u 3.4.', '☐'],
		['Prijevod WHO-5 i Karolinske skale', 'Službena hrvatska inačica nije pronađena. Provjeriti na službenoj stranici WHO-5 (Psychiatric Centre North Zealand); ako je nema, koristiti radni prijevod iz ovog paketa uz povratni prijevod: druga osoba neovisno prevede natrag na engleski, razlike se usklade. Postupak opisati u 3.4.', '☐'],
		['Rok čuvanja podataka', 'Do 30. 9. 2027., zatim brisanje. Upisati u privolu.', '☐'],
		['Kontakt za podršku', 'Pronaći službeni kontakt psihološke podrške za studente (npr. studentsko savjetovalište) i upisati u privolu.', '☐'],
		['Nagrada', 'Osobni energetski profil svima koji završe; po želji izvlačenje 2–3 poklon bona (ide u budžet 4.5).', '☐'],
	], [24, 66, 10]),
	h2('Tehnička priprema'),
	...bullets([
		'Tablica s pravim imenima i e-poštama sudionika čuva se ODVOJENO od podataka (lozinka, samo autor). U analizi postoji samo šifra P01–P60.',
		'Programsko rješenje izvozi provjere i zadatke u stupce kao u listovima „Provjere” i „Zadaci” u tablici.',
		'Obavijesti u 10:00 i 16:00 testirane na Androidu i iPhoneu (iPhone: samo ako je dodan na početni zaslon — zato podsjetnici idu i e-poštom).',
		'Pilot s 3–5 osoba kroz 2–3 dana prije 23. 11.: stižu li obavijesti, spremaju li se podaci, razumiju li se pitanja.',
	]),
];

// ---------------------------------------------------------------------
const tekstovi = [
	h1('3. Tekstovi za sudionike studije'),
	h2('3.1 Informativni list i privola'),
	box([
		[b('Poziv na sudjelovanje u istraživanju')],
		'Pozivam te da sudjeluješ u istraživanju za moj završni rad na Sveučilištu Algebra Bernays. Istraživanje ispituje može li programsko rješenje ionie, koje predlaže termin za najvažniji zadatak dana prema tvojoj razini energije, utjecati na dobrobit i umor.',
		[b('Što sudjelovanje znači. '), 'Istraživanje traje 14 dana. Prvi i četrnaesti dan ispunjavaš kratki upitnik od pet pitanja (oko 2 minute). Između toga ionie te dvaput dnevno podsjeti na provjeru energije (oko 10 sekundi), a od četvrtog dana predlaže termin za tvoj najvažniji zadatak. Svakodnevno korištenje je dobrovoljno.'],
		[b('Koji se podaci prikupljaju. '), 'Odgovori na upitnike, procjene energije i pospanosti, najvažniji zadatak dana (jedan redak) te podaci o tome kada i koliko koristiš programsko rješenje. Ne prikupljaju se zdravstveni podaci ni podaci s uređaja.'],
		[b('Zaštita podataka. '), 'U analizi se koristi samo šifra, nikad ime. Podaci se pohranjuju na poslužiteljima u Europskoj uniji, dostupni su samo autoru i čuvaju se do ', ph('30. 9. 2027.'), ', nakon čega se brišu. Rezultati se objavljuju samo skupno.'],
		[b('Tvoja prava. '), 'Sudjelovanje je dobrovoljno. Možeš odustati u bilo kojem trenutku bez navođenja razloga i bez ikakvih posljedica, te zatražiti uvid u svoje podatke ili njihovo brisanje na ', ph('e-pošta autora'), '.'],
		[b('Važno. '), 'ionie nije medicinski proizvod i ne procjenjuje zdravstveno stanje. Ako se dulje vrijeme osjećaš iscrpljeno ili loše, obrati se stručnoj osobi — ', ph('kontakt psihološke podrške za studente'), '.'],
		[b('Na kraju '), 'dobivaš svoj osobni energetski profil — kako ti se energija kretala kroz 14 dana.'],
		[b('Privola')],
		'☐ Pročitao/la sam informacije o istraživanju, imam najmanje 18 godina i pristajem sudjelovati te da se moji podaci obrađuju na opisani način.',
	]),
	h2('3.2 Upitnik 1. dana (T0)'),
	box([
		...items(STUDIJA.demografija),
		gap(),
		p(b('WHO-5')),
		...who5('W'),
		gap(),
		p(ph('RADNI PRIJEVOD — zamijeniti službenom hrvatskom inačicom ako postoji, inače provesti povratni prijevod. Izvornik: Topp i sur. (2015).')),
	]),
	h2('3.3 Provjera energije (u programskom rješenju, 2× dnevno)'),
	box([
		...items(STUDIJA.energija),
		gap(),
		p(ph('Karolinska skala pospanosti — RADNI PRIJEVOD (izvornik: Åkerstedt i Gillberg, 1990). E1 i E2 nisu standardizirani instrumenti nego podloga za preporuku termina.')),
	]),
	h2('3.4 Najvažniji zadatak i pridržavanje (dani 4–14)'),
	box([
		...items(STUDIJA.zadatak.slice(0, 1)),
		p(i('→ programsko rješenje prikazuje preporučeni termin i obrazloženje „Na temelju …”.')),
		...items(STUDIJA.zadatak.slice(1)),
	]),
	h2('3.5 Upitnik 14. dana (T1)'),
	box([
		p(b('WHO-5')),
		...who5('W'),
		gap(),
		p(b('Iskustvo s programskim rješenjem'), i(' (prema Davis, 1989; ljestvica 1–7)')),
		...items(STUDIJA.prihvacanje),
	]),
];

// ---------------------------------------------------------------------
const anketa = [
	h1('4. Anketa o korisnicima (studeni)'),
	p('Cilj: tko je ciljana skupina, kako planira dan, muči li je umor, kako doživljava koncept i gdje je na mreži. Puni poglavlje 4.1; pitanja o kanalima i cijeni pune 4.2 i 4.5. Na kraju se poziva u studiju.'),
	box([
		p(b('Uvod (prva stranica obrasca)')),
		ANKETA.uvod,
		ANKETA.pristanak,
		...ANKETA.dijelovi.flatMap((d) => [
			gap(),
			p(b(d.naslov)),
			...(d.podražaj ? [p(ph(d.podražaj))] : []),
			...items(d.pitanja),
		]),
	]),
	...ANKETA.napomene.map((t) => p(i(t))),
];

// ---------------------------------------------------------------------
const UTM = (src, med) => `https://ionie.io/anketa?utm_source=${src}&utm_medium=${med}&utm_campaign=anketa_studeni`;
const regrutacija = [
	h1('5. Regrutacija i poruke'),
	h2('5.1 Poveznice po kanalu'),
	p('Svaki kanal ima svoju poveznicu — tako se u 4.2 i 4.6 izvještavaju stvarne brojke (klik → anketa → prijava u studiju), a ne pretpostavke.'),
	table(['Kanal', 'Poveznica'], [
		['WhatsApp grupe', UTM('whatsapp', 'messaging')],
		['Facebook grupe', UTM('facebook', 'social')],
		['LinkedIn objava', UTM('linkedin', 'social')],
		['Instagram priča', UTM('instagram', 'social')],
		['Osobna poruka', UTM('direct', 'messaging')],
	], [22, 78]),
	p(i('Ako ankete još nema na ionie.io, ista se struktura parametara dodaje poveznici na Google Forms ili se koristi skraćivač s brojanjem klikova.')),
	h2('5.2 WhatsApp i Facebook grupe'),
	box(['Bok svima! 👋 Pišem završni rad o tome kako planirati dan prema razini energije, a ne samo prema satu. Anketa traje 5–7 minuta i potpuno je anonimna. Ako uz to želiš 14 dana besplatno isprobati programsko rješenje koje sam napravio, na kraju ankete se možeš prijaviti. Hvala unaprijed! 🙏', ph('poveznica s utm_source=whatsapp ili facebook')]),
	h2('5.3 LinkedIn objava'),
	box([
		'Kad ti je mozak zapravo najspremniji za najvažniji zadatak dana?',
		'Za završni rad na Sveučilištu Algebra Bernays napravio sam ionie — programsko rješenje koje iz kratkih provjera energije uči tvoj ritam i predlaže termin za najzahtjevniji zadatak.',
		'Tražim studente i junior stručnjake iz digitalnog marketinga za anketu od 5 minuta, a one koji žele — za 14-dnevno testiranje.',
		[ph('poveznica s utm_source=linkedin'), ''],
		'Svako dijeljenje puno znači. 🙌',
	]),
	h2('5.4 Osobna poruka'),
	box([['Bok ', ph('ime'), '! Radim istraživanje za završni rad i treba mi 14 dana tvoje pomoći — zapravo samo dvaput po 2 minute, sve ostalo je po želji. Zauzvrat dobiješ svoj osobni energetski profil. Može? ', ph('poveznica')]]),
	h2('5.5 E-poruke tijekom studije'),
	table(['Kada', 'Naslov', 'Tekst'], [
		['1. dan, ujutro', 'Dobrodošao/la u ionie — prvi korak', 'Hvala što sudjeluješ! Prvi korak: ispuni kratki upitnik (2 min) [poveznica] i uključi obavijesti. Sljedeća tri dana ionie samo uči tvoj ritam — dvaput dnevno pitat će te kako si.'],
		['4. dan', 'ionie sada zna tvoj ritam', 'Od danas ujutro upiši svoj najvažniji zadatak, a ionie će ti predložiti najbolji termin za njega.'],
		['14. dan', 'Zadnji korak (2 min) + tvoj energetski profil', 'Stigli smo do kraja! Ispuni završni upitnik [poveznica] — čim ga pošalješ, dobivaš svoj osobni energetski profil. Ovo je najvažniji odgovor u cijelom istraživanju, i kad nisi redovito koristio/la ionie.'],
		['15. dan', 'Podsjetnik: završni upitnik', 'Ako još nisi stigao/la — završni upitnik traje 2 minute [poveznica]. Hvala!'],
		['16. dan', 'Zadnji podsjetnik', 'Ovo je zadnji podsjetnik za završni upitnik [poveznica]. Tvoj odgovor vrijedi i ako si ionie koristio/la samo nekoliko dana.'],
		['nakon 16. dana', 'Hvala — tvoj energetski profil', 'Hvala na sudjelovanju! U privitku je tvoj energetski profil za 14 dana. Rezultati istraživanja bit će objavljeni u završnom radu.'],
	], [14, 26, 60]),
	p(b('Napomena: '), 'završni upitnik šalje se SVIMA, bez obzira na to koliko su koristili programsko rješenje. To je najvažnija pojedinačna mjera za veličinu uzorka.'),
];

// ---------------------------------------------------------------------
const provedba = [
	h1('6. Provedba — kontrolna lista po danima'),
	table(['Kada', 'Zadatak', '✓'], [
		['26. 10. – 1. 11.', 'odluke iz poglavlja 2 · pitanje mentoru (etika, prijevod) · anketa složena u Google Forms · poveznice po kanalu', '☐'],
		['2. 11.', 'anketa objavljena u svim kanalima', '☐'],
		['9. 11.', 'drugi krug objava (podsjetnik u grupama)', '☐'],
		['15. 11.', 'anketa zatvorena · izvoz u CSV · popis prijavljenih za studiju (odvojeno)', '☐'],
		['16. – 20. 11.', 'pilot s 3–5 osoba (2–3 dana) · popravci', '☐'],
		['21. – 22. 11.', 'šifre P01–P60 dodijeljene · e-poruka dobrodošlice spremna', '☐'],
		['23. 11. (1. dan)', 'dobrodošlica + WHO-5 T0 · provjera da su svi ispunili do kraja dana', '☐'],
		['24. – 25. 11.', 'svaki dan pogledati tko nema nijednu provjeru → kratka osobna poruka', '☐'],
		['26. 11. (4. dan)', 'e-poruka „ionie sada zna tvoj ritam” · preporuke uključene', '☐'],
		['svaki dan', 'izvoz provjera i zadataka u tablicu (ili jednom na kraju)', '☐'],
		['6. 12. (14. dan)', 'završni WHO-5 svima', '☐'],
		['7. – 8. 12.', 'podsjetnici · energetski profili poslani', '☐'],
		['9. 12.', 'konačni izvoz · tablica „Rezultati” · JASP', '☐'],
	], [20, 72, 8]),
	p(i('Datumi pretpostavljaju da svi sudionici počinju 23. 11. Ako netko krene kasnije, njegov „dan studije” računa se od njegovog 1. dana (stupac „Datum početka” u tablici).')),
];

// ---------------------------------------------------------------------
const obrada = [
	h1('7. Obrada i izvještavanje'),
	h2('7.1 Koraci'),
	...nums([
		'Izvoz WHO-5 (Google Forms ili programsko rješenje) → list „WHO-5”, stupci T0 #1–5 i T1 #1–5.',
		'Izvoz provjera → list „Provjere”; izvoz zadataka → list „Zadaci”.',
		'List „Rezultati” se sam izračuna. Prepisati brojke u 3.5.',
		'Za konačni test: listove „WHO-5” i „Po sudioniku” otvoriti u JASP-u (besplatan). T-Tests → Paired Samples: T0 i T1, uključiti Shapiro–Wilk, Wilcoxon i effect size. Correlation → Spearman.',
		'Ako je Shapiro–Wilk za razlike značajan (p < 0,05), izvijestiti Wilcoxonov test umjesto t-testa.',
		`Odgovore na otvorena pitanja (${ANKETA.otvorena.join(', ')}, O1) grupirati po temama; za svaku temu navesti broj odgovora i jedan doslovni citat.`,
	]),
	h2('7.2 Rečenice za poglavlje 3.5 (popuniti brojkama)'),
	box([
		['Istraživanje je započelo ', ph('X'), ' sudionika, a oba mjerenja dobrobiti ispunilo je ', ph('Y'), ' sudionika.'],
		['Rezultat na upitniku WHO-5 promijenio se s M = ', ph('T0'), ' na M = ', ph('T1'), ' (razlika M = ', ph('…'), ', SD = ', ph('…'), '), t(', ph('df'), ') = ', ph('…'), ', p = ', ph('…'), ', d_z = ', ph('…'), '. Porast od najmanje 10 bodova zabilježen je kod ', ph('n'), ' sudionika.'],
		['Prosječna procjena pospanosti na Karolinskoj skali iznosila je ', ph('T0'), ' u prva tri dana i ', ph('T1'), ' u posljednja tri dana, t(', ph('df'), ') = ', ph('…'), ', p = ', ph('…'), '.'],
		['Povezanost redovitosti korištenja i promjene dobrobiti iznosila je ρ = ', ph('…'), ' (p = ', ph('…'), ').'],
		['Sudionici su u prosjeku koristili programsko rješenje ', ph('…'), ' % dana, a preporučeni termin u potpunosti je poštovan u ', ph('…'), ' % slučajeva.'],
	]),
	p(b('Nulti rezultat je valjan rezultat. '), 'Ako razlike nisu značajne, to se izvještava jednako precizno i raspravlja u 3.6 (kratko trajanje, prosinac i ispitni rokovi, nema kontrolne skupine, samoprocjena).'),
];

// =====================================================================
const doc = new Document({
	creator: 'Juraj Vešligaj',
	title: 'Istraživački paket — ionie',
	features: { updateFields: true },
	numbering: { config: [{ reference: 'num', levels: [{ level: 0, format: 'decimal', text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 300 } } } }] }] },
	styles: {
		default: {
			document: { run: { font: 'Calibri', size: pt(11), language: { value: 'hr-HR' } }, paragraph: { spacing: { after: 100, line: 276 } } },
			heading1: { run: { font: 'Calibri', size: pt(20), bold: true, color: '3B2817' }, paragraph: { spacing: { after: 200 } } },
			heading2: { run: { font: 'Calibri', size: pt(14), bold: true, color: '3B2817' }, paragraph: { spacing: { before: 280, after: 120 } } },
			heading3: { run: { font: 'Calibri', size: pt(12), bold: true, color: '76603F' }, paragraph: { spacing: { before: 200, after: 80 } } },
		},
	},
	sections: [{
		properties: { page: { size: { width: convertMillimetersToTwip(210), height: convertMillimetersToTwip(297) }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
		footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Istraživački paket · ', color: '76603F', size: pt(9) }), new TextRun({ children: [PageNumber.CURRENT], color: '76603F', size: pt(9) })] })] }) },
		children: [...naslov, ...pregled, ...prije, ...tekstovi, ...anketa, ...regrutacija, ...provedba, ...obrada],
	}],
});
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(out, buf); console.log('wrote', out, buf.length); });
