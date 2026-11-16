---
date: 2026-11-15T19:00:00Z
agent: claude-code (claude-opus-5-5)
base_ref: 4aa3a16
request: Check which topic-form sources still hold, then reduce them to a clean, proven, readable source list
---

# Request

Juraj asked how many sources from the topic form are still relevant after the problem, persona and protocol changes, so he can start writing the thesis, not only the practical part. Follow-up: he wants only clean sources that support the project provably and readably.

# Changes

- `thesis/izvori.md` — new: 23 sources grouped by project claim (A why, B measurement, C use, D chapter 4), plain-language finding and evidence strength per source, excluded sources with reasons, ready Harvard UNSW list, verification method. Replaces the intermediate `thesis/literatura-provjera.md` (committed by a parallel session in 1b4b361; deleted here).
- `docs/README.md` — row for the new document.
- `agent-memory/MEMORY.md` — durable fact about the literature check.

# Decisions

- None by Juraj yet. Proposed: keep all 9 form sources and add 14. Dropped as not proving a project claim: Kotler et al. 2021, Kaplan & Haenlein 2010, Järvinen & Karjaluoto 2015, Appel et al. 2020, Pruitt & Adlin 2006, grey literature, Ban 2021. Added Trusov et al. 2009 for organic-first acquisition. Adding sources is not a deviation from the form.

# Skills used

- None.

# Validation

- Crossref API: all 9 form DOIs and 16 candidate DOIs resolved with matching metadata; one guessed candidate DOI resolved to an unrelated paper and was dropped.
- Europe PMC: abstracts for Baumel 2019, Bidargaddi 2018, French & Sutton 2010, Shen 2006; Baumel 15-day retention 3.9 % confirmed in the full text.
- Open Library / KGZ catalogue: Chaffey & Ellis-Chadwick 2022, Kotler et al. 2021, Pruitt & Adlin 2006, Ružić et al. 2014.
- OpenAlex abstracts for all journal sources; Kaida 2006 via Europe PMC; Krelja Kurelović 2014 read in the original Zbornik PDF (pp. 13, 24) through pdfcraft.
- WCAG 2.2 title and date (12 Dec 2024) from w3.org. Trusov 2009 via Crossref/OpenAlex.
- Not verified: Nielsen 2019 edition number; page numbers for book quotes; the 2023 Croatian student-burnout article.

# Remaining work

- Juraj accepts or rejects the candidate list; send it with the pending mentor question on chapter 4 literature.
- Fix "četrnaest dana" in `thesis/poglavlja/02-teorijska-podloga.md` (study is now 17 days, 14 with recommendations).
- Personas and survey results are not in the repository; 4.1 depends on them.
