// Upitnici i anketa kao podaci. Jedan izvor za kit.js (istraživački paket) i nacrt.js (dokument za mentora),
// kako bi oba dokumenta uvijek imala ista pitanja i isti redoslijed.

const WHO5_SCALE = ['Cijelo vrijeme (5)', 'Većinu vremena (4)', 'Više od pola vremena (3)', 'Manje od pola vremena (2)', 'Ponekad (1)', 'Nikada (0)'];
const WHO5_ITEMS = [
	'Bio/la sam vedar/vedra i dobro raspoložen/a.',
	'Bio/la sam smiren/a i opušten/a.',
	'Bio/la sam aktivan/aktivna i pun/a energije.',
	'Budio/la sam se svjež/a i odmoran/odmorna.',
	'Moj svakodnevni život bio je ispunjen stvarima koje me zanimaju.',
];
const WHO5_UPUTA = 'Za svaku tvrdnju označi odgovor koji najbolje opisuje kako si se osjećao/la tijekom posljednja dva tjedna.';
// Karolinska skala pospanosti: službeni hrvatski tekst iz Delegirane uredbe Komisije (EU) 2021/1341,
// Prilog I., Dodatak dijelu 1. (SL L 292, 16. 8. 2021.). Jedina izmjena: dodani ženski oblici (/a).
const KSS = ['1 — iznimno budan/a', '2 — vrlo budan/a', '3 — budan/a', '4 — donekle budan/a', '5 — ni budan/a ni pospan/a', '6 — neki znakovi pospanosti', '7 — pospan/a, ne treba se truditi da ostane budan/a', '8 — pospan/a, treba se malo potruditi da ostane budan/a', '9 — vrlo pospan/a, vrlo je teško ostati budan/a, bori se da ne zaspi'];
const LIKERT5 = ['1 — uopće se ne slažem', '2', '3 — niti se slažem niti se ne slažem', '4', '5 — potpuno se slažem'];
const LIKERT7 = ['1 — uopće se ne slažem', '2', '3', '4', '5', '6', '7 — potpuno se slažem'];

// 14-dnevna studija: demografija 1. dana, provjera energije, najvažniji zadatak, pitanja 14. dana.
const SKALA_ENERGIJE = ['1 — potpuno iscrpljen/a … 7 — potpuno odmoran/a (klizač 1–7)'];
const STUDIJA = {
	demografija: [
		{ id: 'D1', tekst: 'Koliko imaš godina?', odgovori: ['manje od 20', '20–22', '23–25', '26–28', 'više od 28'] },
		{ id: 'D2', tekst: 'Trenutačno si:', odgovori: ['student/ica', 'zaposlen/a', 'oboje'] },
		{ id: 'D3', tekst: 'Područje studija ili rada:', odgovori: ['digitalni marketing', 'drugo područje marketinga ili komunikacija', 'drugo'] },
	],
	energija: [
		{ id: 'E1', tekst: 'Koliko se sada osjećaš mentalno spremnim/om za zahtjevan zadatak?', odgovori: SKALA_ENERGIJE },
		{ id: 'E2', tekst: 'Kolika ti je sada tjelesna energija?', odgovori: SKALA_ENERGIJE },
		{ id: 'E3', tekst: 'Kako bi opisao/la svoju pospanost u posljednjih 10 minuta?', odgovori: KSS },
	],
	zadatak: [
		{ id: 'Z1', tekst: 'Koji ti je danas najvažniji zadatak? (jedan redak)', odgovori: ['slobodan unos'] },
		{ id: 'Z2', tekst: 'Jesi li jučerašnji najvažniji zadatak obavio/la u preporučenom terminu?', odgovori: ['da', 'djelomično', 'ne'] },
	],
	prihvacanje: [
		{ id: 'T1', tekst: 'Korištenje programskog rješenja pomoglo mi je bolje planirati radni dan.', odgovori: LIKERT7 },
		{ id: 'T2', tekst: 'Programsko rješenje bilo mi je jednostavno za korištenje.', odgovori: LIKERT7 },
		{ id: 'T3', tekst: 'Nastavio/la bih koristiti ovakvo programsko rješenje.', odgovori: LIKERT7 },
		{ id: 'O1', tekst: 'Što bi promijenio/la da ti programsko rješenje bude korisnije?', odgovori: ['slobodan unos'] },
	],
};

// Anketa o ciljanoj skupini. `cilj` je poglavlje rada koje pitanje puni (vidi nacrt.js).
const ANKETA = {
	uvod: 'Bok! Ovo je kratka anketa (oko 7 minuta) za moj završni rad o planiranju radnog dana prema razini energije. Anketa je anonimna, a odgovori se koriste samo skupno. Sudjelovanje je dobrovoljno i možeš odustati u bilo kojem trenutku.',
	pristanak: '☐ Imam najmanje 18 godina i pristajem sudjelovati.',
	dijelovi: [
		{
			naslov: 'Dio 1 — O tebi',
			pitanja: [
				{ id: 'A1', tekst: 'Koliko imaš godina?', odgovori: ['manje od 20', '20–22', '23–25', '26–28', 'više od 28'], cilj: '4.1' },
				{ id: 'A2', tekst: 'Trenutačno si:', odgovori: ['student/ica', 'zaposlen/a', 'oboje', 'ništa od navedenog'], cilj: '4.1' },
				{ id: 'A3', tekst: 'Područje studija ili rada:', odgovori: ['digitalni marketing', 'drugo područje marketinga ili komunikacija', 'IT', 'drugo'], cilj: '4.1' },
				{ id: 'A4', tekst: 'Kakvo ti je radno vrijeme?', odgovori: ['fiksno', 'fleksibilno', 'u smjenama', 'raspored predavanja', 'drugo'], cilj: '4.1' },
			],
		},
		{
			naslov: 'Dio 2 — Kako planiraš dan',
			pitanja: [
				{ id: 'A5', tekst: 'Kako planiraš radni dan? (više odgovora)', odgovori: ['ne planiram', 'u glavi', 'na papiru', 'kalendar (Google, Outlook…)', 'aplikacija za zadatke (Todoist, Notion…)', 'drugo'], cilj: '4.1' },
				{ id: 'A6', tekst: 'Koliko često ti najvažniji zadatak dana ostane neobavljen?', odgovori: ['nikad', 'rijetko', 'ponekad', 'često', 'gotovo uvijek'], cilj: '4.1' },
				{ id: 'A7', tekst: 'Jesi li ikad prestao/la koristiti aplikaciju ili alat za planiranje? Ako jesi, zašto? (više odgovora)', odgovori: ['nikad nisam koristio/la takav alat', 'i dalje koristim isti alat', 'zaboravio/la sam ga koristiti', 'unos mi je oduzimao previše vremena', 'nije mi pomogao', 'smetale su me obavijesti', 'trebalo ga je platiti', 'drugo'], cilj: '4.1 · zadržavanje' },
				{ id: 'A8', tekst: 'Opiši zadnji put kad ti zahtjevan zadatak nije uspio jer nisi imao/la energije. (neobavezno)', odgovori: ['slobodan unos'], cilj: '4.1' },
			],
		},
		{
			naslov: 'Dio 3 — Energija tijekom dana (1–5)',
			pitanja: [
				{ id: 'A9', tekst: 'Moja razina energije znatno se mijenja tijekom dana.', odgovori: LIKERT5, cilj: '4.1' },
				{ id: 'A10', tekst: 'Znam u koje doba dana sam najspremniji/a za zahtjevan rad.', odgovori: LIKERT5, cilj: '4.1' },
				{ id: 'A11', tekst: 'Zahtjevne zadatke često radim u trenutku kad za njih nemam energije.', odgovori: LIKERT5, cilj: '4.1' },
				{ id: 'A12', tekst: 'Do kraja radnog dana često sam iscrpljen/a.', odgovori: LIKERT5, cilj: '4.1' },
				{ id: 'A13', tekst: 'Volio/la bih da mi netko predloži kada raditi najzahtjevniji zadatak.', odgovori: LIKERT5, cilj: '4.1' },
				{ id: 'A14', tekst: 'Ime programskog rješenja je „ionie”. Što misliš da radi?', odgovori: ['slobodan unos'], cilj: '4.4' },
			],
		},
		{
			naslov: 'Dio 4 — Pogledaj kako radi ionie',
			podražaj: '3 zaslona programskog rješenja: provjera energije, preporučeni termin, tjedni pregled',
			pitanja: [
				{ id: 'A15', tekst: 'Ovo bi mi pomoglo bolje planirati dan.', odgovori: LIKERT7, cilj: '4.1' },
				{ id: 'A16', tekst: 'Ovo izgleda jednostavno za korištenje.', odgovori: LIKERT7, cilj: '4.1' },
				{ id: 'A17', tekst: 'Isprobao/la bih ovo.', odgovori: LIKERT7, cilj: '4.1' },
				{ id: 'A18', tekst: 'Koliko kratkih provjera energije dnevno bi ti bilo prihvatljivo?', odgovori: ['nijedna', '1', '2', '3', 'više od 3'], cilj: 'zadržavanje' },
				{ id: 'A19', tekst: 'Kako bi htio/la da te ionie podsjeti na provjeru energije? (više odgovora)', odgovori: ['obavijest na mobitelu', 'e-pošta', 'događaj u kalendaru', 'ne želim podsjetnike'], cilj: 'zadržavanje' },
				{ id: 'A20', tekst: 'Tjedni pregled moje energije (kada sam bio/la najspremniji/a) bio bi mi zanimljiv.', odgovori: LIKERT7, cilj: 'zadržavanje' },
				{ id: 'A21', tekst: 'Što ti se najviše sviđa, a što najmanje? (neobavezno)', odgovori: ['slobodan unos'], cilj: '4.4' },
			],
		},
		{
			naslov: 'Dio 5 — Gdje te možemo naći',
			pitanja: [
				{ id: 'A22', tekst: 'Gdje provodiš najviše vremena na mreži? (do 3 odgovora)', odgovori: ['Instagram', 'TikTok', 'LinkedIn', 'YouTube', 'Facebook', 'WhatsApp grupe', 'Discord', 'Reddit', 'drugo'], cilj: '4.2' },
				{ id: 'A23', tekst: 'Kako bi najradije saznao/la za novu aplikaciju za produktivnost?', odgovori: ['preporuka prijatelja', 'Instagram', 'TikTok', 'LinkedIn', 'studentske grupe', 'pretraga u trgovini aplikacija', 'drugo'], cilj: '4.2' },
				{ id: 'A24', tekst: 'Koliko mjesečno plaćaš za aplikacije za produktivnost?', odgovori: ['ništa', 'do 5 €', '5–10 €', 'više od 10 €'], cilj: '4.5' },
				{ id: 'A25', tekst: 'Kako si došao/la do ove ankete?', odgovori: ['WhatsApp', 'Facebook grupa', 'LinkedIn', 'Instagram', 'osobna poruka', 'drugo'], cilj: '4.2 · 4.6' },
			],
		},
		{
			naslov: 'Kraj',
			pitanja: [
				{ id: 'A26', tekst: 'Želiš li 14 dana besplatno isprobati ionie i sudjelovati u istraživanju?', odgovori: ['da — vodi na zaseban obrazac za prijavu (e-pošta se NE sprema uz anonimne odgovore)', 'ne'], cilj: 'regrutacija' },
			],
		},
	],
	// Napomene za provedbu (u paketu i u dokumentu za mentora)
	napomene: [
		'A14 je namjerno prije zaslona kako prikaz ne bi utjecao na odgovor.',
		'A25 je rezerva za praćenje kanala: Google Forms ne bilježi oznake poveznica (UTM), pa svaki kanal dobiva unaprijed ispunjenu poveznicu s odabranim odgovorom u A25.',
		'Prijava u studiju (A26) vodi na zaseban obrazac, kako se e-pošta nikad ne bi spremila uz anonimne odgovore.',
	],
	otvorena: ['A8', 'A14', 'A21'],
};

module.exports = { WHO5_SCALE, WHO5_ITEMS, WHO5_UPUTA, KSS, LIKERT5, LIKERT7, STUDIJA, ANKETA };
