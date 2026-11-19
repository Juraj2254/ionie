# Accessibility-first iOS release sprint

A seven-day plan for turning the existing Expo app into an iOS App Store submission candidate. This is a planning document; it does not change application behaviour.

**Status:** planned, 19 Nov 2026. Owner: Juraj.

**Target:** a release candidate submitted to App Review by the end of day 7, only when every release gate passes.

**Not promised:** App Store approval or public availability within seven days. Apple controls review time.

## 1. Set the release boundary

The first submission targets the **Apple App Store**. The existing Expo web app on `app.ionie.io` remains available independently, so the pilot does not depend on App Review. Google Play is a separate release, not hidden inside this seven-day plan.

The target is aggressive. On 19 Nov the repository has one working check-in screen. Authentication, consent, reminders, the recommendation slot, the energy profile, the weekly summary, usage storage and native submission configuration are incomplete. The live check-in migration is not applied. The 17-day study schedule is not implemented. This plan therefore requires parallel app, backend/data and QA/release work. If that capacity is unavailable, Juraj must reduce the approved release scope rather than remove accessibility testing or submit an incomplete app.

### Non-negotiable boundaries

- Accessibility is an acceptance criterion from the first screen, not a final polish pass.
- The recommendation remains deterministic and rule-based ([ADR 0008](../architecture/decisions/0008-no-ai-model.md)).
- The product makes no diagnostic, screening, treatment or health-risk claim.
- Research wording stays exactly as approved. No model rewrites, selects or skips an instrument item.
- No participant data goes to TypeSafe or another model provider during the pilot.
- No reward, streak, badge or artificial progress is added to the pilot.
- The web pilot and native release use the same backend contracts and study rules.
- App Review uses a synthetic account. A public production launch uses a new production Supabase project; pilot data never moves into it.

## 2. Use one accessibility contract for native and web

The design target is **WCAG 2.2 AA for complete processes**, together with the Apple Human Interface Guidelines. This is a target, not a conformance claim. A claim requires an audit of the finished flows; automated checks alone cannot establish accessibility.

### 2.1 Interaction and semantics

- Every control has an accessible name, role, value and selected/disabled state. Its visible label and accessible name agree.
- Reading order matches visual order. After navigation, focus moves to the new screen heading. Validation errors and save results are announced without unexpectedly moving focus.
- Selecting an answer never advances or submits automatically. The person explicitly activates **Continue** or **Save**.
- All functionality works with VoiceOver, Voice Control and Full Keyboard Access on iOS, and with keyboard navigation on web. Android web testing includes TalkBack.
- Authentication supports paste and platform autofill for the one-time code. It has no puzzle, timed response requirement or inaccessible CAPTCHA.
- No gesture is the only way to perform an action. No countdown pressures a person to finish a check-in.

### 2.2 Visual and motor requirements

- Keep the existing stronger target of at least **44 × 44 pt** for every interactive control, with enough spacing to prevent accidental activation.
- Normal text contrast is at least **4.5:1**. Large text and meaningful non-text UI contrast are at least **3:1**.
- Selection, errors, progress and energy values never rely on colour, glow, haptics or sound alone.
- Text can grow to at least **200%** without clipping, overlap, loss of content or two-dimensional scrolling. Fixed-height text containers are not allowed.
- At larger text sizes, a horizontal 1–7 or 1–9 scale wraps or changes to a vertical radio group. The full scale and its end labels remain available.
- The app supports portrait and landscape unless a documented essential exception applies. The current portrait-only native configuration is therefore a release blocker.
- Reduced Motion replaces moving progress and decorative transitions with immediate state changes. Increase Contrast remains legible with the brand palette.
- Croatian research items carry Croatian language metadata so assistive technology pronounces them correctly; surrounding product UI remains English.

### 2.3 Cognitive accessibility

- One screen has one primary job and one primary action.
- Instructions describe the input, not how to operate an obvious control. Do not remove legally required context or scale meaning to make a screen look shorter.
- Errors say what happened and how to recover. Preserve the person's unsubmitted answers after a failed request.
- No carousel, marketing tour, notification prompt or optional profile question delays the first research question.
- Progress is truthful, visible as text and exposed programmatically. It is never only an animated bar.

## 3. Build in vertical, testable slices

Each slice includes UI, API, storage, loading/empty/error states, accessibility checks and usage events in the same change. A screen is not done when it only renders.

1. **Identity and consent:** e-mail code, session recovery, 18+ confirmation, versioned consent and account deletion.
2. **Research onboarding:** the flow and data map in [onboarding-research-flow.md](onboarding-research-flow.md).
3. **Daily core loop:** check-in, daily task, deterministic recommendation, adherence and study schedule.
4. **Continuation:** reminders, energy profile, weekly summary and notification-permission recovery.
5. **Release surfaces:** privacy, support, account deletion, reviewer access, App Store metadata and verified Accessibility Nutrition Label features.

## 4. Run the seven-day sprint

Days are sequential gates, not permission to defer integration until day 6.

| Day | App and UX | Backend, data and release | Exit evidence |
|---|---|---|---|
| **1 — Freeze and baseline** | Freeze screen inventory and accessibility contract. Audit the current check-in with VoiceOver and 200% text. Remove pre-question friction from the mapped flow. | Confirm Apple Developer/App Store Connect access, bundle identifier, EAS credentials and reviewer-account strategy. Publish draft privacy and support pages. Freeze exact demographic and instrument text. Apply pending database changes in a test environment. | Signed-off scope, screen states and test matrix; no unanswered instrument wording; native build can be configured. |
| **2 — Identity and onboarding** | Implement e-mail/code, consent, demographics and WHO-5 with resume, back and failure states. Add truthful progress. | Implement onboarding status, transactional section saves, demographic storage, consent storage and the usage-event contract. Configure custom SMTP. | A new test user reaches the first check-in; reopening resumes at the first incomplete section; RLS isolation passes. |
| **3 — Core recommendation loop** | Finish check-in, task, recommendation explanation and next-day adherence. | Apply the 17-day schedule, slot rules v1 and append-only measurement storage. Emit recommendation and adherence events. | Days 1–3 have no recommendation; day 4 onward follows the published rules; every recommendation is reconstructable. |
| **4 — Retention surfaces** | Finish energy profile, weekly summary, reminder settings and permission recovery. Complete landscape and large-text layouts. | Complete reminder scheduling and Web Push/e-mail fallback. Apply the live migration and verify production configuration without secrets in the client. | FR1–FR12 pass integration tests, or Juraj has formally narrowed the release scope and metadata. |
| **5 — Accessibility and system QA** | Complete VoiceOver, Voice Control, keyboard, Dynamic Type, contrast, Reduced Motion and Croatian pronunciation passes. Fix blockers before visual polish. | Run API, RLS, migration, reminder and failure-path tests. Prepare a synthetic reviewer account and App Review notes. | No known accessibility blocker in a complete core flow; no crash, data-loss or cross-user access defect. |
| **6 — Release candidate** | Freeze features. Run the full flow on physical iPhones, including a small device, large text and interrupted network. Capture only synthetic-data screenshots. | Create the production EAS build and process it in TestFlight. Finish privacy, age-rating, export-compliance, support and accessibility declarations. | One signed release candidate; all required metadata and URLs are live; store screenshots match actual functionality. |
| **7 — Submit or hold** | Fix release-blocking regressions only. Re-run the affected manual accessibility path after every fix. | Run the release checklist, submit with `eas submit --platform ios`, then submit the processed build for App Review. | Submission confirmation, or a documented hold with blockers. Do not submit a known-incomplete build merely to meet the date. |

## 5. Keep the research measurement clean

Usage analysis observes the funnel; it does not prove that the progress pattern caused completion. There is no control group in this sprint. Report completion, drop-off, elapsed time and errors as observed results, not as evidence that the video's pattern works for ionie.

Do not log whether a person uses a screen reader, their accessibility settings or a disability as an analytics trait. Accessibility validation comes from consented usability testing and manual audits, not covert detection.

Recruit disabled participants for moderated accessibility testing where possible. If that cannot happen before submission, record it as a limitation; a developer-run VoiceOver checklist is not equivalent to lived-experience testing.

## 6. Apply the release gates

### Product and data

- Every advertised feature works. FR1–FR12 are implemented, or the release scope and store metadata were deliberately changed by Juraj.
- The production database has the intended migrations, RLS and append-only measurement policies. Two test accounts cannot read or write each other's rows.
- Account deletion is available in the app and cascades to the participant's data. Privacy and support URLs are public and functional.
- App Review receives a working synthetic demo account, specific notes and a live backend. No real participant appears in screenshots or review material.
- App Privacy responses include actual collected data, including research/health data where applicable, and all third-party processors in the submitted build.

### Accessibility

- A new user can complete sign-in, consent, onboarding, check-in, task/recommendation and account deletion with VoiceOver.
- All core screens pass 200% text, portrait/landscape, keyboard/focus, contrast, target-size and Reduced Motion checks without a blocked task.
- Research scales announce the item, current value, range and selected state in the correct language.
- Any declared Accessibility Nutrition Label feature has direct test evidence. Unsupported features are not claimed.

### Engineering and store

- `corepack pnpm check`, the backend Vercel build, web export, RLS integration tests and native production build all pass on the release commit.
- The release candidate completes online, offline, retry, session-expiry and background/resume paths on a physical iPhone.
- App name, icon, screenshots, description, age rating, privacy details, export compliance and review notes are complete and accurate.
- The store copy describes planning by self-reported energy. It does not promise diagnosis, treatment, medical accuracy or AI personalisation.

## 7. Record the result

The sprint ends with one of two outcomes:

- **Submitted:** release commit, EAS build ID, App Store Connect build/version, test evidence and submission date are recorded in the session record and developer guide.
- **Held:** each blocker has an owner and evidence. The web app remains the delivery path; no approval date is invented.

## Sources

- [WCAG 2.2, W3C Recommendation, 12 Dec 2024](https://www.w3.org/TR/WCAG22/)
- [Apple Human Interface Guidelines: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Apple: Manage app privacy](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/)
- [Apple: Accessibility Nutrition Labels](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/overview-of-accessibility-nutrition-labels)
- [Expo SDK 58 documentation](https://docs.expo.dev/versions/v58.0.0/) and [Expo Submit for iOS](https://docs.expo.dev/submit/ios/)
