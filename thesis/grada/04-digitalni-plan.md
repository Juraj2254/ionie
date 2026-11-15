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

## 4.5. Budžet — tablica (mjesta za stvarne podatke)

- [pretpostavka] Iznosi se ne izmišljaju; pune se iz stvarnih troškova studije.
  Izvor: `PLAN.md` §4 (poklon bonovi). Datum: 15. 11. 2026.

| Stavka | Kanal | Iznos (EUR) | Napomena |
|---|---|---|---|
| Poklon bonovi za sudionike | svi | [upisati] | iz studije |
| Oglasi (ako se uvedu) | Instagram / LinkedIn | [upisati] | pilot je organski |
| Ostalo | — | [upisati] | — |

## 4.6. Metrike — tablica (mjesta za stvarne podatke)

- [pretpostavka] Brojke konverzije i zadržavanja dolaze iz regrutacije i zapisa korištenja, ne iz pretpostavki.
  Izvor: `PLAN.md` §5. Datum: 15. 11. 2026.

| Metrika | Izvor | Cilj / stvarno |
|---|---|---|
| Prijave po kanalu (UTM) | regrutacija | [upisati] |
| Stopa aktivnih po danu | zapisi korištenja | [upisati] |
| Delta WHO-5 i Karolinska | studija | [upisati] |
