# Građa za poglavlje 4 — Plan digitalnog nastupa

Građa i dijagrami iz kojih nastaje poglavlje 4 (4.1–4.7). Pravila građe u `AGENTS.md`; format natuknice: `[pokazano | zaključeno | pretpostavka]` + izvor + datum. Dijagrami su Mermaid; prije prelaska u Word renderiraju se u PNG (mermaid-cli ili mermaid.live) i umeću u `generate.js` kroz `slika()`.

## 4.1. Ciljana skupina (pokazano iz izvora)

- [pokazano] Ciljana skupina: 20–28 godina, digitalno pismeni, korisnici aplikacija za produktivnost.
  Izvor: `AGENTS.md`, odjeljak *Digital marketing plan*. Datum: 15. 11. 2026.
- [pokazano] Kanali za privlačenje: Instagram reels, LinkedIn, studentske zajednice (WhatsApp i Facebook grupe), osobna mreža autora.
  Izvor: `thesis/prijava-teme.md`. Datum: 15. 11. 2026.
- [pretpostavka] Točan profil, motivacije i kanali koje skupina stvarno koristi — čeka rezultate ankete (zatvorena 15. 11.) i persone u `analysis/`.
  Izvor: `thesis/grada/README.md` (mapa 4.1). Datum: 15. 11. 2026.

## 4.2–4.3. Kanali i taktike — lijevak privlačenja

Organsko najprije, za pilot fazu (`AGENTS.md`). Svaki kanal nosi UTM poveznicu (`PLAN.md` §5), pa regrutacija daje stvarne brojke od klika do prijave.

```mermaid
flowchart TD
    K["Kanali privlačenja (organski)"] --> I["Instagram reels"]
    K --> L["LinkedIn"]
    K --> S["Studentske zajednice (WhatsApp / Facebook)"]
    K --> M["Osobna mreža autora"]
    I --> LP["Landing stranica ionie.io (lista čekanja)"]
    L --> LP
    S --> LP
    M --> LP
    LP --> P["Prijava u studiju"]
```

- [pokazano] Zadržavanje korisnika gradi se na obavijestima za dnevnu provjeru energije i tjednom pregledu energetskog obrasca.
  Izvor: `AGENTS.md`, *Digital marketing plan*. Datum: 15. 11. 2026.

## 4.7. Izvedbeni plan — vremenska crta

Datumi prema `PLAN.md` §6 (ciklus B, predaja 29. 1. 2027.).

```mermaid
gantt
    title Izvedbeni plan digitalnog nastupa
    dateFormat YYYY-MM-DD
    section Priprema
    Landing + lista čekanja          : 2026-10-26, 2026-11-01
    Anketa objavljena (UTM po kanalu): 2026-11-02, 2026-11-15
    section Studija
    Analiza ankete + pisanje 4.1     : 2026-11-16, 2026-11-22
    Studija 14 dana (regrutacija)    : 2026-11-23, 2026-12-06
    section Analiza i predaja
    Pisanje 4.2-4.7 + analiza        : 2026-12-07, 2026-12-15
    Nacrt mentoru                    : milestone, 2026-12-15, 0d
    Predaja lektoriranog rada        : milestone, 2027-01-29, 0d
```

## 4.3.–4.6. E-bilten (newsletter) nakon studije — alati, pravila, trošak, metrike

- [pokazano] **Odluka 15. 11. 2026. (Juraj): e-bilten se šalje preko Breva** (besplatni paket za pilot fazu, pošiljatelj `hello@ionie.io`). Alati otvorenog koda (listmonk) ostaju rezervna mogućnost.
  Izvor: `thesis/PLAN.md` O13; `docs/architecture/decisions/0009-brevo-email.md`. Datum: 15. 11. 2026.

Pojam: u tekstu rada koristi se **e-bilten** (anglizam „newsletter” samo u zagradi pri prvoj pojavi). Detalji i poveznice: `research/newsletter-tooling.md`.

- [pokazano] Obrazac predviđa zadržavanje korisnika kroz personalizirane obavijesti i tjedne preglede energetskih obrazaca; tjedni pregled poslan e-poštom je personalizirani e-bilten.
  Izvor: `thesis/prijava-teme.md`; `PLAN.md` §3 (FZ8). Datum: 15. 11. 2026.
- [zaključeno] E-bilten je taktika zadržavanja korisnika za razdoblje **nakon** studije. Tijekom 14-dnevne studije sudionici ne primaju marketinšku e-poštu jer bi se njezin učinak miješao s učinkom preporuke termina (isto načelo kao isključenje igrifikacije).
  Izvor: `PLAN.md` O1; `research/newsletter-tooling.md`. Datum: 15. 11. 2026.
- [pokazano] Privola za istraživanje nije privola za e-bilten: potrebna je zasebna prijava (dvostruka potvrda), poveznica za odjavu i zaglavlje za odjavu u svakoj poruci (GDPR).
  Izvor: `research/newsletter-tooling.md`. Datum: 15. 11. 2026.
- [pokazano] Predloženi alati otvorenog koda: listmonk (upravljanje popisima, kampanje, analitika; AGPL-3.0), React Email (izrada predložaka; MIT), Mailpit (testiranje; MIT), Forward Email (adresa `hello@ionie.io`; MPL-2.0). Slanje ide preko Amazon SES-a (0,10 USD na 1.000 poruka).
  Izvor: `research/newsletter-tooling.md` (provjereno na GitHubu i stranicama projekata 15. 11. 2026.). Datum: 15. 11. 2026.
- [pokazano] Animacije u e-pošti rade pouzdano samo kao GIF; Outlook za Windows prikazuje samo prvu sličicu, pa prva sličica mora sama nositi poruku. Animacije se rade u Remotionu (besplatan za pojedince, nije licenca otvorenog koda) i pretvaraju u GIF alatom gifski.
  Izvor: `research/newsletter-tooling.md`. Datum: 15. 11. 2026.
- [pokazano] Najjednostavnija izvedba e-biltena je Brevo bez vlastitog poslužitelja: besplatni paket dopušta 300 poruka dnevno i do 100.000 kontakata, uz Brevo logotip u svakoj poruci; plaćeni paket od oko 9 USD mjesečno. Brevo nije otvorenog koda. Pardot (Salesforce) je poslovna platforma reda veličine 1.000 USD mjesečno i nije primjeren pilot fazi.
  Izvor: `research/newsletter-tooling.md` (odjeljak Brevo); Superdupr (listopad 2026), Dreamlit (studeni 2026). Datum: 15. 11. 2026.
- [pretpostavka] Mjesečni trošak: mali virtualni poslužitelj oko 4–6 EUR i slanje oko 0,20 USD za 500 pretplatnika s jednom porukom tjedno. Provjerava se cjenikom pružatelja prije upisa u tablicu budžeta.
  Izvor: `research/newsletter-tooling.md`; cjenik Amazon SES-a. Datum: 15. 11. 2026.
- [pokazano] Glavna metrika e-biltena je stopa klikova; stopa otvaranja je napuhana zbog zaštite privatnosti u Apple Mailu pa se navodi samo s tom napomenom. Uz to: stopa odjava, odbijenih poruka i pritužbi te UTM oznake na svakoj poveznici.
  Izvor: `research/newsletter-tooling.md`. Datum: 15. 11. 2026.

## 4.5. Budžet — tablica (mjesta za stvarne podatke)

- [pretpostavka] Iznosi se ne izmišljaju; pune se iz stvarnih troškova studije.
  Izvor: `PLAN.md` §4 (poklon bonovi). Datum: 15. 11. 2026.

| Stavka | Kanal | Iznos (EUR) | Napomena |
|---|---|---|---|
| Poklon bonovi za sudionike | svi | [upisati] | iz studije |
| Oglasi (ako se uvedu) | Instagram / LinkedIn | [upisati] | pilot je organski |
| E-bilten nakon studije: Brevo | e-pošta | [upisati; besplatni paket 0, Starter od oko 9 USD mjesečno] | odluka O13 |
| Domena ionie.io (prva godina) | sve | [upisati, 14,99 USD] | obnova 46 USD godišnje |
| Ostalo | — | [upisati] | — |

## 4.6. Metrike — tablica (mjesta za stvarne podatke)

- [pretpostavka] Brojke konverzije i zadržavanja dolaze iz regrutacije i zapisa korištenja, ne iz pretpostavki.
  Izvor: `PLAN.md` §5. Datum: 15. 11. 2026.

| Metrika | Izvor | Cilj / stvarno |
|---|---|---|
| Prijave po kanalu (UTM) | regrutacija | [upisati] |
| Stopa aktivnih po danu | zapisi korištenja | [upisati] |
| Delta WHO-5 i Karolinska | studija | [upisati] |
| E-bilten: stopa klikova, odjava, pritužbi | Brevo | [upisati nakon studije] |
