# Product requirements

What ionie must do. Every screen, contract and rule in the code traces back to one requirement here (FR1–FR12). Implementation status is in the [developer guide](../developer-guide.md) §3; the pilot study that tests the product is in [pilot-study.md](pilot-study.md).

**Last reviewed:** 2026-11-19. Owner: Juraj.

## The product in one paragraph

Several short check-ins a day rate cognitive and physical energy on a numeric scale. ionie stores them, finds the person's individual energy pattern and recommends a time slot for the day's most important or most demanding task. Personalised reminders and a weekly energy-pattern summary keep the loop going. Energy is the central metric; ionie is deliberately not a traditional time-management tool.

Audience: students and junior digital-marketing professionals, 20–28, digitally literate, already using productivity apps.

## Functional requirements

| ID | Requirement |
|---|---|
| FR1 | Registration and sign-in, with consent to data processing (and an 18+ confirmation during the pilot) |
| FR2 | Energy check-in: cognitive and physical energy, each on 1–7 with described end points; during the pilot, the Karolinska sleepiness item (1–9), at least on measurement days. Takes at most 15 seconds |
| FR3 | Two check-in reminders a day (10:00 and 16:00) and an extra check-in at any time |
| FR4 | One most important task of the day, one line |
| FR5 | A recommended time slot for that task, with a "Based on …" explanation |
| FR6 | Individual energy profile: average cognitive energy per part of the day, from the person's own check-ins |
| FR7 | On the next open, one one-tap question: "Did you do yesterday's task in the recommended slot?" (yes / partly / no) |
| FR8 | Weekly energy-pattern summary: honeycomb per part of the day and the lowest-energy days |
| FR9 | Personalised notifications: check-in reminder and recommended-slot reminder |
| FR10 | WHO-5 well-being index at the start and the end of the pilot |
| FR11 | Usage log: every check-in, open, recommendation and answer, with a timestamp |
| FR12 | Pilot phase per participant: baseline days without recommendations, then days with recommendations ([pilot-study.md](pilot-study.md)) |

## Product decisions

| Decision | Detail | Since |
|---|---|---|
| Energy scale | 1–7 with described end points: 1 = completely exhausted, 7 = completely rested. UI labels "Drained" and "Fully rested" | 26 Oct 2026 |
| Rules, not models | The recommendation is rule-based, deterministic and publishable; no language model ([ADR 0008](../architecture/decisions/0008-no-ai-model.md)) | 15 Nov 2026 |
| No gamification during the pilot | No rewards, streaks or badges while the pilot runs: they would mix with the effect of the recommendation. Can be revisited after the pilot with a new decision | 26 Oct 2026 |
| No health claims | Nothing may suggest detection, diagnosis, screening or treatment; no severity or risk language | 26 Oct 2026 |
| Language | Product UI, landing page, brand and videos are English. Research items shown inside the app during the pilot (Karolinska item, adherence question, WHO-5) are Croatian, because the pilot runs in Croatia and the instrument text must not change | 26 Oct 2026 |
| Name and brand | ionie, domain ionie.io, story "Energy Levels" ([brand story](../../research/brand-story.md)). Trademark not yet checked | 26 Oct 2026 |
| Mascot | The ionie bee (Duolingo-style, from the branding sketch) talks to the user on key screens and peeks in from screen edges; its colour follows the glow level. It never shames or guilts ([brand story](../../research/brand-story.md)) | 20 Nov 2026 |
| Fonts | Baloo 2 for headings, Nunito for text | 26 Oct 2026 |
| Accessibility | Accessibility-first design and acceptance: target WCAG 2.2 AA for complete native/web processes and Apple HIG. Manual VoiceOver, large-text, keyboard, contrast and Reduced Motion checks are release gates ([sprint](accessibility-first-sprint.md)) | 19 Nov 2026 |
| Onboarding | No tour or optional questions before research. E-mail, code and consent are the only pre-question steps; progress reflects real completed actions ([flow](onboarding-research-flow.md)) | 19 Nov 2026 |
| Loading states | Never a spinner. Loading shows an animated, on-brand skeleton that outlines the next screen at low fidelity; Reduced Motion keeps it static | 20 Nov 2026 |
| Newsletter | Brevo, after the pilot only; pilot consent is not newsletter consent ([ADR 0009](../architecture/decisions/0009-brevo-email.md)) | 15 Nov 2026 |

## Known product risks

- Behaviour-change apps keep few users. A core loop of "log your energy daily" depends on exactly the behaviour that usually fails; the pilot measures how often people really check in.
- Self-reported energy is the easiest signal to build and the weakest. Passive signals (calendar load, meeting density, working hours) are harder but more defensible; the schema keeps nullable columns for them.
- The market is crowded (about ten direct competitors in [market-overview.md](../../research/market-overview.md); [Focuzed teardown](../../analysis/focuzed-teardown.md)). A positioning difference is not a product difference.
- B2B / employer-paid has better economics than direct-to-consumer, with a much longer sales cycle.
