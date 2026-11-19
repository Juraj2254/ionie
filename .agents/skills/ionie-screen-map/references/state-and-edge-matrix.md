# State and edge-case matrix

Two layers. First, the generic states that every screen class needs. Second, the ionie-specific edge cases that come from the pilot protocol. A screen drawn without its non-default states is incomplete.

## Screen classes and their states

| Class | Screens | Required states |
|---|---|---|
| Question screens | S03, S04, S05a–e, S08, S16, S17 | Default; unsaved local draft (Back allowed); save failed (Try again, draft preserved); resuming (backend derives the next step); saved-complete (not editable) |
| Auth screens | S01, S02, S19 | Default; validation error; expired code; wrong code; resend; session expired (S19) |
| Data screens | S11, S13, S14 | Default with data; empty (no check-ins yet); loading; error |
| Input screens | S04 task part, S10, S18 | Default; validation error; worst-case long input (see below) |

## Worst-case data per screen

Feed each screen its worst realistic case before calling it mapped (the `break-ui` discipline from emilkowalski/skills):

- E-mail: very long address, non-Latin script, one-letter local part.
- Task line: empty, one word, a full sentence with emoji, a very long single word.
- Scales: both end points (1 and 7; 1 and 9 for Karolinska), all-1s across a whole week.
- Weekly summary: a week with zero check-ins; a week with every window filled.
- Recommendation: a tie (difference below 0.5) and a not-enough-data case, both with their recorded rule.

## ionie edge cases from the pilot protocol

Source: `docs/product/pilot-study.md`. Each belongs on the `EdgeCases` frame.

| # | Case | Rule to show |
|---|---|---|
| 1 | Check-in outside both windows (before 08:00, 20:00–24:00) | Stored, counts as missed, the UI says so. |
| 2 | Missed window | First check-in per window counts; later ones do not. |
| 3 | Day 3 → day 4 | Recommendations appear; the task question is asked on the first open. |
| 4 | Day 14 → day 15 | Final phase begins; both check-ins get an explicit request. |
| 5 | Day 17 evening | WHO-5 T1, three acceptance items, one open question. |
| 6 | Tie rule | Difference below 0.5 → morning block, rule recorded as "tie". |
| 7 | Not-enough-data rule | A window with fewer than 2 values → morning block, rule "not enough data". |
| 8 | Skipped task | The recommendation still shows (it depends on check-ins, not on the task). Task text is absent; mark the wording as `open` until decided. |
| 9 | Baseline days 2–3 | No recommendations shown at all. |
| 10 | Weekends | Days 4–17 include weekends; recommendations show every day. |
| 11 | Adherence never answered | Optional; the app never blocks or nags beyond reminders. |
| 12 | Duplicate save retries | Idempotent; the database uniqueness prevents a second saved response per participant, item and phase. |
| 13 | App closed mid-WHO-5 | The current unsubmitted section may restart; completed sections are never repeated. No partial health-data draft is stored on the device. |
| 14 | iPhone notifications | Web notifications work only after adding the app to the home screen; the e-mail fallback carries measurement days. |

## Accessibility states to annotate, not draw

The question screens must also work under: Reduced Motion (progress updates immediately), 200% text (scales wrap, not clip) and screen-reader output (units, maximum and remaining count announced). The design contract lives in `docs/product/accessibility-first-sprint.md`; reference it on the `Cover` frame rather than redrawing it.
