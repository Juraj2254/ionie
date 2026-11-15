---
date: 2026-11-15T19:00:00Z
agent: claude-code (claude-opus-5-5)
base_ref: 4aa3a16
request: Check which topic-form sources still hold for the current project before writing the thesis
---

# Request

Juraj asked how many sources from the topic form are still relevant after the problem, persona and protocol changes, so he can start writing the thesis, not only the practical part.

# Changes

- `thesis/literatura-provjera.md` — new: per-source verdict, project changes that need new sources, verified candidates per chapter, sources to avoid, what is still unverifiable, writing readiness per chapter.
- `docs/README.md` — row for the new document.
- `agent-memory/MEMORY.md` — durable fact about the literature check.

# Decisions

- None by Juraj yet. Proposed: keep all 9 form sources, add 12–14 verified ones (chapter 4, personas, accessibility, sleepiness vs fatigue, measurement reactivity, retention). Adding sources is not a deviation from the form.

# Skills used

- None.

# Validation

- Crossref API: all 9 form DOIs and 16 candidate DOIs resolved with matching metadata; one guessed candidate DOI resolved to an unrelated paper and was dropped.
- Europe PMC: abstracts for Baumel 2019, Bidargaddi 2018, French & Sutton 2010, Shen 2006; Baumel 15-day retention 3.9 % confirmed in the full text.
- Open Library / KGZ catalogue: Chaffey & Ellis-Chadwick 2022, Kotler et al. 2021, Pruitt & Adlin 2006, Ružić et al. 2014.
- Not verified: WCAG 2.2 URL and date; authors and DOI of the 2023 Croatian student-burnout article.

# Remaining work

- Juraj accepts or rejects the candidate list; send it with the pending mentor question on chapter 4 literature.
- Fix "četrnaest dana" in `thesis/poglavlja/02-teorijska-podloga.md` (study is now 17 days, 14 with recommendations).
- Personas and survey results are not in the repository; 4.1 depends on them.
