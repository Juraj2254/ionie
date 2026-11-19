# ionie screens and user flow

Generated from `design/ux/src/spec.js` by `npm run check`. Do not edit by hand.

## Core user flow, in order

1. **A1 E-mail** — Passwordless sign-in (FR1). No welcome carousel or optional steps.
2. **A2 One-time code** — Paste or autofill code. No puzzle or countdown timer.
3. **A3 18+ & Consent** — Required before research answers. Nothing is preselected.
4. **A4 About you** — Three demographic items on one screen, saved in one transaction.
5. **A5 WHO-5 (T0)** — 5 screens (1 item per screen). Back edits local draft; append-only after save.
6. **B1 Reminder** — 10:00 morning and 16:00 afternoon reminders. E-mail link fallback on KSS days.
7. **B2 Check-in** — Cognitive 1–7, physical 1–7, Karolinska 1–9 on days 1–3 and 15–17 (FR2).
8. **B3 Adherence** — First open next morning (Days 5–17). One tap, optional (FR7).
9. **B4 Today’s task** — First morning open on Days 4–17. Hidden on baseline Days 1–3 (FR4, FR12).
10. **B5 Recommended slot** — Deterministic rule from morning vs afternoon cognitive averages (FR5, ADR 0008).
11. **C2 Weekly summary** — Days 7 and 14. Honeycomb with numbers + lowest-energy days (FR8).
12. **C3 WHO-5 (T1)** — Day 17 evening mandatory final well-being index (FR10).

## A · Day 1 Onboarding

_New participant · ~2 min (10 real units)_

### A1 · E-mail (Core flow)

Passwordless sign-in (FR1). No welcome carousel or optional steps.

- "Send one-time code" -> **A2** One-time code (code sent, forward).
- Automatic -> **E7** API key / FortiGate (503 / FortiGate, edge case).
- Reached from: E7.

### A2 · One-time code (Core flow)

Paste or autofill code. No puzzle or countdown timer.

- Back: A1.
- "Verify and continue" -> **A3** 18+ & Consent (verified (1/10), forward).
- "Resend code" -> **E1** Expired / wrong code (expired / wrong, edge case).
- Reached from: A1, E1.

### A3 · 18+ & Consent (Core flow)

Required before research answers. Nothing is preselected.

- Back: A2.
- "Save and continue" -> **A4** About you (consent (2/10), forward).
- Reached from: A2, C5.

### A4 · About you (Core flow)

Three demographic items on one screen, saved in one transaction.

- Back: A3.
- "Save and continue" -> **A5** WHO-5 (T0) (saved (5/10), forward).
- Reached from: A3.

### A5 · WHO-5 (T0) (Core flow)

5 screens (1 item per screen). Back edits local draft; append-only after save.

- Back: A4.
- "Save baseline" -> **B2** Check-in (10/10 → 1st check-in, forward).
- Automatic -> **E5** Closed mid-WHO-5 (app closed mid-WHO-5, edge case).
- Automatic -> **E2** Offline / Save failed (offline / save failed, edge case).
- Reached from: A4, E5.

### A6 · Notifications (Pilot v1)

Asked only after the first check-in (B2). Denial never blocks use.

- "Enable reminders" -> **B1** Reminder (10:00 & 16:00, automatic).
- "Not now" -> **E6** Push off / iPhone tab (denied / iPhone tab, edge case).
- Reached from: B2.

## B · Daily Loop

_Days 1–17 · 10:00 & 16:00 check-in (≤ 15 s)_

### B1 · Reminder (Core flow)

10:00 morning and 16:00 afternoon reminders. E-mail link fallback on KSS days.

- "ionie · How is your energy? 15-second check-in" -> **B2** Check-in (tap notification, forward).
- "Days 1–3 & 15–17: e-mail link" -> **B2** Check-in (e-mail deep link, automatic).
- Reached from: A6.

### B2 · Check-in (Core flow)

Cognitive 1–7, physical 1–7, Karolinska 1–9 on days 1–3 and 15–17 (FR2).

- "Cognitive: 1 Drained ··· 7 Rested" -> **E3** Outside window / 2nd (outside 08–20 / 2nd, edge case).
- "Karolinska 1–9 (KSS days) Croatian, verbatim — Juraj" -> **C3** WHO-5 (T1) (Day 17 evening, automatic).
- "Save check-in" -> **B3** Adherence (Day 5+ next morning, automatic).
- "Save check-in" -> **A6** Notifications (Day 1 only, forward).
- "Save check-in" -> **B4** Today’s task (Day 4 morning, automatic).
- "Save check-in" -> **C1** Energy profile (Days 1–3 baseline, forward).
- Automatic -> **E2** Offline / Save failed (offline / 500 migration, edge case).
- Reached from: A5, B1, B5, C2, C5, E2, E6.

### B3 · Adherence (Core flow)

First open next morning (Days 5–17). One tap, optional (FR7).

- "Yes" -> **B4** Today’s task (saved, forward).
- "Partly" -> **B4** Today’s task (saved, forward).
- "No / Skip" -> **B4** Today’s task (skipped / no, forward).
- Reached from: B2.

### B4 · Today’s task (Core flow)

First morning open on Days 4–17. Hidden on baseline Days 1–3 (FR4, FR12).

- "See recommended slot" -> **B5** Recommended slot (compute slot, forward).
- "Skip task" -> **B5** Recommended slot (slot without task, forward).
- Reached from: B2, B3.

### B5 · Recommended slot (Core flow)

Deterministic rule from morning vs afternoon cognitive averages (FR5, ADR 0008).

- "Done" -> **C1** Energy profile (profile, forward).
- "+ Extra check-in" -> **B2** Check-in (extra check-in, forward).
- Automatic -> **E4** Tie or < 2 check-ins (tie (<0.5) / <2 entries, edge case).
- Reached from: B4, E3.

## C · Weekly & Pilot End

_Days 7, 14 summary & Day 17 evening_

### C1 · Energy profile (Pilot v1)

Average cognitive energy per window from own check-ins (FR6).

- "Open weekly summary" -> **C2** Weekly summary (Days 7 & 14, forward).
- Reached from: B2, B5, E4.

### C2 · Weekly summary (Core flow)

Days 7 and 14. Honeycomb with numbers + lowest-energy days (FR8).

- Back: C1.
- "Back to Today" -> **B2** Check-in (Back to Today, back).
- Reached from: C1.

### C3 · WHO-5 (T1) (Core flow)

Day 17 evening mandatory final well-being index (FR10).

- "Save final WHO-5" -> **C4** Final feedback (T1 saved, forward).
- Reached from: B2.

### C4 · Final feedback (Pilot v1)

Three 1–7 acceptance items and one open free-text question.

- Back: C3.
- "Finish pilot" -> **C5** Resume / Post-pilot (pilot finished, forward).
- Reached from: C3.

### C5 · Resume / Post-pilot (Pilot v1)

Returning sign-in resumes first incomplete step. Day 18+ state is OPEN.

- "Session expired → resumes at first incomplete step" -> **A3** 18+ & Consent (first incomplete step, automatic).
- "Go to Today" -> **B2** Check-in (active study day, forward).
- Reached from: C4.

## E · Edge Cases & Failures

_Auth, offline, window rules, tie, Jev boundary_

### E1 · Expired / wrong code (Pilot v1)

Auth error on A2. Recovery: resend code while keeping e-mail.

- "Send new code" -> **A2** One-time code (new code sent, back).
- Reached from: A2.

### E2 · Offline / Save failed (Pilot v1)

Covers offline, Hono 5xx & unapplied migration. Draft preserved, idempotent retry.

- "Try again" -> **B2** Check-in (idempotent retry, back).
- Reached from: A5, B2.

### E3 · Outside window / 2nd (Pilot v1)

Before 08:00, after 20:00, or 2nd entry in same window: stored, not counted.

- "Back to Today" -> **B5** Recommended slot (Back to Today, back).
- Reached from: B2.

### E4 · Tie or < 2 check-ins (Pilot v1)

Diff < 0.5 ("tie") or < 2 values in a window ("not enough data") → Morning block.

- "Got it" -> **C1** Energy profile (Morning 09–12, back).
- Reached from: B5.

### E5 · Closed mid-WHO-5 (Pilot v1)

Consent & About you stay saved. Unsubmitted WHO-5 restarts from item 1.

- "Restart WHO-5 section" -> **A5** WHO-5 (T0) (WHO-5 item 1, back).
- Reached from: A5.

### E6 · Push off / iPhone tab (Pilot v1)

iPhone Web Push needs Home Screen install; measurement days send e-mail link.

- "Continue to check-in" -> **B2** Check-in (e-mail link → B2, back).
- Reached from: A6.

### E7 · API key / FortiGate (Pilot v1)

Missing publishable anon key (503) or FortiGuard Newly Registered Domain block.

- "Try again" -> **A1** E-mail (connection restored, back).
- Reached from: A1.

### E8 · Jev boundary (ADR 0011) (Pilot v1)

Boundary only: Jev runs offline on synthetic or redacted input, never in the participant runtime.

- "P0 · Synthetic UX copy review" -> **F1** P0 · Copy review (P0 copy review, edge case).
- "P0 · Redacted UX issue triage" -> **F2** P0 · Issue triage (P0 triage, edge case).
- "P1 · Post-pilot support routing" -> **F3** P1 · Support routing (P1 routing, edge case).
- "Bounds & adoption gate" -> **F4** Bounds & adoption gate (bounds & gate, edge case).
- Reached from: F1, F2, F3, F4.

## F · System One (Jev) · offline

_Proposed only (ADR 0011) · outside the pilot runtime · no participant data_

### F1 · P0 · Copy review (Pilot v1)

Semantic risks in English screen copy before release. Jev never edits copy.

- "Back to boundary" -> **E8** Jev boundary (ADR 0011) (findings → human review, back).
- Reached from: E8.

### F2 · P0 · Issue triage (Pilot v1)

Synthetic or legally cleared, redacted usability notes reach the right workstream.

- "Back to boundary" -> **E8** Jev boundary (ADR 0011) (low confidence → person, back).
- Reached from: E8.

### F3 · P1 · Support routing (Pilot v1)

Post-pilot support requests routed to the right stream. A person always replies.

- "Back to boundary" -> **E8** Jev boundary (ADR 0011) (escalation stays human, back).
- Reached from: E8.

### F4 · Bounds & adoption gate (Pilot v1)

Synthetic human-labelled evaluation first. A person approves every critical call.

- "No runtime dependency" -> **E8** Jev boundary (ADR 0011) (ADR 0011 review, back).
- Reached from: E8.
