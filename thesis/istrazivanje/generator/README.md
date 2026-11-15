# Generator istraživačkog paketa

- `kit.js` → `Istraživački paket.docx` (tekstovi, upitnici, poruke, kontrolne liste)
- `xlsx.js` → `Podaci i analiza.xlsx` (formule za H1–H3 i izvedivost); `--sample` puni izmišljene podatke za test
- `hftest.js` → izračun formula iz `sample.xlsx` u HyperFormuli (provjera bez Excela)

Pokretanje: `npm install docx@9 exceljs hyperformula`, zatim `node kit.js out.docx` / `node xlsx.js out.xlsx`.
Formule namjerno ne koriste AVERAGEIFS, RANK.AVG ni logičke nizove — rade u Excelu, Google Sheetsu i HyperFormuli.
Provjereno 26. 10. 2026. na izmišljenim podacima: t, d_z i Spearmanov ρ poklapaju se s neovisnim izračunom u JavaScriptu.
