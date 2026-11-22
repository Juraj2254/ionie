# Onboarding and usage-research flow

The mapped first-run experience for ionie: minimum friction before research questions, accessible question screens, durable answers and a small usage-event vocabulary. This is a specification for implementation, not a claim that the flow exists.

**Status:** mapped, 19 Nov 2026. Owner: Juraj.

**Accessibility contract and release gates:** [accessibility-first-sprint.md](accessibility-first-sprint.md).

## 1. Start with the constraints

- Day 1 requires sign-in, 18+ confirmation, consent, three demographic questions and WHO-5 T0 before normal use ([pilot-study.md](pilot-study.md)).
- WHO-5 T0 and T1 are mandatory. Daily product use is optional.
- Consent precedes every research answer because WHO-5 is treated as health data.
- Research items remain Croatian and word-for-word approved. The exact three demographic items and final instrument versions are still required from Juraj; this document does not invent them.
- Research measurements are append-only after submission. A person can move back and change a **local unsubmitted draft**, but cannot edit a saved measurement.
- No model personalises, rewords, scores or skips onboarding answers.

## 2. Use the shortest lawful path to the first question

There is no welcome carousel, feature tour, display-name question, task prompt or notification-permission request before the research questions.

| Order | Screen or state | Required action | Why it exists |
|---|---|---|---|
| 1 | E-mail | Enter e-mail and request a one-time code. | Account identity (FR1). |
| 2 | Code | Paste or autofill the code. No cognitive puzzle or countdown. | Verifies the account and creates the session. |
| 3 | Eligibility and consent | Confirm 18+, review the consent summary/full text and explicitly consent. Nothing is preselected. | Required before collecting research or health data. |
| 4 | About you | Answer the three approved demographic items in three labelled groups on one scrolling screen. Activate **Save and continue** once. | The quickest research section comes first; one save keeps the section transactional. |
| 5–9 | Well-being, one item per screen | Answer each WHO-5 T0 item in order. Use **Back** to change an unsubmitted answer. Use **Continue** to move forward. Activate **Save baseline** on the final item. | One item per screen limits cognitive load. The flow preserves the approved item order. |
| 10 | First useful action | Go directly to the first energy check-in. There is no separate congratulations screen. | The person immediately experiences the product. |

Thus there are **three unavoidable screens before the first research question**: e-mail, code and consent. Demographics use one screen; WHO-5 uses five short item screens. A returning user goes to the first incomplete section instead of repeating completed steps.

Notification permission is requested only after the first completed check-in, beside an explanation of the 10:00 and 16:00 reminders. Denial does not block onboarding or later use.

### Resume and failure behaviour

- The backend derives the next step from verified consent, demographic and WHO-5 records. A local `onboarding_complete` flag is not authoritative.
- A section becomes complete only after its transactional server save succeeds.
- Back navigation is allowed inside the current unsubmitted section. Saved research sections are shown as complete, not editable.
- A network error preserves the current draft, identifies the problem and offers **Try again**. The app does not advance on an optimistic save.
- Closing the app may restart the current unsubmitted WHO-5 section; completed sections are never repeated. This avoids storing a sensitive partial health-data draft on the device.
- Duplicate retries are idempotent. Database uniqueness prevents a second saved response for the same participant, item and measurement phase.

## 3. Apply the video without copying its manipulation

Juraj supplied a 75-second video on 19 Nov 2026. It describes the goal-gradient effect and recommends visible progress, a non-empty start, an easy first step, a remaining-count near the end and continuity after a win.

The car-wash figures in the video come from Nunes and Drèze's **endowed progress effect** study: 34% redemption with two endowed stamps on a ten-stamp card versus 19% with an empty eight-stamp card. That is evidence from a loyalty programme, not proof that the same treatment improves accessible research onboarding. The video is a design prompt, not an accessibility source.

| Video idea | ionie decision | Accessible, research-safe implementation |
|---|---|---|
| Show progress for a flow longer than one screen | **Adopt, onboarding only** | Show a labelled setup indicator on auth, consent and research screens. Do not add progress pressure to daily check-ins or adherence. |
| Never start at zero | **Adapt with real progress** | The indicator counts verified e-mail and consent already completed. No free stamps, fictional percentage or hidden change to the goal. |
| Put the quickest step first | **Adapt within legal order** | E-mail and consent cannot move after research. Demographics precede the longer WHO-5 section. |
| Near the end, show what is left | **Adopt** | Near completion show text such as **2 answers left**, plus the programmatic current value. Never communicate this only by bar length. |
| After a win, do not return to an empty bar | **Adapt, do not chain gamification** | The setup indicator completes and disappears. The app opens the first check-in directly instead of starting another reward-oriented level. |

### Progress calculation

The setup has ten real units: verified e-mail (1), consent (1), demographic answers (3) and WHO-5 answers (5). At the first demographic question, 2 of 10 units are complete, so the bar does not start empty. During WHO-5 it continues from the demographic answers instead of resetting.

- Early text: **Setup: 2 of 10 complete**.
- Final part: **2 answers left**.
- Screen-reader value: current units, maximum units and a short remaining count.
- Locally selected but unsaved answers may update the visible draft position, but **Saved** is announced only after the server confirms the section.
- Reduced Motion makes the update immediate. There is no celebratory animation, haptic-only success or reward.

## 4. Keep every question screen accessible

Each question screen contains, in this order:

1. The setup progress text and programmatic progress indicator.
2. A screen heading naming the section.
3. The approved question as the label/legend for its control.
4. The answer control with its full scale, end labels and current value.
5. An error/status region, populated only when needed.
6. **Back** where allowed and one primary **Continue/Save** action.

Additional rules:

- Demographic groups use a fieldset/legend equivalent. WHO-5 radio groups expose item, value, range and selection in Croatian.
- The visual and assistive reading orders are identical. Focus starts on the heading after navigation, not on an answer that could be selected accidentally.
- All targets are at least 44 × 44 pt. At 200% text, scales wrap or become vertical rather than clipping.
- Continue remains reachable without covering content or keyboard focus. There is no auto-advance on selection.
- The person's answer is never inferred from colour or glow. Numbers and selected states remain explicit.
- Time-to-complete is measured for product improvement, but there is no visible timer and no timeout.

## 5. Store answers in Supabase behind Hono

The app calls `/api/me/*` with the participant token. Hono validates the payload and forwards the token to Supabase so RLS applies. There is no analytics SDK, direct Supabase client or model provider in the app.

| Record | Destination | Content and rule |
|---|---|---|
| Consent | Existing `consents` | Participant, `text_version`, `granted`, server `granted_at`. |
| Demographics | **New `demographic_responses`** | `user_id`, `item_id`, official `item_code`, `text_version`, validated answer value and `answered_at`; unique participant/item; own-row select/insert only. |
| WHO-5 | Existing `who5_responses`, extended before use | Five item values, phase T0/T1 and instrument `text_version`; one row per participant/phase. Item codes remain ordered and explicit. |
| Check-ins, recommendations and adherence | Existing study tables | Append-only measurements with their existing rules. |
| Onboarding status | Derived, not a mutable client flag | First missing required section and completed unit count. |
| Usage | **New `usage_events`** | Structured event name/version, timestamps and technical context; never the answer value or task text. |

Use Zod schemas for each demographic answer rather than accepting arbitrary JSON at the API boundary. Store a controlled scalar/option value in the row; do not store free-form labels as a substitute for item codes. Full participant data stays in Frankfurt. Analysis exports use P01–P60 pseudonyms and the e-mail linkage stays separate. Pilot deletion remains due by 30 Sep 2027.

### Onboarding API map

These are proposed contracts for implementation, not existing routes:

| Route | Purpose |
|---|---|
| `GET /api/me/onboarding` | Return the first incomplete section and progress counts, not research answer values. |
| `POST /api/me/consent` | Save the approved text version and explicit consent. |
| `POST /api/me/demographics` | Validate and save all three demographic responses in one transaction. |
| `POST /api/me/who5` | Save all five T0 or T1 responses and the text version in one transaction. |
| `POST /api/me/usage-events` | Accept a small batch of validated events; the server adds receipt time and participant identity. |

## 6. Measure the funnel with a small event vocabulary

Keep the existing FR11 events and add only events needed to locate onboarding friction. A usage event references a completed action; it does not duplicate a measurement.

| Event | When emitted | Purpose |
|---|---|---|
| `app_open` | An authenticated app session opens | Existing FR11 usage denominator. |
| `onboarding_started` | The first incomplete onboarding flow opens | Start of the onboarding cohort. |
| `onboarding_step_viewed` | A named step becomes visible | Locates drop-off; includes step ID, never answer content. |
| `consent_saved` | Consent save succeeds | Measures the consent transition. |
| `demographics_saved` | The demographic transaction succeeds | Measures the first research section. |
| `who5_baseline_saved` | WHO-5 T0 succeeds | Measures baseline completion. |
| `onboarding_completed` | All required Day 1 setup records exist | Funnel completion. |
| `check_in`, `task_entered`, `recommendation_shown`, `adherence_answered`, `weekly_summary_opened` | The corresponding product action succeeds or is shown | Existing FR11 core-loop events. |
| `notification_opened` | The app opens from a 10:00 or 16:00 reminder | Separates reminder-driven from self-started use; carries the slot. |
| `save_failed` | A section save returns an error | Separates technical failure from abandonment; contains a controlled section and error code. |
| `calendar_connect_started`, `calendar_connected`, `calendar_connect_failed`, `calendar_disconnected`, `slot_added_to_calendar`, `slot_calendar_dismissed` | Google Calendar actions ([ADR 0012](../architecture/decisions/0012-google-calendar-slot-events.md), proposed; emitted only once it ships) | Measures whether people act on the recommended slot through their calendar. |

Every row contains `id` (client-generated, so a retried batch is stored once), `user_id`, `event_name`, `event_version`, `props`, `occurred_at` (client), `received_at` (server), `session_id`, `platform` and `app_version`. `props` holds only ids of other rows or values from closed lists (for example a step, a reminder slot, a section and error code), and each event's shape is fixed by the `UsageEventBody` union in `packages/contracts`, which rejects unknown props. It contains no e-mail, IP address, free text, task text, research answer or accessibility setting. Implemented 22 Nov 2026: contract, `POST /api/me/usage-events`, migration `20261122100000_usage_events.sql` (not yet applied) and the app-side tracker; no screen emits events until sign-in exists.

### Questions the data can answer

- Where do new users leave the flow?
- What proportion reaches the first check-in?
- How long does each section take, using medians and distributions rather than only averages?
- Which app versions or platforms produce save failures?
- Does onboarding completion translate into later check-ins?

Do not segment small pilot cohorts by disability or sensitive demographic combinations; that creates a re-identification risk. Do not claim that progress caused completion without a comparison design.

## 7. Use TypeSafe System One only for bounded UX/CX decisions

TypeSafe's Jev accepts state and typed questions, then returns Choice, Score, Noul or Box outputs. Choice and Score include probabilities and confidence. It does **not** generate copy, replace a coding agent or make a flow accessible by itself. Its documentation also says image input and Box are not production-ready, so screenshot-based accessibility auditing is excluded.

The proposal is deliberately outside the participant runtime and outside the pilot data path ([ADR 0011](../architecture/decisions/0011-system-one-ux-evaluation.md)).

| Priority | Useful job | Jev questions | Code and people keep control of |
|---|---|---|---|
| P0 — synthetic UX copy review | Find semantic UX risks in English screen copy before release. | Noul: possible health claim? Noul: action or error is ambiguous? Score: clarity against a written rubric. | Deterministic spelling, contrast, target-size and accessibility checks; final wording; Croatian instruments; human approval. Jev never edits copy. |
| P0 — UX issue triage | Classify synthetic or legally cleared, redacted usability notes so recurring blockers reach the right workstream. | Choice: journey stage/issue type; Noul: accessibility barrier? Score: severity. Low probability/confidence routes to review. | Counting, aggregation, priority thresholds and the final severity. A person reads every critical issue. |
| P1 — post-pilot support routing | Route a support request to sign-in, reminders, check-in, accessibility, privacy/withdrawal or other. | One Choice plus a Noul for privacy/withdrawal. | Immediate privacy/accessibility escalation, low-confidence fallback and the final response. No autonomous account action. |

### What Jev must not do

- Calculate or recommend an energy slot, infer well-being or score a participant.
- Choose, reword, translate, reorder or skip research items.
- Detect disabilities or decide that a flow is WCAG conformant.
- Replace deterministic contrast, arithmetic, date, schedule or RLS tests.
- Receive raw pilot answers, WHO-5 content, e-mail addresses, task text or identifiable usability notes.
- Receive screenshots for a production accessibility judgement while TypeSafe marks image support as not production-ready.

### Adoption gate

Before any Jev integration, create a synthetic evaluation set with human-labelled expected answers. Compare against the current manual/deterministic baseline, inspect option-order sensitivity and set probability thresholds from ionie's own results. A high confidence value is not proof of correctness. No runtime dependency is added unless it saves measurable reviewer time without reducing detection quality.

Any future use of real personal data requires a separate privacy review, updated consent where required, an accepted ADR and review of TypeSafe's DPA, international transfer and retention terms. TypeSafe documents US processing and a DPA with SCCs; its DPA marks sensitive-data transfers N/A. That is not clearance to send ionie's health data.

## Sources

- Nunes, J. C. and Drèze, X. (2006), [The Endowed Progress Effect: How Artificial Advancement Increases Effort](https://doi.org/10.1086/500480), *Journal of Consumer Research*, 32(4), 504–512.
- [TypeSafe introduction and primitives](https://docs.typesafe.ai/introduction)
- [TypeSafe confidence](https://docs.typesafe.ai/confidence)
- [TypeSafe model limitations](https://docs.typesafe.ai/model-jaggedness)
- [TypeSafe image limitations](https://docs.typesafe.ai/images)
- [TypeSafe privacy policy](https://typesafe.ai/legal/privacy-policy) and [Data Processing Addendum](https://typesafe.ai/legal/data-processing)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [Apple HIG: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
