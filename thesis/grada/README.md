# Građa za rad, po poglavljima

Ovdje agenti pripremaju građu: činjenice, brojke, odluke i izvore iz kojih nastaje tekst poglavlja. Pravila su u `AGENTS.md`, odjeljak *Writing the thesis with agents*.

## Kako izgleda datoteka građe

Jedna datoteka po poglavlju: `NN-slug.md`, na primjer `02-3-razvoj.md`. Svaka stavka je natuknica u ovom obliku:

```
- [pokazano | zaključeno | pretpostavka] Činjenica ili brojka, kratko.
  Izvor: putanja u repozitoriju ili (Autor godina, str.). Datum: 15. 11. 2026.
```

- **pokazano:** stoji u izvoru ili u podacima
- **zaključeno:** izvedeno iz pokazanoga, a natuknica kaže iz čega
- **pretpostavka:** nema dokaza, a natuknica kaže kako se provjerava

Terminologija je ona iz `AGENTS.md` (programsko rješenje, provjera energije, uvođenje korisnika, zadržavanje korisnika). Natuknice nisu odlomci; tekst poglavlja nastaje u `../poglavlja/`.

## Mapa: poglavlje → građa

Kad agent napravi nešto što će neko poglavlje koristiti, dodaje to u ovu tablicu u istoj promjeni.

| Poglavlje | Građa u repozitoriju | Još nedostaje |
|---|---|---|
| 1. Uvod | [prijava-teme.md](../prijava-teme.md) (problem, cilj, doprinos) · [PLAN.md](../PLAN.md) §1 | — (piše se na kraju) |
| 2.1. Dnevne energetske oscilacije | [izvori.md](../izvori.md) (provjereni izvori s nalazima i jačinom dokaza) | — |
| 2.2. Samopraćenje i personalizacija | [izvori.md](../izvori.md) | — |
| 2.3. Razvoj, funkcionalni zahtjevi i dizajn | [PLAN.md](../PLAN.md) §3 (FZ1–FZ12) · [design/wireframe/PLOCA.md](../../design/wireframe/PLOCA.md) (ideja, uvođenje korisnika, pristupačnost, vremenski budžet) · [docs/developer-guide.md](../../docs/developer-guide.md) · [docs/architecture/tech-stack.md](../../docs/architecture/tech-stack.md) i [decisions/](../../docs/architecture/decisions/README.md) | ekrani; odluke D1–D3 s ploče; persone (u izradi) |
| 2.4. Logika preporuke termina i sučelje | [PLAN.md](../PLAN.md) §3 (pravila 1–6) · [packages/decisions/src/engine.ts](../../packages/decisions/src/engine.ts), [study.ts](../../packages/decisions/src/study.ts) · [ADR 0008](../../docs/architecture/decisions/0008-no-ai-model.md) (bez AI modela) | odluka D1 (AI da ili ne) |
| 3.1.–3.4. Cilj, metodologija, uzorak, instrumenti | [PLAN.md](../PLAN.md) §4 · [istrazivanje/protokol-istrazivanja.md](../istrazivanje/protokol-istrazivanja.md) · [istrazivanje/verzije-instrumenata.md](../istrazivanje/verzije-instrumenata.md) · [mentor-metodologija.md](../mentor-metodologija.md) | mentorovo odobrenje instrumenata (20. 11.) |
| 3.5.–3.6. Rezultati i rasprava | [istrazivanje/Podaci i analiza.xlsx](../istrazivanje/Podaci%20i%20analiza.xlsx) (predložak s formulama za H1–H3) · ograničenja u [PLAN.md](../PLAN.md) §4 | podaci studije (23. 11. – 6. 12.) |
| 4.1. Analiza ciljane skupine | [istrazivanje/anketa.md](../istrazivanje/anketa.md) · [research/market-overview.md](../../research/market-overview.md) (tržište, ne publika) · [analysis/focuzed-teardown.md](../../analysis/focuzed-teardown.md) · [research/audience-research.md](../../research/audience-research.md) | rezultati ankete (zatvorena 15. 11.); persone |
| 4.2.–4.3. Kanali i taktike | [04-digitalni-plan.md](04-digitalni-plan.md) (lijevak privlačenja) · [PLAN.md](../PLAN.md) §5 · [istrazivanje/google-forms/POVEZNICE.md](../istrazivanje/google-forms/POVEZNICE.md) (poveznice po kanalu) | brojke konverzije po kanalu iz regrutacije |
| 4.4. Sadržaj prema kanalima | [research/brand-story.md](../../research/brand-story.md) · [design/reels/](../../design/reels/) · [design/survey-visuals/](../../design/survey-visuals/README.md) | — |
| 4.5.–4.7. Budžet, metrike, izvedbeni plan | [04-digitalni-plan.md](04-digitalni-plan.md) (tablice budžeta i metrika, vremenska crta, e-bilten) · [research/newsletter-tooling.md](../../research/newsletter-tooling.md) (alati otvorenog koda za e-bilten, trošak, metrike) · [PLAN.md](../PLAN.md) §4 (poklon bonovi), §5 i §6 | zapisi korištenja iz studije (zadržavanje korisnika po danima) |
| Zaključak | — | piše se na kraju |

## Datoteke građe

| Datoteka | Poglavlje | Stanje |
|---|---|---|
| `04-digitalni-plan.md` | 4.2–4.3, 4.5–4.7 | nacrt UI, 15. 11. 2026.; dijagrami i tablice čekaju stvarne brojke iz studije |
