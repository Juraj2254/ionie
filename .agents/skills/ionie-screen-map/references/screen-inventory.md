# Screen inventory

The canonical screen list for the ionie board. Sources: FR1–FR12 in `docs/product/requirements.md`, the calendar and windows in `docs/product/pilot-study.md`, and the flow order in `docs/product/onboarding-research-flow.md` §2. Do not add a screen without a source; do not remove one without Juraj's approval.

## Onboarding lane (day 1)

| ID | Screen | Source | Notes |
|---|---|---|---|
| S01 | E-mail entry | FR1, flow order 1 | Requests the one-time code. |
| S02 | One-time code | FR1, flow order 2 | Paste or autofill. No puzzle, no countdown. |
| S03 | Eligibility and consent | FR1, flow order 3 | 18+ confirmation, consent summary and full text. Nothing preselected. |
| S04 | About you | FR1, flow order 4 | Three demographic items, one scrolling screen, one Save and continue. |
| S05a–S05e | WHO-5 T0, one item per screen | FR10, flow orders 5–9 | Five screens in approved order. Save baseline on the last. Croatian, verbatim. |
| S06 | First check-in | Flow order 10 | Opens directly after onboarding. No congratulations screen. |
| S07 | Notification permission | FR3, flow §2 | Asked after the first completed check-in. Denial does not block. |

## Daily loop lane (days 1–17)

| ID | Screen | Source | Notes |
|---|---|---|---|
| S08 | Check-in | FR2 | Cognitive 1–7, physical 1–7, Karolinska 1–9 on measurement days (1–3, 15–17). Karolinska frequency on other days is open. |
| S09 | Extra check-in | FR3 | Any time. Stored; counts only inside a window. |
| S10 | Most important task | FR4 | Day 4+, first open, one line, skippable. |
| S11 | Recommendation | FR5 | Slot plus "Based on …" with the applied rule, both averages and the value counts. |
| S12 | Adherence question | FR7 | Next open, one tap: yes / partly / no. |
| S13 | Energy profile | FR6 | Average cognitive energy per part of the day, own check-ins only. |
| S14 | Weekly summary | FR8 | Honeycomb per part of the day, lowest-energy days. |
| S15 | Reminders | FR3, FR9 | 10:00 and 16:00 check-in reminders, slot reminder. E-mail with check-in link on measurement days as the iPhone fallback. |

## Pilot end lane (day 17 evening)

| ID | Screen | Source | Notes |
|---|---|---|---|
| S16 | WHO-5 T1 | FR10 | Five items, same rules as T0. Croatian, verbatim. |
| S17 | Acceptance items | Pilot §calendar | Three items on 1–7: usefulness, ease of use, intention to keep using. |
| S18 | Open question | Pilot §calendar | One free-text answer. |

## System and returning users

| ID | Screen | Source | Notes |
|---|---|---|---|
| S19 | Sign-in, returning user | Flow §2 | Session expired. Goes to the first incomplete section, never repeats completed steps. |
| S20 | Post-pilot state | None yet | What the app shows after day 17 is undefined. Mark with an `open` sticky until Juraj decides. |
