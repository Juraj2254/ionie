// Nacrt istraživanja za mentora (studeni 2026.), jedna stranica. Usage: node nacrt.js <out.docx>
// "# " = naslov (podebljan), "- " = natuknica, ostalo običan odlomak. Prazni retci se preskaču.
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, LevelFormat } = require('docx');

const TEKST = `
# Nacrt istraživanja (dorađeno 15. 11. 2026.)
Juraj Vešligaj, mentor Tomislav Krištof. Tema: Razvoj i ispitivanje programskog rješenja za planiranje radnog dana prema energetskim razinama korisnika

# Cilj
Provjeriti mijenjaju li se dobrobit i umor korisnika nakon dva tjedna korištenja aplikacije. Aplikacija dvaput dnevno, u 10 i 16 sati, pita korisnika kako stoji s energijom. Na temelju toga predlaže radi li najvažniji zadatak dana ujutro (9–12 h) ili poslijepodne (14–17 h).

# Istraživačka pitanja i hipoteze
- Mijenja li se dobrobit? H1: rezultat na WHO-5 na kraju je viši nego na početku.
- Mijenja li se umor? H2: pospanost na Karolinskoj skali u zadnja tri dana niža je nego u prva tri.
- Ovisi li promjena o tome koliko se aplikacija koristi? H3: tko češće radi provjeru energije, ima veću promjenu.
- Može li se ovo provesti u praksi? Bez hipoteze: koliko dana ljudi koriste aplikaciju, drže li se predloženog termina i kad odustaju.

# Sudionici
- Studenti i mladi zaposleni u digitalnom marketingu, od 18 godina naviše, uglavnom 20–28.
- Cilj je 30 koji završe (oba WHO-5). Poziva se oko 50, jer se očekuje da 30–40 % odustane.
- Poziv ide izravno na prijavu za testiranje kroz studentske grupe na WhatsAppu i Facebooku, LinkedIn i kolege sa studija, a i na kraju ankete. Prijave su otvorene do 22. 11.
- Svi počinju istog dana. Tko se prijavi kasnije, ne ulazi u ovu skupinu.
- Dani se broje od zajedničkog početka 23. 11., a ne od dana registracije. Tko aplikaciju prvi put otvori nakon 2. dana, ne ulazi u analize hipoteza, nego samo u opisni dio.

# Tijek: 17 dana, od ponedjeljka 23. 11. do srijede 9. 12.
- 1. dan: prijava, privola i potvrda punoljetnosti, dob, status, područje, WHO-5. WHO-5 pita za zadnja dva tjedna, dakle za vrijeme prije aplikacije.
- 1.–3. dan (pon–sri): samo provjere energije, bez prijedloga termina. Pospanost iz tih dana je početna vrijednost.
- 4.–17. dan: ujutro sudionik upiše najvažniji zadatak i dobije predloženi blok. Idući dan odgovori je li ga obavio u tom bloku.
- 15.–17. dan (pon–sri): pospanost iz tih dana je završna vrijednost. Početna i završna mjerenja tako padaju na iste dane u tjednu, a nijedno nije vikendom.
- 17. dan navečer: WHO-5, tri pitanja o korisnosti i jednostavnosti i jedno otvoreno pitanje. WHO-5 tada pokriva točno 14 dana s prijedlogom termina (4.–17. dan).
- Obavezna su samo dva WHO-5. Na mjerne dane (1.–3. i 15.–17.) sudionike se uz obavijest i e-poštom moli za obje provjere. Ostale dane koriste aplikaciju koliko žele.
- Prije početka aplikaciju dva dana isproba 3–5 osoba.

# Tko ulazi u analizu i što s onima koji odustanu
- H1: svi s oba WHO-5. Završni WHO-5 šalje se e-poštom svima, i onima koji su prestali koristiti aplikaciju.
- H2: najmanje 3 od 6 provjera u prva tri dana i 3 od 6 u zadnja tri dana, svaki put barem jedna jutarnja i jedna poslijepodnevna.
- H3: korištenje je udio dana 4.–14. s barem jednom provjerom.
- Podaci koji nedostaju ne nadomještaju se. Prikazuje se koliko ih je počelo, a koliko ušlo u svaku analizu, a oni koji su odustali uspoređuju se s ostalima po početnim vrijednostima.

# Kako aplikacija bira termin
Uspoređuje prosjek kognitivne energije iz jutarnjih i poslijepodnevnih provjera od prvog dana do jučer. Predlaže blok s višim prosjekom ako je razlika barem 0,5 boda. Ako je razlika manja ili podataka ima premalo, predlaže jutro i to bilježi. Uz dvije provjere dnevno aplikacija može birati samo između jutra i poslijepodneva, pa će tako pisati i u radu.

# Instrumenti u aplikaciji
- Uz nacrt šaljem službenu verziju svih pitanja (v1.0).
- Tekst WHO-5 i Karolinske skale u aplikaciji se ne mijenja. Prikazuje se jedno pitanje po zaslonu.
- Vlastita pitanja (procjena energije, najvažniji zadatak, pridržavanje, pitanja o korisnosti i demografija) mogu se nakon probnog testiranja 20.–22. 11. jezično pojednostaviti. Ljestvice se pri tome ne mijenjaju, a pitanja se ne dodaju niti uklanjaju.
- Sve razlike bit će u tablici usklađenosti u prilogu rada. Konačnu verziju šaljem Vam na znanje 22. 11., prije početka. Nakon početka se pitanja više ne mijenjaju.
- Aplikacija uz svaki odgovor sprema oznaku pitanja i verziju teksta, pa se svaki rezultat može povezati sa službenom verzijom.
- Molim Vas potvrdu odgovara li Vam takav postupak.

# Mjerenje i obrada
- WHO-5: pet pitanja o zadnja dva tjedna, rezultat 0–100. Službenog hrvatskog prijevoda nema (provjereno na službenoj stranici WHO-5), pa koristim vlastiti prijevod uz neovisan povratni prijevod na engleski. Oba idu u prilog rada.
- Karolinska skala: jedno pitanje o pospanosti, 1–9. Hrvatski tekst je službeni, iz Delegirane uredbe Komisije (EU) 2021/1341.
- Umor se u radu mjeri kao pospanost. Pospanost je jedan dio umora, pa je to navedeno i kao ograničenje. Mentalna i tjelesna energija iz provjera prikazuju se kao dopuna.
- H1 i H2: t-test za zavisne uzorke ili Wilcoxonov test. H3: Spearmanova korelacija. Ostalo opisno, u JASP-u.

# Podaci
- Podaci iz aplikacije spremaju se u bazu u EU (Supabase). Sudionik vidi samo svoje podatke, a sve podatke vidim samo ja.
- Za analizu se koriste šifre umjesto imena. Popis šifri i e-adresa čuva se odvojeno.
- Sve se briše nakon obrane, najkasnije 30. 9. 2027.
- Punoljetnost se potvrđuje u prijavi za testiranje i u privoli u aplikaciji.

# Anketa
- Anonimna, 27 pitanja, oko 7 minuta: https://forms.gle/DuFVL99J7RJCaVeY7. Ispravljeno prema Vašim komentarima. Razredi se više ne preklapaju, „Ne planiram” je zaseban odgovor, a prije pitanja o aplikaciji jasno piše da se ocjenjuju opis, zasloni i film. Uvod je prije pristanka, a prijava na testiranje je zaseban obrazac.
- Rezultati idu u plan digitalnog nastupa, ne u hipoteze.

# Ograničenja
- Nema kontrolne skupine, uzorak je prigodan i dijelom iz moje mreže, a sve su samoprocjene.
- Kratko trajanje i učinak novosti. Istraživanje pada u vrijeme kolokvija i pred blagdane.
- Pospanost je samo dio umora, a preporuka razlikuje samo jutro i poslijepodne.
- Anketu dijelim prijateljima i u grupama, pa su namjera korištenja i spremnost na plaćanje vjerojatno optimističnije nego na tržištu.

# Otvoreno pitanje
- Treba li za ovo istraživanje odobrenje etičkog povjerenstva?
`;

const children = TEKST.trim().split('\n').filter((l) => l.trim()).map((l) => {
	if (l.startsWith('# ')) return new Paragraph({ spacing: { before: 120, after: 40 }, children: [new TextRun({ text: l.slice(2), bold: true })] });
	if (l.startsWith('- ')) return new Paragraph({ numbering: { reference: 'n', level: 0 }, spacing: { after: 0 }, children: [new TextRun(l.slice(2))] });
	return new Paragraph({ spacing: { after: 40 }, children: [new TextRun(l)] });
});

const doc = new Document({
	creator: 'Juraj Vešligaj',
	title: 'Nacrt istraživanja',
	styles: { default: { document: { run: { font: 'Calibri', size: 22, language: { value: 'hr-HR' } } } } },
	numbering: { config: [{ reference: 'n', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', style: { paragraph: { indent: { left: 360, hanging: 240 } } } }] }] },
	sections: [{ children }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(process.argv[2] || 'nacrt.docx', b); console.log('ok', process.argv[2]); });
