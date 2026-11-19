# Pilot study

The first real-world test of ionie: one group of participants uses the app for 17 days while well-being and sleepiness are measured before and after. This document is what the app must implement for the pilot. The protocol itself is owned by Juraj; when it changes, this file changes first and the code follows.

**Last reviewed:** 2026-11-19. **Protocol confirmed by Juraj:** 15 Nov 2026. **Onboarding direction:** 19 Nov 2026; exact demographic and instrument text remains pending.

## Calendar

All participants start on the same Monday: **23 Nov 2026**, last day **9 Dec 2026**. Day 1 is the enrolment date, never the first check-in. If the start moves, everything moves with it; days 15–17 are always the same weekdays as days 1–3, and none of them is a weekend.

| Day | Phase | In the app | Measured |
|---|---|---|---|
| 1 | baseline | sign-up, consent (18+), 3 demographic questions, **WHO-5 (T0)**, check-ins at 10:00 and 16:00 | well-being T0, sleepiness T0 |
| 2–3 | baseline | check-ins at 10:00 and 16:00, **no recommendations** | sleepiness T0 |
| 4–14 | recommendation | check-ins, most important task → recommended block, adherence question (all optional) | usage, adherence |
| 15–16 | final | as days 4–14, plus an explicit request for both check-ins | sleepiness T1 |
| 17 | final | as days 15–16; in the evening **WHO-5 (T1)**, 3 acceptance items (1–7: usefulness, ease of use, intention to keep using) and 1 open question | sleepiness T1, well-being T1 |

Recommendations show every day from day 4 to day 17, weekends included. Only the two WHO-5s are mandatory; daily use is optional and measured, so the app must never block or nag beyond the reminders.

## Onboarding flow

The first run has no marketing tour or optional profile steps. E-mail entry, one-time-code verification and 18+/consent are the only screens before the three demographic questions. Demographics are saved as one section, followed by the five WHO-5 T0 items in approved order. The app then opens the first check-in directly; notification permission is requested only after that check-in.

Onboarding progress counts real completed actions and includes a text/programmatic remaining count. It uses no artificial stamps, rewards or model-selected questions. Completed sections resume from the backend; unsubmitted drafts can be changed, while saved measurements stay append-only. The full screen, progress, storage and usage-event specification is [onboarding-research-flow.md](onboarding-research-flow.md).

## Check-in and time windows

A check-in has up to three taps: cognitive energy (1–7), physical energy (1–7) and the Karolinska item (1–9). The Karolinska item is required on measurement days (1–3, 15–17); whether it also appears on the other days is **open** (Juraj decides before the freeze). Each check-in is assigned to a window by its local time:

| Window | Reminder | Counts if between | Otherwise |
|---|---|---|---|
| morning | 10:00 | 08:00 and 12:59 | missed |
| afternoon | 16:00 | 13:00 and 19:59 | missed |

Check-ins outside both windows are stored but do not count for the recommendation or the sleepiness analysis. Per window, the first check-in counts.

On iPhone, web notifications work only after the app is added to the home screen, so on measurement days an e-mail with a check-in link also goes out at 10:00 and 16:00.

## Recommendation rules (v1, pilot)

With two check-ins a day the app can compare only morning and afternoon. The rules are deliberately simple so every recommendation can be verified.

1. Take all valid check-ins from day 1 to yesterday.
2. Average **cognitive energy** separately for the morning and the afternoon window.
3. If each window has at least 2 values and the difference is at least 0.5 points, recommend the block with the higher average: morning block **09:00–12:00**, afternoon block **14:00–17:00**.
4. If the difference is below 0.5 points, recommend the morning block and record the rule as "tie".
5. If a window has fewer than 2 values, recommend the morning block and record the rule as "not enough data".

Store with every recommendation: both averages, the number of values per window, the applied rule (3, 4 or 5) and the text shown.

From day 4, on the first open in the morning the app asks for the most important task (one line, can be skipped) and shows the recommended block. On the first open the next day it asks the adherence question (yes / partly / no).

## Instrument text

Research items are shown in Croatian, exactly as approved; agents must not reword them. The confirmed texts and their versions are handed over by Juraj before the instrument freeze on **22 Nov 2026, 20:00**. Until then the strings in the code are drafts. The app stores, per answer, the item ID, the official item code and the text version.

- Karolinska sleepiness scale, official Croatian text from Commission Delegated Regulation (EU) 2021/1341, Annex I, with feminine forms added.
- WHO-5: working Croatian translation with back-translation (no official Croatian version exists). Scored 0–5 per item, sum × 4 = 0–100.

## Data and privacy

- Stored: e-mail (auth only), demographic answers with item/version IDs, check-ins with time, the task text, recommendations, adherence answers, WHO-5 with text version, consent with text version and structured usage events. Usage events never duplicate research answers, task text or accessibility settings.
- Supabase (Postgres) and Vercel, both in the EU (Frankfurt). Participants see only their own rows (RLS). Full data only through the service role on a trusted machine, never in the app.
- Exports for analysis are pseudonymised (P01–P60); the code ↔ e-mail table is kept separately.
- Legal basis: explicit consent. WHO-5 asks about mood, so it is treated as health data.
- **Deletion:** pilot accounts, the pilot Supabase project, the e-mail table and sign-up answers are deleted after the analysis, by **30 Sep 2027** at the latest. If ionie continues as a product, production must run on a **new Supabase project**; pilot data never moves into it.

## Status in the code (16 Nov 2026)

- `packages/decisions/src/study.ts` still implements the earlier 14-day version (KSS on days 1–3 and 12–14). It must change to 17 days with KSS on days 1–3 and 15–17 before **22 Nov 2026**.
- The developer guide's §4 is aligned with the rules above; `engine.ts` still holds the earlier R1–R7 table, to be deleted when the slot logic lands.
