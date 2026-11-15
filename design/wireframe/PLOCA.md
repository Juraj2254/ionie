# ionie · plan prije ekrana

Generirano iz [`src/plan.js`](src/plan.js) naredbom `npm run check`. Ne uređuj ručno.

**Proces, kao na hackathonu:** **1. Plan: ideja, AI, uvođenje korisnika, pristupačnost, vrijeme** ← ovdje smo → 2. Ekrani i tok iz specifikacije, s validatorom → 3. Low-fi u kodu (sivo, placeholder tekst) → 4. Hi-fi s brendom ionie

| Oznaka | Značenje |
|---|---|
| IZ IZVORA | piše u datoteci iz repozitorija |
| ODLUČENO | već odlučeno ili već u kodu |
| PRIJEDLOG | preporuka, čeka odluku |
| PRETPOSTAVKA | nema dokaza, piše kako provjeriti |
| NE | odbačeno, s razlogom |
| ODLUČI | odluka prije prvog ekrana |

## 1 · Ideja

*Što je točno ionie i koji problem rješava?*

- **I1 · IZ IZVORA · Ideja iz obrasca.** Nekoliko kratkih provjera energije dnevno, kognitivna i fizička energija na numeričkoj skali. Rješenje iz njih pronalazi osobni obrazac i preporučuje termin za najvažniji zadatak dana. Uz to personalizirane obavijesti i tjedni pregled.
  *Izvor:* `thesis/prijava-teme.md`
- **I2 · PRIJEDLOG · Jedna rečenica za proizvod.** "ionie tells you when to do today's hardest task, based on your own energy." Sve što ne služi toj rečenici ne ulazi u studiju.
- **I3 · PRETPOSTAVKA · Problem.** Zahtjevan posao ide u termin koji je slobodan u kalendaru, a ne u termin kad osoba ima energije. Posljedica: sporiji rad i više umora.
  *Provjera:* Anketa (zatvara se 15. 11.) to potvrđuje ili ruši.
  *Izvor:* `thesis/istrazivanje/anketa.md`
- **I4 · IZ IZVORA · Za koga.** Studenti i junior stručnjaci u digitalnom marketingu, 20–28 godina, digitalno pismeni. U studiji najmanje 30 osoba.
  *Izvor:* `thesis/PLAN.md`
- **I5 · NE · Što ionie nije.** Popis zadataka, kalendar, mjerač vremena, aplikacija za navike. Bez nizova dana i bodova: igrifikacija bi se miješala s učinkom preporuke (PLAN O1).
  *Izvor:* `thesis/PLAN.md`
- **I6 · IZ IZVORA · Iskreno o tržištu.** Oko deset izravnih konkurenata. Razlika prema njima je okvir (energija umjesto vremena), ne funkcija. Za rad to ne smeta: ionie je istraživački instrument, ne posao.
  *Izvor:* `research/market-overview.md`
- **I7 · IZ IZVORA · Rizik koji ostaje.** Cijela petlja ovisi o redovitom samobilježenju, a ono u aplikacijama za navike najčešće otpada. Zato je vrijeme korisnika glavna mjera dizajna (traka 5).
  *Izvor:* `CLAUDE.md`

**Glavna petlja**

| Korak | Što | Sekunde | Zahtjev | Pristupačnost |
|---|---|---|---|---|
| L1 · Provjera energije | 10:00 i 16:00, tri dodira | 10 | FZ2, FZ3 | gumbi 1–7, oba kraja opisana |
| L2 · Osobni obrazac | prosjek energije po bloku dana, zadnjih 14 dana | 0 | FZ6 | radi sam, korisnik ništa ne radi |
| L3 · Najvažniji zadatak | ujutro, jedan redak, od 4. dana | 15 | FZ4 | jučerašnji zadatak jednim dodirom |
| L4 · Preporuka termina | pravilo bira blok, uz "Based on…" | 3 | FZ5 | jedna rečenica, detalji na dodir |
| L5 · Jesi li obavio? | da / djelomično / ne, pri sljedećem otvaranju | 3 | FZ7 | može se preskočiti |
| L6 · Tjedni pregled | 7. i 14. dan | 30 | FZ8 | brojka i riječ uz svaku boju |

Petlja: nakon L5 sljedeći dan opet L1.

## 2 · AI

*Koji problem rješava AI? I treba li uopće?*

- **A0 · IZ IZVORA · Polazište.** Obrazac AI ne spominje. PLAN §3: preporuku daju pravila, "nema umjetne inteligencije". Pravila se ispisuju u 2.4, a svaka preporuka bilježi rule_id za poglavlje 3.
  *Izvor:* `thesis/PLAN.md`
- **A1 · PRIJEDLOG · Jedini posao za AI: razumjeti zadatak.** Korisnik upiše jedan redak ("finish thesis chapter 2.3"). AI ga razvrsta: kognitivni, fizički ili lagani. Pravilo onda bira blok po kognitivnoj ili po fizičkoj energiji. Korisnik potvrđuje jednim dodirom ili ispravlja.
  *Problem:* Fizička energija se danas bilježi, a preporuka je nikad ne koristi. Pitati korisnika svako jutro = još jedno pitanje.
- **A2 · NE · AI ne bira termin.** Termin bira pravilo koje se može ispisati u rad i ponoviti nad istim podacima. Neprozirna preporuka ne bi se obranila pred povjerenstvom ni prikazala u poglavlju 3.
  *Izvor:* `research/audience-research.md`
- **A3 · NE · Tjedni pregled AI rečenicama.** Brojke već računaju pravila. Rečenice iz predložaka su dovoljne, besplatne i uvijek iste.
- **A4 · NE · Chatbot za uvođenje korisnika.** Sporiji od tri gumba, teži za čitač zaslona i za umornog korisnika, nepredvidljiv.
- **A5 · NE · AI dijeli velik zadatak.** Zanimljivo, ali izvan obrasca i traži dodatno vrijeme korisnika.
- **A6 · PRETPOSTAVKA · Rizik prijedloga A1.** Najvažniji zadatak studenta gotovo je uvijek kognitivan: pisanje, učenje. Ako je tako, AI gotovo nikad ne mijenja preporuku.
  *Provjera:* U probnom testiranju (3–5 osoba) izbrojati koliko zadataka nije kognitivnih.
- **A7 · PRIJEDLOG · Kad AI ne radi.** Nema mreže, greška ili korisnik ne želi AI: zadatak je kognitivan (zadano). Korisnik ne čeka i ne dobiva dodatno pitanje.
- **A8 · PRIJEDLOG · Uvjeti ako AI ostaje.** Tekst zadatka odlazi vanjskom modelu: to mora pisati u privoli. U upitu nema imena ni e-pošte. Mali model (npr. Haiku 5.5); provjeriti uvjete obrade podataka. Novi FZ13 u PLAN §3 i red u dnevniku odstupanja.
- **A9 · ODLUČI · Poruka "human-made".** Landing stranica gradi se na poruci da je proizvod "human-made". AI u proizvodu tu poruku slabi. Moguća pomirba: "AI reads your task. A rule you can read picks the time."
  *Izvor:* `thesis/ciljevi-i-ideje.md`
- **A10 · PRIJEDLOG · Preporuka.** AI nije potreban da se ispuni obrazac. Ako ostaje, onda samo A1: potvrda jednim dodirom i zadana vrijednost bez AI-ja. Ako ne, 2.4 ostaje čista pravila i poruka "human-made" ostaje netaknuta.

## 3 · Uvođenje korisnika

*Što mora biti 1. dan, a što može čekati?*

**1. dan, redom**

| Korak | Što | Sekunde | Zahtjev | Pristupačnost |
|---|---|---|---|---|
| U1 · Pozivnica | poveznica iz regrutacije s oznakom kanala | 0 | 4.2 mjeri kanale | jedna poveznica za iOS i Android |
| U2 · Prijava | kod na e-poštu ili Google, bez lozinke | 20 | FZ1 | WCAG 3.3.8: ništa za pamćenje; kod se popunjava sam |
| U3 · Privola | sažetak u tri točke, puni tekst na dodir (HR) | 30 | FZ1, etika | jednostavan jezik, okvir nije unaprijed označen |
| U4 · Tri pitanja o sebi | dob, student ili zaposlen, radno vrijeme (HR) | 15 | 3.3 uzorak | samo gumbi, bez tipkanja |
| U5 · WHO-5 (T0) | pet čestica, jedna po ekranu (HR) | 45 | FZ10, H1 | lang="hr"; "Pitanje 2 od 5" se izgovara |
| U6 · Obavijesti | prvo rečenica zašto (10:00 i 16:00), tek onda sistemski upit | 10 | FZ3, FZ9 | ako odbije: podsjetnik e-poštom, bez kazne |
| U7 · Prva provjera | odmah, umjesto upute: uči se radeći | 10 | FZ2 | jedno pitanje po ekranu, dalje samo |
| U8 · Gotovo | "See you at 16:00." Ništa više. | 5 | kraj | bez animacije ako je Reduce motion |

- **U9 · PRIJEDLOG · Što čeka: postupno uvođenje.** 4. dan ujutro: najvažniji zadatak, objašnjen jednom rečenicom na licu mjesta. 7. dan: prvi tjedni pregled. Postavke nikad nisu obvezne. Faze studije su ujedno postupno uvođenje: nikad dvije nove stvari isti dan.
  *Izvor:* `thesis/PLAN.md`
- **U10 · NE · Izbačeno iz 1. dana.** Upute u slajdovima, avatar, ciljevi, profil, tema, dopuštenje za kalendar, obilazak sučelja.
- **U11 · PRIJEDLOG · Prekid usred uvođenja.** Tko izađe, vraća se točno na korak gdje je stao. Ništa se ne ispunjava dvaput.
- **U12 · ODLUČI · Platforma mijenja korak U6.** CLAUDE.md i PLAN O1 kažu PWA, a apps/mobile je Expo (nativno). Na iPhoneu PWA obavijesti rade tek nakon "Dodaj na početni zaslon", a to je dodatan i težak korak.
  *Izvor:* `apps/mobile/package.json`

## 4 · Pristupačnost

*Kako ionie radi za svakoga, i za umornog korisnika?*

- **P0 · PRIJEDLOG · Dizajn za najumorniji trenutak.** Korisnik ionie je po definiciji ponekad iscrpljen. Umor sužava pažnju i radnu memoriju poput kognitivne teškoće. Zato je mjera najumorniji trenutak dana, ne prosječan.
- **P1 · PRIJEDLOG · Standard.** WCAG 2.2 razina AA za sve ekrane, uz W3C smjernice za kognitivnu pristupačnost (COGA).
- **P2 · ODLUČENO · Skala kao gumbi, ne klizač.** Klizač je težak za motoriku i čitač zaslona. Sedam gumba, oba kraja opisana riječima ("Drained" / "Fully rested").
  *Izvor:* `apps/mobile/src/components/EnergyScale.tsx`
- **P3 · PRIJEDLOG · Veliki ciljevi dodira.** Najmanje 48 × 48 (WCAG 2.5.8 traži 24). Glavna radnja preko cijele širine, na dohvat palca.
- **P4 · ODLUČENO · Boja nikad sama.** Energija se vidi brojem i riječju, ne samo sjajem natrija. Tokeni već čuvaju kontrast: natrij nikad nije tekst na svijetloj podlozi.
  *Izvor:* `packages/ui-tokens/src`
- **P5 · PRIJEDLOG · Veći tekst.** Sučelje izdrži 200 % povećanja teksta (Dynamic Type, font scale) bez rezanja i bez vodoravnog pomicanja.
- **P6 · PRIJEDLOG · Čitač zaslona.** Svaki gumb ima ime, naslovi imaju ulogu naslova, napredak se izgovara. Hrvatske čestice (Karolinska, WHO-5, pridržavanje) nose lang="hr", da ih VoiceOver ne čita engleskim izgovorom.
- **P7 · PRIJEDLOG · Pokret.** Rive maskota i animacije poštuju "Reduce motion". Ništa ne treperi.
- **P8 · PRIJEDLOG · Bez vremenskih ograničenja.** Ništa ne istječe dok korisnik čita. Može prekinuti i nastaviti, a svaka radnja ima poništavanje.
- **P9 · PRIJEDLOG · Zvuk i vibracija samo kao dodatak.** Zvuk i vibracija nikad nisu jedini signal i mogu se isključiti.
- **P10 · PRIJEDLOG · Kako se provjerava.** U probnom testiranju: VoiceOver, TalkBack, 200 % teksta, jedna ruka. Nalazi idu u 2.3.

## 5 · Vrijeme korisnika

*Koliko ionie smije uzeti?*

**Vremenski budžet sudionika**

| Kada | Što | s/dan | Dana | Ukupno s |
|---|---|---|---|---|
| 1. dan | Uvođenje korisnika | 135 | 1 | 135 |
| 1.–3. dan | Provjere energije | 20 | 3 | 60 |
| 4.–14. dan | Provjere, zadatak, preporuka, pridržavanje | 41 | 11 | 451 |
| 7. i 14. dan | Tjedni pregled | 30 | 2 | 60 |
| 14. dan | Završno: WHO-5, 3 pitanja o korisnosti, 1 otvoreno | 180 | 1 | 180 |
| | **Ukupno** | | | **886 s ≈ 14,8 min** |

- **T0 · IZ IZVORA · Već obećano u anketi.** Provjera "oko 10 sekundi", dvaput dnevno. Prvi i zadnji dan upitnik "oko dvije minute". To je dogovor sa sudionikom i gornja granica.
  *Izvor:* `thesis/istrazivanje/anketa.md`
- **T1 · PRIJEDLOG · Obavijest otvara provjeru.** Dodir na obavijest vodi ravno na prvo pitanje, ne na početni ekran.
- **T2 · PRIJEDLOG · Bez gumba "Save".** Dodir na skali odmah vodi na sljedeće pitanje, treći dodir sprema. Današnji ekran provjere ima gumb Save: makne se.
  *Izvor:* `apps/mobile/src/app/index.tsx`
- **T3 · PRIJEDLOG · Zadatak u jednom retku.** Jučerašnji nedovršeni zadatak nudi se jednim dodirom. Tipkovnica se otvara sama.
- **T4 · PRIJEDLOG · Ništa za čitanje.** Preporuka je jedna rečenica: blok dana i "Based on…". Detalji na dodir.
- **T5 · PRIJEDLOG · Mjeri se, ne nagađa.** Trajanje svake provjere iz zapisa korištenja (FZ11). Cilj: medijan najviše 15 s. Ide u 3.5 i 4.6.
- **T6 · NE · Što krade vrijeme.** Nizovi dana, značke, početni ekran s grafovima, tutorijali, obvezne postavke, više od dvije obavijesti dnevno.
- **T7 · PRETPOSTAVKA · Oko 15 minuta u 14 dana je prihvatljivo.** Zbroj iz tablice lijevo. Nitko to još nije potvrdio.
  *Provjera:* Anketa i probno testiranje pokazuju je li i to previše.

## 6 · Odluke

*Što Juraj odlučuje prije prvog ekrana?*

- **D1 · ODLUČI · AI: da ili ne?.** Prijedlog: samo razumijevanje zadatka (A1), ili bez AI-ja. Mijenja FZ, privolu, 2.4 i poruku landinga.
- **D2 · ODLUČI · Platforma: PWA ili Expo?.** Mijenja korak s obavijestima (U12). Odluku upisati u PLAN O1 i CLAUDE.md.
- **D3 · ODLUČI · Poruka "human-made".** Ostaje li, i kako stoji uz AI (A9)?
- **D4 · IZ IZVORA · Rok.** PLAN §6: programsko rješenje spremno do 22. 11., studija kreće 23. 11. Danas je 15. 11.: ostaje sedam dana za ekrane, izradu i probno testiranje.
  *Izvor:* `thesis/PLAN.md`
- **D5 · PRIJEDLOG · Sljedeći korak.** Kad su D1–D3 odlučeni: ploča ekrana iz iste specifikacije, kao v0 na hackathonu. Jedan ekran za svaki korak iz trake 1 i 3.
