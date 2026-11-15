---
date: 2026-11-15T20:00:00Z
agent: claude-code (claude-opus-5-5)
base_ref: 4aa3a16
request: Go through all edge cases of the research draft, given that the in-app questions will differ from the mentor-approved version
---

# Request

Juraj expects to simplify many questions after prototyping the app. The in-app version must still map onto the official version the mentor approves, so results can be reported in the thesis with literature support.

# Changes

- `thesis/istrazivanje/verzije-instrumenata.md`: new (Croatian, protocol addendum). Three change levels (display / wording / structure) based on Coons et al. 2009; per-item lock table; timeline with freeze on 22 Nov 20:00; 27 edge cases (EC1–EC27); fields the app must store; how to present it in 3.4, 3.5 and appendices A–C; paragraph for the mentor draft; open decisions.
- `thesis/README.md`, `agent-memory/MEMORY.md`: row and open-question line (both files are part of the uncommitted restructure, so they are edited but not committed here).

# Decisions

- None by Juraj yet. Proposed: mentor approves the change rules, not only the text; WHO-5 wording changes only before the back-translation (deadline 20 Nov); no change to measured screens after 23 Nov.

# Findings

- Item text already exists in three diverging versions: `generator/upitnici.js` (old A1–A26 survey, 14-day study), protocol §2/§5, and `packages/contracts` (KSS days "12–14" instead of 15–17).
- The survey's post-submit message offers "14 days"; testing lasts 17.
- Davis 1989 has no behavioural-intention items; P3 needs another source (Granić & Marangunić 2019).
- The topic form requires cognitive and physical energy, WHO-5 and KSS, so none can be dropped to shorten the check-in.

# Skills used

- None.

# Validation

- Crossref: Coons 2009, Gwaltney 2008, Beaton 2000, Åkerstedt 2014 (10.1111/jsr.12158) match. Europe PMC abstracts read for Coons, Gwaltney, Åkerstedt 2014.
- Not verified: whether the 1990 KSS labelled only odd steps (flagged in the document).
- No code changed; no build run.

# Remaining work

- Juraj's six decisions (§9 of the document); add the §8 paragraph to `generator/nacrt.js` and regenerate the docx.
- Build the item registry and the storage fields (§6) in the app thread; fix the stale KSS comment in `packages/contracts`.
- Change "14" to "17" in the live survey's post-submit message.
