# Screen and user-flow map

Complete lo-fi screen inventory, flow diagrams, state checklist, pilot edge cases and failure or System One (`Jev`) annotations for ionie. Designers and engineers use this reference and the visual board in [`design/ux/`](../../design/ux/board.html) before building or changing app screens.

**Status:** mapped, 2026-11-19. Owner: Juraj.

## 1. Board files and local server

The visual board lives in three synchronized files under `design/ux/`:

| File | Purpose |
|---|---|
| [`design/ux/screen-map.pen`](../../design/ux/screen-map.pen) | Pencil (`pen.dev` v2.22 schema) board with six frames: `Cover`, `Flow`, `UXStates`, `EdgeCases`, `Annotations` and `Archive` |
| [`design/ux/screen-map.png`](../../design/ux/screen-map.png) | Full-canvas PNG export verified frame by frame |
| [`design/ux/board.html`](../../design/ux/board.html) | Local interactive pan-and-zoom board viewer for any browser |

To run the local board server on port `4173`, run:

```sh
python3 -m http.server 4173 --directory design/ux
```

Open `http://localhost:4173/board.html` to pan, zoom and switch between the six board frames.

## 2. Screen inventory and requirement traceability

Every screen traces to [requirements.md](requirements.md) (FR1–FR12), [pilot-study.md](pilot-study.md) or [onboarding-research-flow.md](onboarding-research-flow.md). Research items never show draft Croatian copy on the board; each carries the note "Croatian, verbatim, Juraj supplies the text".

| ID | Screen | Requirement | Lane | Research item note |
|---|---|---|---|---|
| S01 | E-mail entry | FR1, FR11 | Onboarding (Day 1) | English UI |
| S02 | One-time code | FR1, FR11 | Onboarding (Day 1) | English UI; paste and autofill, no puzzle, no countdown |
| S03 | Eligibility and consent | FR1, FR11 | Onboarding (Day 1) | 18+ and consent text: Croatian, verbatim, Juraj supplies the text |
| S04 | About you (3 items) | FR1, FR11 | Onboarding (Day 1) | Three demographic items: Croatian, verbatim, Juraj supplies the text |
| S05a–S05e | WHO-5 T0 (5 screens) | FR10, FR11 | Onboarding (Day 1) | Five items (0–5): Croatian, verbatim, Juraj supplies the text |
| S06 | First check-in | FR2, FR11 | Onboarding (Day 1) | Opens directly after S05e; Karolinska item is Croatian, verbatim |
| S07 | Notification permission | FR3, FR9 | Onboarding (Day 1) | Asked after S06; denial never blocks use |
| S08 | Scheduled check-in | FR2, FR11, FR12 | Daily loop (Days 1–17) | Cognitive 1–7, physical 1–7; Karolinska 1–9 on days 1–3 and 15–17 (Croatian, verbatim) |
| S09 | Extra check-in | FR3, FR11 | Daily loop (Days 1–17) | Any time; counts only as the first entry inside a window |
| S10 | Most important task | FR4, FR11, FR12 | Daily loop (Days 4–17) | First morning open; one line; skippable |
| S11 | Recommendation slot | FR5, FR11, FR12 | Daily loop (Days 4–17) | Morning `09:00–12:00` or afternoon `14:00–17:00` with "Based on …" rule, averages and counts |
| S12 | Adherence question | FR7, FR11 | Daily loop (Days 5–17) | Next-day first open (yes / partly / no): Croatian, verbatim, Juraj supplies the text |
| S13 | Individual energy profile | FR6 | Daily loop (Days 1–17) | Average cognitive energy per part of the day from own check-ins |
| S14 | Weekly summary | FR8, FR11 | Weekly (Days 7, 14) | Honeycomb per part of the day and lowest-energy days |
| S15 | Reminders and deep links | FR3, FR9 | Daily loop (Days 1–17) | `10:00`, `16:00` and slot reminders; measurement-day e-mail link for iPhone |
| S16 | WHO-5 T1 (5 screens) | FR10, FR11 | Pilot end (Day 17) | Five items (0–5): Croatian, verbatim, Juraj supplies the text |
| S17 | Acceptance items | Pilot calendar, FR11 | Pilot end (Day 17) | Three items on 1–7: Croatian, verbatim, Juraj supplies the text |
| S18 | Open feedback question | Pilot calendar, FR11 | Pilot end (Day 17) | Free-text item: Croatian, verbatim, Juraj supplies the text |
| S19 | Sign-in, returning user | FR1, Flow §2 | System | Routes to the first incomplete section via `GET /api/me/onboarding` |
| S20 | Post-pilot state | Open decision | System (Day 18+) | Marked `open` until Juraj defines Day 18 behaviour |

## 3. Flow diagrams

### 3.1 Onboarding lane (Day 1, 10 progress units)

```mermaid
flowchart LR
  S01["S01 E-mail entry (0/10)"] --> S02["S02 One-time code (1/10)"]
  S02 --> S03["S03 18+ and consent (2/10)"]
  S03 --> S04["S04 About you: 3 items (5/10)"]
  S04 --> S05a["S05a WHO-5 T0 item 1 (6/10)"]
  S05a <--> S05b["S05b WHO-5 T0 item 2 (7/10)"]
  S05b <--> S05c["S05c WHO-5 T0 item 3 (8/10)"]
  S05c <--> S05d["S05d WHO-5 T0 item 4: 2 left (9/10)"]
  S05d <--> S05e["S05e WHO-5 T0 item 5: Save baseline (10/10)"]
  S05e --> S06["S06 First check-in (bar removed)"]
  S06 --> S07["S07 Notification permission"]
```

### 3.2 Daily loop, weekly summary, pilot end and session recovery

```mermaid
flowchart TD
  S19["S19 Returning sign-in"] -->|"GET /api/me/onboarding"| Gate{"Onboarding complete?"}
  Gate -->|"No"| S03["First incomplete step (S03, S04 or S05a)"]
  Gate -->|"Yes"| Phase{"Pilot day?"}
  S15["S15 Reminder or measurement-day e-mail link"] --> S08["S08 Scheduled check-in (08:00-12:59 / 13:00-19:59)"]
  Phase -->|"Days 1-3 baseline"| S08
  Phase -->|"Days 4-17 first morning open"| S12["S12 Adherence question (Days 5-17)"]
  S12 --> S10["S10 Most important task (skippable)"]
  S10 --> S11["S11 Recommendation slot + Based on..."]
  S11 --> S08
  S08 --> S13["S13 Individual energy profile"]
  S09["S09 Extra check-in (any time)"] --> S13
  S13 -->|"Days 7 and 14"| S14["S14 Weekly summary honeycomb"]
  S08 -->|"Day 17 evening"| S16["S16 WHO-5 T1 (5 screens)"]
  S16 --> S17["S17 Acceptance items (3 items, 1-7)"]
  S17 --> S18["S18 Open feedback question"]
  S18 --> S20["S20 Post-pilot state (OPEN)"]
```

## 4. State checklist and worst-case data

Every screen implements all required states for its class before passing review. The accessibility contract in [accessibility-first-sprint.md](accessibility-first-sprint.md) applies to every state. It requires `44 × 44 pt` targets, 200% text wrapping, Reduced Motion immediate updates, portrait and landscape support, and explicit numbers on every scale point.

| Class | Screens | Required non-default states | Worst-case data (`break-ui`) |
|---|---|---|---|
| Question screens | S03, S04, S05a–S05e, S06, S08, S09, S12, S16, S17 | Default unanswered. Unsaved local draft (`Back` allowed). Save failed (draft preserved, **Try again**, no optimistic advance). Resuming (`GET /api/me/onboarding`). Saved-complete (append-only). | Scale end points (`1` and `7`; `1` and `9` for Karolinska; `0` and `5` for WHO-5). All-`1`s across a week. 200% text wrapping horizontal scale into a vertical radio group. |
| Auth and permission | S01, S02, S07, S15, S19 | Default. Format validation error. Expired code with **Resend code**. Wrong code preserving e-mail. Session expired (`S19`). Permission denied or iPhone Safari tab without home-screen install. | 64-character local part e-mail. Non-Latin script input. Single-letter local part (`a@b.hr`). Repeated resend taps. |
| Data and explanation | S11, S13, S14 | Default with data. Empty (`0` check-ins). Loading. Error with **Try again**. Tie on S11 (`diff < 0.5` → morning block, rule `tie`). Not enough data on S11 (`< 2` values → morning block, rule `not enough data`). | Zero check-ins in a week. All 14 windows filled plus extra out-of-window entries. All-`1`s week. Tie at `4.00` versus `3.55`. Skipped task on S11. |
| Free-text and demographic inputs | S04, S10, S18 | Default. HTTP 400 validation error (never clamped). Skipped task (`S10`). Save failed preserving typed draft. | Empty task (`Skip`). One-word task. Full sentence with emoji. 120-character unbroken token without spaces. |

## 5. Pilot edge cases (EC01–EC14)

| ID | Edge case | Screens | Rule shown in the app |
|---|---|---|---|
| EC01 | Check-in outside both windows (before `08:00` or `20:00–24:00`) | S08, S09 | Stored with timestamp, counts as missed for averages, and the UI states that it fell outside the window |
| EC02 | Multiple check-ins inside the same window | S08, S09, S11 | Only the first check-in in `08:00–12:59` or `13:00–19:59` counts; later entries are stored as extra check-ins |
| EC03 | Day 3 to Day 4 transition | S08, S10, S11 | Baseline ends; first morning open asks for the daily task (`S10`) and shows the recommended slot (`S11`) |
| EC04 | Day 14 to Day 15 transition | S08, S15 | Final measurement phase starts; both daily check-ins require the Karolinska item and send e-mail links |
| EC05 | Day 17 evening protocol | S16, S17, S18 | Evening flow unlocks mandatory WHO-5 T1, three acceptance items (`1–7`) and one open question |
| EC06 | Tie rule (`diff < 0.5`) | S11 | Recommends morning block `09:00–12:00` and records `rule_id = "tie"` |
| EC07 | Not-enough-data rule (`< 2` values in a window) | S11 | Recommends morning block `09:00–12:00` and records `rule_id = "not enough data"` |
| EC08 | Skipped daily task | S10, S11 | Recommendation still renders from prior check-ins; fallback wording without task text is marked `open` |
| EC09 | Baseline Days 1–3 | S06, S08 | `showsRecommendations(day)` is `false`; S10, S11 and S12 do not appear |
| EC10 | Weekends during Days 4–17 | S10, S11, S12 | Recommendations and optional check-ins run every day, including Saturday and Sunday |
| EC11 | Adherence never answered | S12 | Optional; the app never blocks or nags beyond the scheduled reminders |
| EC12 | Duplicate save retries | S03, S04, S05e, S08, S16 | Idempotent; database uniqueness prevents duplicate saved measurements |
| EC13 | App closed mid-WHO-5 | S05a–S05e, S16 | Completed sections stay complete; unsubmitted WHO-5 restarts from item 1 so no partial health draft stays on device |
| EC14 | iPhone Web Push without home-screen install | S07, S15 | `10:00` and `16:00` e-mails on measurement days (1–3, 15–17) carry a direct check-in link |

## 6. Annotation layers

### 6.1 Paired `failure` and `recovery` stickies

| Failure ID | Screen | Failure scenario (Strontium) | Recovery ID | Documented recovery path (Barium) |
|---|---|---|---|---|
| F01 | S02 | One-time code expired before entry | R01 | Activate **Resend code** on S02; e-mail stays populated |
| F02 | S02 | Wrong six-digit code entered | R02 | Edit code inline or resend on S02; no puzzle or lockout timer |
| F03 | S08, S19 | Session token expired mid-study (`401 unauthorized`) | R03 | Sign in on S19, call `GET /api/me/onboarding`, resume at first incomplete step or S08 |
| F04 | S01, S19 | Backend missing or invalid `SUPABASE_ANON_KEY` (`503 unavailable`) | R04 | Show service-unavailable message with **Try again**; set publishable key and verify `/api/health` |
| F05 | S06, S08 | Unapplied migration `20261115000000_check_ins_energy.sql` causes HTTP 500 on `POST /api/me/check-ins` | R05 | Preserve scale selections with **Try again** and `save_failed` event; apply migration before Day 1 |
| F06 | S03, S04, S05e | Offline during onboarding section save | R06 | Keep local draft intact on screen and show **Try again**; never advance optimistically |
| F07 | S08, S09, S12 | Offline or cold-start timeout during check-in or adherence save | R07 | Keep selected answer on screen with **Try again**; idempotent retry prevents duplicate rows |
| F08 | S01, S02, S08 | Rate-limit HTTP 429 on code resend or check-in submit | R08 | Preserve input and show wait message (exact threshold paired with `O04`) |
| F09 | S07, S15 | iPhone browser tab without home-screen install or Web Push denied | R09 | Continue without blocking; send measurement-day e-mail deep links at `10:00` and `16:00` |
| F10 | S01–S19 | Corporate or university FortiGate blocks `ionie.io` as newly registered domain | R10 | Switch to mobile data or personal Wi-Fi; submit FortiGuard recategorisation before 23 Nov |

### 6.2 Bounded `jev-candidate` stickies ([ADR 0011](../architecture/decisions/0011-system-one-ux-evaluation.md))

Every `jev-candidate` proposal operates offline on synthetic or legally cleared redacted text only. Jev never calculates energy slots ([ADR 0008](../architecture/decisions/0008-no-ai-model.md)), never touches Croatian research items, never receives participant data and never evaluates screenshots for accessibility.

| ID | Screens | Priority and bounded job |
|---|---|---|
| J01 | S01, S02, S19 | `Jev P0`: synthetic English copy review of sign-in, expired-code and session-expired messages (`Noul`: ambiguous action or error?; `Score`: clarity rubric) |
| J02 | S03, S04, S05a–S05e | `Jev P0`: synthetic English copy review of setup progress labels and save-failed messages (Croatian instruments excluded) |
| J03 | S06, S08, S09 | `Jev P0`: synthetic English copy review of check-in scale labels and out-of-window notice (`Noul`: possible health claim?) |
| J04 | S11, S13, S14 | `Jev P0`: synthetic English copy review of "Based on …" explanation and lowest-energy-days text to rule out health-risk claims |
| J05 | S01–S18 | `Jev P0`: UX issue triage on synthetic or legally cleared redacted usability notes (`Choice`: stage and type; `Noul`: accessibility barrier?; `Score`: severity) |
| J06 | S01, S02, S07, S15, S19 | `Jev P1`: post-pilot support routing to sign-in, reminders, check-in, accessibility or privacy/withdrawal with mandatory human fallback |

### 6.3 `open` stickies awaiting Juraj

| ID | Screens | Unresolved decision |
|---|---|---|
| O01 | S08, S09 | Whether the Karolinska item (1–9) appears on Days 4–14 in addition to mandatory measurement days 1–3 and 15–17 |
| O02 | S04 | Exact three demographic items, option codes and approved Croatian text before the 22 Nov 20:00 freeze |
| O03 | S03, S05a–S05e, S12, S16–S18 | Final Croatian instrument texts and `text_version` identifiers before 22 Nov 20:00 |
| O04 | S01, S02, S08 | Rate-limit thresholds and cooldown windows for one-time code resends and check-in submissions |
| O05 | S10, S11 | Fallback UI wording on S11 when a participant skips the daily task on S10 |
| O06 | S20 | Post-pilot screen behaviour from Day 18 (10 Dec 2026) until pilot deletion (by 30 Sep 2027) |
| O07 | S02, S15 | Whether Brevo SMTP ([ADR 0009](../architecture/decisions/0009-brevo-email.md)) also sends Supabase Auth one-time codes and measurement-day reminder e-mails |
