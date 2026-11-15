# Realignment — three framings that keep the approved title

> **Superseded 26. 10. 2026.** Odlučeno je slijediti odobreni obrazac (`thesis/prijava-teme.md`), koji opisuje preporuku termina za najvažniji zadatak. Vidi `thesis/PLAN.md` §8.

**Trigger:** the author's own assessment, 11 August 2026 — *"nobody will want to use an app for their energy problems. They will just sleep, not use software, or go to a psychiatrist… those screens do not [solve anything]."*

**Status of every job statement below: HYPOTHESIS.** No primary audience data exists. `research/audience-research.md` is compiled web research with no interviews or surveys by the author, so nothing here is EVIDENCED and CLAUDE.md requires that be stated in writing.

**Hard constraint:** the approved title stays untouched — *Razvoj i ispitivanje programskog rješenja za planiranje radnog dana prema energetskim razinama korisnika.* Every framing below must be a software solution that plans a workday according to energy levels. Anything requiring committee re-approval is out of scope five months from defence.

---

## Why the built version was rejected

Not on taste. Three specific grounds, two of them from the project's own documents.

**The advice is already known.** The engine's output for an alert participant at 09:00 is *do demanding work*. Nobody needs software to learn that mornings are good for hard tasks. The recommendation carries no information the participant lacked.

**The payoff arrives after the user is gone.** Pattern-based value needs roughly fourteen days of data. Behaviour-change dropout happens around day three. The design asks for two weeks of compliance before returning anything only it could produce. CLAUDE.md flagged this in advance: *"A product whose core loop is 'user logs their energy daily' depends on the exact behaviour that usually fails."*

**The closest competitor abandoned the same loop.** `analysis/focuzed-teardown.md` — Focuzed, a funded shipping product, has **no daily check-in anywhere**. It infers from wearables and sells a task manager. Either they never attempted daily self-report or they attempted it and it died. Both readings are evidence against the built design.

**What survives.** The rules engine, schema, RLS, tokens and tests are not wasted — every framing below reuses them. What changes is what the software *returns*, not how it is built.

---

## Framing 1 — Dnevni kapacitet *(recommended)*

### The job

> **When** I have more to do today than I have capacity for, and I already know I am running on too little sleep, **I want** something to tell me honestly what will not fit, **so I can** drop it deliberately instead of failing at it by accident at 23:00.

### What the software concretely does

The participant lists what they intended to do today — three to six items, one line each — and answers the two-question check-in that already exists. The app returns a **plan with an explicit cut line**: these fit today, these do not, move them.

The existing rules engine supplies the shape of the day; the new part is the arithmetic of subtraction. Output names what to drop and why, in the same *Na temelju* pattern already built.

### Why it is more buildable than the rejected version

**It returns value on first use.** This is the decisive difference. Nothing accumulates, nothing waits for day fourteen, and the day-three dropout cliff stops being fatal because the product has already delivered by then.

It is also the most literal reading of the approved title. *Planiranje radnog dana prema energetskim razinama* is planning a **day**, not recommending a **moment** — which is what was actually built. This framing corrects a drift away from the approved scope rather than introducing a new one.

Build cost is roughly one extra screen. The engine, schema and tokens carry over.

### Why it might solve something real

Every planning tool on the market adds. Notion, Google Calendar, Todoist, Sunsama — all of them help you hold more. **None of them subtract.** An exhausted student does not need a better container for six tasks; they need permission to do three, given by something other than themselves.

That permission is the product. It is also unclaimed: `research/market-overview.md` lists Sunsama as the only competitor doing workload realism, and it targets knowledge workers in English.

### What evidence would validate it

- **Behavioural, primary:** do participants act on the cut? Adherence here means *something was dropped*, which is observable rather than self-reported.
- Do they open it on days they did not have to — i.e. is it hired, or merely complied with?
- **Disconfirming:** if participants list tasks and then do all of them anyway, the cut line is being ignored and the framing has failed. This is a clean, early kill signal — visible within days, not weeks.
- WHO-5 and Karolinska pre/post remain exactly as approved.

### What it does not solve

Entering tasks is friction, and it is friction Notion already absorbs. There is a real risk of sliding into being a worse to-do app — which is precisely what happened to Focuzed. The guard: **the app never stores a task list across days.** Today's items, today's cut, gone tomorrow. The moment it persists a backlog it has become the thing it was meant to replace.

---

## Framing 2 — Trenutna odluka

### The job

> **When** I have a window of time and one demanding thing I have been avoiding, **I want** to know whether to spend the window on it or on something lighter, **so I can** stop burning the window on the decision itself.

### What the software concretely does

Opened on demand, never daily. Two questions, one answer: use this window for the hard thing, or don't. No streak, no history, no ritual.

### Why it is more buildable than the rejected version

Lowest build cost of the three — it is essentially the screens already specified, minus the daily obligation. And it removes the retention dependency entirely by *not having one*: episodic use is the design, so sporadic use is not failure.

It also matches the audience insight in `CONTEXT.md` §4 most directly — *decision-making is itself the drain*. This framing does one thing: it removes a decision on a day when decisions are expensive.

### What evidence would validate it

- Unprompted open rate. Nobody is reminded, so every session is voluntary — an unusually clean signal of value.
- Does reported energy at the moment of opening predict which windows get used well?

### Trade-off, stated explicitly

**It weakens Chapter 3.** CLAUDE.md's approved design lists *"usage logs, frequency of daily energy entries"* as data. Episodic use produces sparse, irregular series that will not support a longitudinal claim. WHO-5 and Karolinska pre/post survive, but the middle of the study thins out considerably.

Strongest product framing of the three; weakest research instrument. That trade is the reason it is not recommended.

---

## Framing 3 — Tjedna retrospektiva

### The job

> **When** a week has gone badly and I cannot tell whether it was circumstances or me, **I want** to see what actually happened across it, **so I can** stop reading a bad fortnight as a character flaw.

### What the software concretely does

Minimal daily input, but the output is weekly and **descriptive rather than prescriptive**: here is what your week looked like, here is where it dipped, here is what preceded the worst days. No advice, no optimisation, no score.

### Why it is more buildable than the rejected version

It makes a weaker claim, and weaker claims are easier to keep honest. Descriptive statistics on a participant's own data require no predictive accuracy and no assertion that the app improved anything. It is also the safest framing against the prohibition on clinical claims — describing is not diagnosing.

It fits the wellbeing outcome measures more naturally than either alternative: WHO-5 asks about the last two weeks, and so does this.

### What evidence would validate it

- Was any of it **surprising**? A retrospective that only confirms what the participant already believed has no value. Ask directly.
- Does the framing change self-attribution — from *"I was lazy"* toward *"that week was hard"*?

### Trade-off, stated explicitly

**It inherits the fatal flaw unchanged.** Value still arrives at day seven at the earliest, and dropout still happens at day three. Of the three framings this is the one that does least about the specific problem that prompted the realignment. It is included because it is the most honest and the most defensible academically — not because it fixes the retention gap.

---

## Recommendation

**Framing 1, Dnevni kapacitet.**

The deciding factor is single and concrete: **it is the only framing that returns value before the user leaves.** Framing 3 delivers on day seven, Framing 2 delivers per session but yields thin data, Framing 1 delivers on first open and keeps the daily series intact.

Secondary reasons, in order:

1. It is the most literal reading of the approved title, and it corrects a drift — what was built recommends a *moment*, the title promises a *day*.
2. Subtraction is genuinely unclaimed. Every competitor helps you hold more.
3. Adherence becomes observable — *was something dropped* — rather than self-reported.
4. It has a fast, clean kill signal. If participants do everything anyway, the hypothesis is dead within days and Chapter 3 reports that honestly.

**It reuses everything already built.** Engine, schema, RLS, tokens, tests. The change is one screen and what the output says.

---

## The two questions, answered separately

CLAUDE.md requires these never be merged.

**Is this a viable commercial product?** Still probably not, and Framing 1 does not change that. The market is crowded, the signal is weak, and the behaviour it depends on is the one that usually fails. The author's assessment stands.

**Is it a valid instrument for testing a hypothesis?** Yes — and more so than the rejected design, because it has a falsifiable prediction (*participants will drop tasks when told to*) that can be disconfirmed inside a week.

**A null result remains a valid thesis.** If nobody drops anything, that is a finding about self-report energy tools as a category, and it is more defensible in a viva than a manufactured success. Nothing here requires the product to work. It requires the measurement to be honest.

---

## Kill criteria

Framing 1 is disproven if:

- Participants list tasks and complete all of them regardless of the cut line, for two consecutive weeks
- Participants stop listing tasks but keep answering the energy question — the planning layer is being skipped, and it was the entire point
- Post-study interviews say the cut felt arbitrary rather than justified, which would indict the rules engine rather than the framing
- Task entry proves to be the dropout point, in which case friction beat the value and Framing 2 becomes correct

Any of these appearing by mid-October is enough to switch to Framing 2 for the remaining weeks and report the switch, with its reasoning, in Chapter 3.
