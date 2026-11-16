# Focuzed — teardown

**Source:** 19 screenshots captured 10 August 2026, Android, free trial through to expiry.
**Status:** PRIMARY EVIDENCE — direct observation of a competitor product, not a secondary source.
**Purpose:** design input for the functional requirements and the recommendation logic; funnel analysis for acquisition and channels.

---

## Headline finding

**Focuzed is a conventional task manager with a circadian marketing layer.**

The energy features live in two places, and neither is the daily product:

1. **The pre-paywall onboarding**, where personalised-looking "insights" are generated from roughly four self-report answers and used to justify the price.
2. **Behind a health-data connection** most users never make. The analytics screen states plainly: *"No sleep data available. Connect your health data to see sleep insights."*

Once past the paywall, the product is a task list with Today / This week / Backlog, priority flags, tags, a day timeline, a pomodoro timer, and integrations with Trello, ClickUp, Asana, Notion and Todoist.

**There is no daily energy check-in anywhere in the product.** Energy is inferred from wearable data, never asked. That absence is the single most consequential observation in this document.

---

## The onboarding funnel, screen by screen

Ten screens stand between first launch and any use of the app.

| # | Screen | Function |
|---|---|---|
| 1 | *"Stop fighting your body's rhythm"* | Value proposition. Positions as "AI productivity coach" |
| 2 | "What productivity challenges do you face?" | Problem elicitation. Options include *"I'm close to burning out"* |
| 3 | "When does your focus usually disappear?" | Dip elicitation — morning / after lunch / afternoon / random |
| 4 | **Insight 1/3** — Sleep vs Productivity | 79% "FUEL" gauge, energy timeline, **sleep debt 20h 15m in red** |
| 5 | (cont.) Neuro-Recharge Session | Prescribes a 10-minute session at a specific time |
| 6 | **Insight 2/3** — Peak Focus Window | Morning peak 08:00–12:00, evening peak 16:00–20:00 |
| 7 | **Insight 3/3** — Wind down | Ideal bedtime 22:15, **with a "BASED ON" reasoning block** |
| 8 | "Your Personalized Plan — *Based on your real data*" | Summary. No real data has been collected |
| 9 | "Your Daily Transformation" | **+37% Productivity, −42% Stress, 2h Saved/day** |
| 10 | Paywall | $9.99/mo (from $19.99), $69.99/yr, lifetime. *"Join 10,000+ professionals"* |

A separate pricing screen adds manufactured scarcity: *"Earlybird lifetime deal. Limited to 100 users. LIMIT 100. 98 LEFT."*

The trial expires into a hard gate: *"Trial ended. Upgrade to continue."*

**Funnel anatomy:** value proposition → problem elicitation → manufactured insight → anxiety → transformation promise → scarcity → paywall. This is a textbook conversion sequence, worth analysing before ionie designs its own acquisition funnel.

---

## The one pattern worth taking

**Screen 7's "BASED ON" block.** Three lines, each with a checkmark:

> ✓ Sunset time in Coimbatore (6:30 PM)
> ✓ Your Wake up time (6:15 AM)
> ✓ Circadian rhythm

This is exactly the transparent explanation the project requires — the reasoning surfaced as content, not buried. Adopt the pattern directly.

**It also gives away the game.** Sunset time plus wake time plus circadian rhythm is a formula, not a model. The product markets itself as an "AI productivity coach" while showing the user a deterministic rule.

That observation is worth stating in the product docs: **a transparent rules engine is not a downgrade from AI — in this category it is what is already happening underneath the branding.** The difference is disclosure.

---

## What must be refused, and why

Nearly every constraint in the project's own guidance is violated somewhere in this funnel. Each is a concrete design decision for us, stated in the negative.

| Focuzed does | Our constraint |
|---|---|
| "Sleep debt **20h 15m**" in red | No severity levels, no red/danger colour semantics on wellbeing states |
| "79% **FUEL**" gauge | No risk scores |
| "I'm close to burning out" as an option, then sells against it | No claim to detect, screen for, or treat sagorijevanje |
| "+37% Productivity, −42% Stress, 2h Saved/day" | No efficacy claims without a cited basis. Ours will have measured data — and it must be reported honestly, including a null result |
| "Based on your **real data**" before any data exists | The measurement instrument may not misrepresent what it has measured |
| Sample analytics shown styled as the user's own | Empty states must read as empty |
| "LIMIT 100. **98 LEFT**" | No manufactured scarcity |
| Paywall before first use | Free for participants; the study is not a business |

The efficacy-claims row matters most. This project's whole reason for existing is to *measure* whether energy-matched scheduling moves WHO-5 and Karolinska scores. Focuzed asserts the numbers; ionie has to earn them in the pilot study, and report them even if they come out flat.

---

## What this means for the build

**1. "Replicate Focuzed" would have replicated a task manager.** Screens 11–13 are Todoist with a circadian skin. Building that would have consumed August and produced nothing the study needs.

**2. Dropping wearables and calendar is vindicated by the market leader's own product.** Focuzed cannot generate energy insight without a health-data connection, and its analytics screen degrades to sample data without one. Whatever share of its users never connect a wearable are paying for a task manager.

**3. The daily self-report loop is a genuine gap, not a compromise.** Nobody in this category asks the user how they feel, daily, in ten seconds, and explains the resulting suggestion. Focuzed asks once during onboarding and then infers.

This converts the project's differentiation from a positioning claim into a structural one:

| | Focuzed | This project |
|---|---|---|
| Energy signal | Inferred from wearable/health data | Self-reported, daily |
| Works without hardware | No — degrades to sample data | Yes |
| Recommendation basis | Marketed as AI, shown as a formula | Stated as rules, published in the docs |
| Daily ritual | None | The whole product |
| Cost to participant | $9.99/mo after trial | Free |

The two-questions rule still applies: this is a defensible **research** differentiation. Whether it is a defensible business is a separate question this document does not answer.

**4. A concrete intervention vocabulary exists and is worth borrowing.** Focuzed's circadian tools screen splits actions into *Stimulators* (caffeine, cold shower, stretch, light snack, walking) and *Soothers* (dim lights, sunlight). Useful as a recommendation vocabulary — and it aligns with earlier desk audience research (July 2026) in which movement worked for people where meditation did not.

---

## Screens the build needs

Derived from the above, not copied from it.

| Screen | Content | Notes |
|---|---|---|
| **Auth** | Email + password | Supabase default. Participants are recruited personally |
| **Daily entry** | One Karolinska question | Ten seconds. Nothing else on screen. The thing Focuzed does not have |
| **Recommendation** | Suggestion + a "BASED ON" block | Pattern from screen 7. Stores the `rule_id` that fired |
| **Adherence** | Did you do it then? Yes / No / Partly | Next session. The only place behaviour change is observed |
| **WHO-5** | Twice — baseline and end of the study | Instrument text confirmed before the pilot starts |

No task list. No timeline. No integrations. No pomodoro. The app recommends a *type* of work; it does not manage the work.

---

## Open questions this teardown does not settle

- Whether the daily entry stays at one question or adds sleep quality. Focuzed's entire insight layer is sleep-driven and it needs a wearable to get it; one extra tap would give us the same dimension from self-report.
- Frontend stack.
- Whether the *Stimulators / Soothers* vocabulary earns a place in Phase 0 or waits.
