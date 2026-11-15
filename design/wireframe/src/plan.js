// Single source of truth for the ionie planning board (stage 0: plan before screens).
// The Excalidraw board (src/board.js) and PLOCA.md (src/check-plan.mjs) are generated from it.
// Board text is Croatian (working material for the thesis); product copy examples are English.
//
// Card types keep the objectivity rule visible: what a source shows, what is decided,
// what is only recommended, what is assumed, what is rejected, what Juraj must decide.
//   dokaz       — stated in a source file (source is required)
//   odluka      — already decided or already in code (source is required)
//   prijedlog   — agent recommendation, waits for Juraj
//   pretpostavka — no evidence yet, says how to check it
//   ne          — rejected, with the reason
//   otvoreno    — decision for Juraj before the first screen
//
// A lane can hold a flow: steps in one row joined by arrows. A step carries seconds
// (time it costs the user), why (requirement it serves) and a11y (accessibility rule).

export const types = {
  dokaz: { label: 'IZ IZVORA', bg: '#e7f5ff', stroke: '#1971c2' },
  odluka: { label: 'ODLUČENO', bg: '#ebfbee', stroke: '#2f9e44' },
  prijedlog: { label: 'PRIJEDLOG', bg: '#fff9db', stroke: '#e67700' },
  pretpostavka: { label: 'PRETPOSTAVKA', bg: '#f3f0ff', stroke: '#7048e8', style: 'dashed' },
  ne: { label: 'NE', bg: '#f1f3f5', stroke: '#868e96' },
  otvoreno: { label: 'ODLUČI', bg: '#fff4e6', stroke: '#e8590c', width: 3 },
}

export const process = {
  title: 'Proces, kao na hackathonu',
  current: 0,
  steps: [
    'Plan: ideja, AI, uvođenje korisnika, pristupačnost, vrijeme',
    'Ekrani i tok iz specifikacije, s validatorom',
    'Low-fi u kodu (sivo, placeholder tekst)',
    'Hi-fi s brendom ionie',
  ],
}

export const lanes = [
  // ── 1 · Ideja ─────────────────────────────────────────────────────
  {
    id: 'I',
    title: '1 · Ideja',
    question: 'Što je točno ionie i koji problem rješava?',
    cards: [
      {
        id: 'I1', type: 'dokaz', title: 'Ideja iz obrasca',
        body: 'Nekoliko kratkih provjera energije dnevno, kognitivna i fizička energija na numeričkoj skali. Rješenje iz njih pronalazi osobni obrazac i preporučuje termin za najvažniji zadatak dana. Uz to personalizirane obavijesti i tjedni pregled.',
        source: 'thesis/prijava-teme.md',
      },
      {
        id: 'I2', type: 'prijedlog', title: 'Jedna rečenica za proizvod',
        body: '"ionie tells you when to do today\'s hardest task, based on your own energy."\nSve što ne služi toj rečenici ne ulazi u studiju.',
      },
      {
        id: 'I3', type: 'pretpostavka', title: 'Problem',
        body: 'Zahtjevan posao ide u termin koji je slobodan u kalendaru, a ne u termin kad osoba ima energije. Posljedica: sporiji rad i više umora.',
        check: 'Anketa (zatvara se 15. 11.) to potvrđuje ili ruši.',
        source: 'thesis/istrazivanje/anketa.md',
      },
      {
        id: 'I4', type: 'dokaz', title: 'Za koga',
        body: 'Studenti i junior stručnjaci u digitalnom marketingu, 20–28 godina, digitalno pismeni. U studiji najmanje 30 osoba.',
        source: 'thesis/PLAN.md',
      },
      {
        id: 'I5', type: 'ne', title: 'Što ionie nije',
        body: 'Popis zadataka, kalendar, mjerač vremena, aplikacija za navike. Bez nizova dana i bodova: igrifikacija bi se miješala s učinkom preporuke (PLAN O1).',
        source: 'thesis/PLAN.md',
      },
      {
        id: 'I6', type: 'dokaz', title: 'Iskreno o tržištu',
        body: 'Oko deset izravnih konkurenata. Razlika prema njima je okvir (energija umjesto vremena), ne funkcija. Za rad to ne smeta: ionie je istraživački instrument, ne posao.',
        source: 'research/market-overview.md',
      },
      {
        id: 'I7', type: 'dokaz', title: 'Rizik koji ostaje',
        body: 'Cijela petlja ovisi o redovitom samobilježenju, a ono u aplikacijama za navike najčešće otpada. Zato je vrijeme korisnika glavna mjera dizajna (traka 5).',
        source: 'CLAUDE.md',
      },
    ],
    flow: {
      title: 'Glavna petlja',
      loop: true,
      steps: [
        { id: 'L1', title: 'Provjera energije', body: '10:00 i 16:00\ntri dodira', seconds: 10, why: 'FZ2, FZ3', a11y: 'gumbi 1–7, oba kraja opisana' },
        { id: 'L2', title: 'Osobni obrazac', body: 'prosjek energije po bloku dana, zadnjih 14 dana', seconds: 0, why: 'FZ6', a11y: 'radi sam, korisnik ništa ne radi' },
        { id: 'L3', title: 'Najvažniji zadatak', body: 'ujutro, jedan redak, od 4. dana', seconds: 15, why: 'FZ4', a11y: 'jučerašnji zadatak jednim dodirom' },
        { id: 'L4', title: 'Preporuka termina', body: 'pravilo bira blok, uz "Based on…"', seconds: 3, why: 'FZ5', a11y: 'jedna rečenica, detalji na dodir' },
        { id: 'L5', title: 'Jesi li obavio?', body: 'da / djelomično / ne, pri sljedećem otvaranju', seconds: 3, why: 'FZ7', a11y: 'može se preskočiti' },
      ],
      branch: { from: 'L2', id: 'L6', title: 'Tjedni pregled', body: '7. i 14. dan', seconds: 30, why: 'FZ8', a11y: 'brojka i riječ uz svaku boju' },
    },
  },

  // ── 2 · AI ────────────────────────────────────────────────────────
  {
    id: 'A',
    title: '2 · AI',
    question: 'Koji problem rješava AI? I treba li uopće?',
    cards: [
      {
        id: 'A0', type: 'dokaz', title: 'Polazište',
        body: 'Obrazac AI ne spominje. PLAN §3: preporuku daju pravila, "nema umjetne inteligencije". Pravila se ispisuju u 2.4, a svaka preporuka bilježi rule_id za poglavlje 3.',
        source: 'thesis/PLAN.md',
      },
      {
        id: 'A1', type: 'prijedlog', title: 'Jedini posao za AI: razumjeti zadatak',
        body: 'Korisnik upiše jedan redak ("finish thesis chapter 2.3"). AI ga razvrsta: kognitivni, fizički ili lagani. Pravilo onda bira blok po kognitivnoj ili po fizičkoj energiji. Korisnik potvrđuje jednim dodirom ili ispravlja.',
        problem: 'Fizička energija se danas bilježi, a preporuka je nikad ne koristi. Pitati korisnika svako jutro = još jedno pitanje.',
      },
      {
        id: 'A2', type: 'ne', title: 'AI ne bira termin',
        body: 'Termin bira pravilo koje se može ispisati u rad i ponoviti nad istim podacima. Neprozirna preporuka ne bi se obranila pred povjerenstvom ni prikazala u poglavlju 3.',
        source: 'research/audience-research.md',
      },
      {
        id: 'A3', type: 'ne', title: 'Tjedni pregled AI rečenicama',
        body: 'Brojke već računaju pravila. Rečenice iz predložaka su dovoljne, besplatne i uvijek iste.',
      },
      {
        id: 'A4', type: 'ne', title: 'Chatbot za uvođenje korisnika',
        body: 'Sporiji od tri gumba, teži za čitač zaslona i za umornog korisnika, nepredvidljiv.',
      },
      {
        id: 'A5', type: 'ne', title: 'AI dijeli velik zadatak',
        body: 'Zanimljivo, ali izvan obrasca i traži dodatno vrijeme korisnika.',
      },
      {
        id: 'A6', type: 'pretpostavka', title: 'Rizik prijedloga A1',
        body: 'Najvažniji zadatak studenta gotovo je uvijek kognitivan: pisanje, učenje. Ako je tako, AI gotovo nikad ne mijenja preporuku.',
        check: 'U probnom testiranju (3–5 osoba) izbrojati koliko zadataka nije kognitivnih.',
      },
      {
        id: 'A7', type: 'prijedlog', title: 'Kad AI ne radi',
        body: 'Nema mreže, greška ili korisnik ne želi AI: zadatak je kognitivan (zadano). Korisnik ne čeka i ne dobiva dodatno pitanje.',
      },
      {
        id: 'A8', type: 'prijedlog', title: 'Uvjeti ako AI ostaje',
        body: 'Tekst zadatka odlazi vanjskom modelu: to mora pisati u privoli. U upitu nema imena ni e-pošte. Mali model (npr. Haiku 5.5); provjeriti uvjete obrade podataka. Novi FZ13 u PLAN §3 i red u dnevniku odstupanja.',
      },
      {
        id: 'A9', type: 'otvoreno', title: 'Poruka "human-made"',
        body: 'Landing stranica gradi se na poruci da je proizvod "human-made". AI u proizvodu tu poruku slabi. Moguća pomirba: "AI reads your task. A rule you can read picks the time."',
        source: 'thesis/ciljevi-i-ideje.md',
      },
      {
        id: 'A10', type: 'prijedlog', title: 'Preporuka',
        body: 'AI nije potreban da se ispuni obrazac. Ako ostaje, onda samo A1: potvrda jednim dodirom i zadana vrijednost bez AI-ja. Ako ne, 2.4 ostaje čista pravila i poruka "human-made" ostaje netaknuta.',
      },
    ],
  },

  // ── 3 · Uvođenje korisnika ───────────────────────────────────────
  {
    id: 'U',
    title: '3 · Uvođenje korisnika',
    question: 'Što mora biti 1. dan, a što može čekati?',
    flowFirst: true,
    flow: {
      title: '1. dan, redom',
      steps: [
        { id: 'U1', title: 'Pozivnica', body: 'poveznica iz regrutacije s oznakom kanala', seconds: 0, why: '4.2 mjeri kanale', a11y: 'jedna poveznica za iOS i Android' },
        { id: 'U2', title: 'Prijava', body: 'kod na e-poštu ili Google, bez lozinke', seconds: 20, why: 'FZ1', a11y: 'WCAG 3.3.8: ništa za pamćenje; kod se popunjava sam' },
        { id: 'U3', title: 'Privola', body: 'sažetak u tri točke, puni tekst na dodir (HR)', seconds: 30, why: 'FZ1, etika', a11y: 'jednostavan jezik, okvir nije unaprijed označen' },
        { id: 'U4', title: 'Tri pitanja o sebi', body: 'dob, student ili zaposlen, radno vrijeme (HR)', seconds: 15, why: '3.3 uzorak', a11y: 'samo gumbi, bez tipkanja' },
        { id: 'U5', title: 'WHO-5 (T0)', body: 'pet čestica, jedna po ekranu (HR)', seconds: 45, why: 'FZ10, H1', a11y: 'lang="hr"; "Pitanje 2 od 5" se izgovara' },
        { id: 'U6', title: 'Obavijesti', body: 'prvo rečenica zašto (10:00 i 16:00), tek onda sistemski upit', seconds: 10, why: 'FZ3, FZ9', a11y: 'ako odbije: podsjetnik e-poštom, bez kazne' },
        { id: 'U7', title: 'Prva provjera', body: 'odmah, umjesto upute: uči se radeći', seconds: 10, why: 'FZ2', a11y: 'jedno pitanje po ekranu, dalje samo' },
        { id: 'U8', title: 'Gotovo', body: '"See you at 16:00." Ništa više.', seconds: 5, why: 'kraj', a11y: 'bez animacije ako je Reduce motion' },
      ],
    },
    cards: [
      {
        id: 'U9', type: 'prijedlog', title: 'Što čeka: postupno uvođenje',
        body: '4. dan ujutro: najvažniji zadatak, objašnjen jednom rečenicom na licu mjesta. 7. dan: prvi tjedni pregled. Postavke nikad nisu obvezne. Faze studije su ujedno postupno uvođenje: nikad dvije nove stvari isti dan.',
        source: 'thesis/PLAN.md',
      },
      {
        id: 'U10', type: 'ne', title: 'Izbačeno iz 1. dana',
        body: 'Upute u slajdovima, avatar, ciljevi, profil, tema, dopuštenje za kalendar, obilazak sučelja.',
      },
      {
        id: 'U11', type: 'prijedlog', title: 'Prekid usred uvođenja',
        body: 'Tko izađe, vraća se točno na korak gdje je stao. Ništa se ne ispunjava dvaput.',
      },
      {
        id: 'U12', type: 'otvoreno', title: 'Platforma mijenja korak U6',
        body: 'CLAUDE.md i PLAN O1 kažu PWA, a apps/mobile je Expo (nativno). Na iPhoneu PWA obavijesti rade tek nakon "Dodaj na početni zaslon", a to je dodatan i težak korak.',
        source: 'apps/mobile/package.json',
      },
    ],
  },

  // ── 4 · Pristupačnost ────────────────────────────────────────────
  {
    id: 'P',
    title: '4 · Pristupačnost',
    question: 'Kako ionie radi za svakoga, i za umornog korisnika?',
    cards: [
      {
        id: 'P0', type: 'prijedlog', title: 'Dizajn za najumorniji trenutak',
        body: 'Korisnik ionie je po definiciji ponekad iscrpljen. Umor sužava pažnju i radnu memoriju poput kognitivne teškoće. Zato je mjera najumorniji trenutak dana, ne prosječan.',
      },
      {
        id: 'P1', type: 'prijedlog', title: 'Standard',
        body: 'WCAG 2.2 razina AA za sve ekrane, uz W3C smjernice za kognitivnu pristupačnost (COGA).',
      },
      {
        id: 'P2', type: 'odluka', title: 'Skala kao gumbi, ne klizač',
        body: 'Klizač je težak za motoriku i čitač zaslona. Sedam gumba, oba kraja opisana riječima ("Drained" / "Fully rested").',
        source: 'apps/mobile/src/components/EnergyScale.tsx',
      },
      {
        id: 'P3', type: 'prijedlog', title: 'Veliki ciljevi dodira',
        body: 'Najmanje 48 × 48 (WCAG 2.5.8 traži 24). Glavna radnja preko cijele širine, na dohvat palca.',
      },
      {
        id: 'P4', type: 'odluka', title: 'Boja nikad sama',
        body: 'Energija se vidi brojem i riječju, ne samo sjajem natrija. Tokeni već čuvaju kontrast: natrij nikad nije tekst na svijetloj podlozi.',
        source: 'packages/ui-tokens/src',
      },
      {
        id: 'P5', type: 'prijedlog', title: 'Veći tekst',
        body: 'Sučelje izdrži 200 % povećanja teksta (Dynamic Type, font scale) bez rezanja i bez vodoravnog pomicanja.',
      },
      {
        id: 'P6', type: 'prijedlog', title: 'Čitač zaslona',
        body: 'Svaki gumb ima ime, naslovi imaju ulogu naslova, napredak se izgovara. Hrvatske čestice (Karolinska, WHO-5, pridržavanje) nose lang="hr", da ih VoiceOver ne čita engleskim izgovorom.',
      },
      {
        id: 'P7', type: 'prijedlog', title: 'Pokret',
        body: 'Rive maskota i animacije poštuju "Reduce motion". Ništa ne treperi.',
      },
      {
        id: 'P8', type: 'prijedlog', title: 'Bez vremenskih ograničenja',
        body: 'Ništa ne istječe dok korisnik čita. Može prekinuti i nastaviti, a svaka radnja ima poništavanje.',
      },
      {
        id: 'P9', type: 'prijedlog', title: 'Zvuk i vibracija samo kao dodatak',
        body: 'Zvuk i vibracija nikad nisu jedini signal i mogu se isključiti.',
      },
      {
        id: 'P10', type: 'prijedlog', title: 'Kako se provjerava',
        body: 'U probnom testiranju: VoiceOver, TalkBack, 200 % teksta, jedna ruka. Nalazi idu u 2.3.',
      },
    ],
  },

  // ── 5 · Vrijeme korisnika ────────────────────────────────────────
  {
    id: 'T',
    title: '5 · Vrijeme korisnika',
    question: 'Koliko ionie smije uzeti?',
    budget: true,
    cards: [
      {
        id: 'T0', type: 'dokaz', title: 'Već obećano u anketi',
        body: 'Provjera "oko 10 sekundi", dvaput dnevno. Prvi i zadnji dan upitnik "oko dvije minute". To je dogovor sa sudionikom i gornja granica.',
        source: 'thesis/istrazivanje/anketa.md',
      },
      {
        id: 'T1', type: 'prijedlog', title: 'Obavijest otvara provjeru',
        body: 'Dodir na obavijest vodi ravno na prvo pitanje, ne na početni ekran.',
      },
      {
        id: 'T2', type: 'prijedlog', title: 'Bez gumba "Save"',
        body: 'Dodir na skali odmah vodi na sljedeće pitanje, treći dodir sprema. Današnji ekran provjere ima gumb Save: makne se.',
        source: 'apps/mobile/src/app/index.tsx',
      },
      {
        id: 'T3', type: 'prijedlog', title: 'Zadatak u jednom retku',
        body: 'Jučerašnji nedovršeni zadatak nudi se jednim dodirom. Tipkovnica se otvara sama.',
      },
      {
        id: 'T4', type: 'prijedlog', title: 'Ništa za čitanje',
        body: 'Preporuka je jedna rečenica: blok dana i "Based on…". Detalji na dodir.',
      },
      {
        id: 'T5', type: 'prijedlog', title: 'Mjeri se, ne nagađa',
        body: 'Trajanje svake provjere iz zapisa korištenja (FZ11). Cilj: medijan najviše 15 s. Ide u 3.5 i 4.6.',
      },
      {
        id: 'T6', type: 'ne', title: 'Što krade vrijeme',
        body: 'Nizovi dana, značke, početni ekran s grafovima, tutorijali, obvezne postavke, više od dvije obavijesti dnevno.',
      },
      {
        id: 'T7', type: 'pretpostavka', title: 'Oko 15 minuta u 14 dana je prihvatljivo',
        body: 'Zbroj iz tablice lijevo. Nitko to još nije potvrdio.',
        check: 'Anketa i probno testiranje pokazuju je li i to previše.',
      },
    ],
  },

  // ── 6 · Odluke ───────────────────────────────────────────────────
  {
    id: 'D',
    title: '6 · Odluke',
    question: 'Što Juraj odlučuje prije prvog ekrana?',
    cards: [
      {
        id: 'D1', type: 'otvoreno', title: 'AI: da ili ne?',
        body: 'Prijedlog: samo razumijevanje zadatka (A1), ili bez AI-ja. Mijenja FZ, privolu, 2.4 i poruku landinga.',
      },
      {
        id: 'D2', type: 'otvoreno', title: 'Platforma: PWA ili Expo?',
        body: 'Mijenja korak s obavijestima (U12). Odluku upisati u PLAN O1 i CLAUDE.md.',
      },
      {
        id: 'D3', type: 'otvoreno', title: 'Poruka "human-made"',
        body: 'Ostaje li, i kako stoji uz AI (A9)?',
      },
      {
        id: 'D4', type: 'dokaz', title: 'Rok',
        body: 'PLAN §6: programsko rješenje spremno do 22. 11., studija kreće 23. 11. Danas je 15. 11.: ostaje sedam dana za ekrane, izradu i probno testiranje.',
        source: 'thesis/PLAN.md',
      },
      {
        id: 'D5', type: 'prijedlog', title: 'Sljedeći korak',
        body: 'Kad su D1–D3 odlučeni: ploča ekrana iz iste specifikacije, kao v0 na hackathonu. Jedan ekran za svaki korak iz trake 1 i 3.',
      },
    ],
  },
]

// Time budget per participant over the 14-day study. Seconds per day; src/budget.js sums it.
// A row applies to a day range (days) or to listed days (onDays).
// Items reference flow steps by id so the numbers cannot drift from the steps above.
export const budget = {
  limits: { checkInSeconds: 15, studyMinutes: 15 },
  checkIn: ['L1'],
  rows: [
    { days: [1, 1], label: 'Uvođenje korisnika', items: ['U2', 'U3', 'U4', 'U5', 'U6', 'U7', 'U8'] },
    { days: [1, 3], label: 'Provjere energije', items: ['L1', 'L1'] },
    { days: [4, 14], label: 'Provjere, zadatak, preporuka, pridržavanje', items: ['L1', 'L1', 'L3', 'L4', 'L5'] },
    { onDays: [7, 14], label: 'Tjedni pregled', items: ['L6'] },
    { days: [14, 14], label: 'Završno: WHO-5, 3 pitanja o korisnosti, 1 otvoreno', seconds: 180 },
  ],
}
