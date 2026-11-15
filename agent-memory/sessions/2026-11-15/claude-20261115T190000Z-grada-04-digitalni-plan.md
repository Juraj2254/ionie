# Session — građa i dijagrami za poglavlje 4 (→ 4.2–4.3, 4.5–4.7)

- Datum: 15. 11. 2026.
- Agent: claude-code (opencode-go/deepseek-v4-pro)

## Zahtjev

Juraj traži najbolju kombinaciju alata/skillova za akademsko pisanje i za dokumentaciju plana digitalnog nastupa (poglavlje 4). Uz to, u prethodnom threadu bio je zahtjev za uklanjanje AI watermarka, što je odbijeno; ovdje se traži legitiman alatni lanac.

## Što je odlučeno

- Akademsko pisanje već ima cjevovod: `thesis/predlozak/generate.js` gradi Word iz fakultetskog predloška. Pandoc/Quarto/Typst nisu dodani (suvišni).
- Jedina rupa = dijagrami za poglavlje 4. Mermaid je već ovisnost u repou (`design/wireframe`). Dodani su Mermaid dijagrami (lijevak privlačenja, vremenska crta) i tablice (budžet, metrike) kao građa.

## Promijenjene datoteke

- `thesis/grada/04-digitalni-plan.md` (novo) — građa + Mermaid dijagrami + tablice za 4.2–4.3 i 4.5–4.7.
- `thesis/grada/README.md` — mapa: poveznice na novu datoteku u recima 4.2–4.3 i 4.5–4.7 te redak u tablici „Datoteke građe".

## Odluke / napomene

- Dijagrami se renderiraju u PNG (mermaid-cli ili mermaid.live) prije prijelaza u Word; umeću se kroz `slika()` u `generate.js`. Još nije izgrađen render-script (nije tražen).
- Budžet i metrike ostavljeni kao tablice sa `[upisati]` — ne izmišljaju se brojke; pune se iz studije (PLAN.md §5).
- Zahtjev za skidanje AI traga s teksta rada i dalje se ne provodi (autorstvo se ne skriva). Pisanje nacrta poglavlja dopušteno je i nije bilo predmet ove promjene.

## Provjera

- `git status` — druge datoteke (izvori, literatura-provjera, MEMORY, README indeksi) pripadaju drugom threadu; nisu dirane. Staged samo dvije građa datoteke.

## Neriješeno

- Persone i rezultati ankete za 4.1 još nedostaju.
- Stvarni brojevi konverzije, zadržavanja i budžeta čekaju studiju (23. 11. – 6. 12.).
