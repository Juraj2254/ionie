# Goal chain for this project

> **Superseded 26. 10. 2026.** Obrazac za prijavu teme je problemska izjava; lanac ciljeva ispod više nije preduvjet izradi. Vidi `thesis/PLAN.md` §8.

`/goal` sets a completion condition; after every turn a small fast model reads the transcript and decides whether it holds. "No" makes Claude keep working without you re-prompting. "Yes" clears the goal.

**One goal per session.** Run these in order, as separate sessions. Do not set a later goal before the earlier one's output file exists.

---

## The trap to avoid

The evaluator **only reads the conversation**. It cannot run commands or check your reasoning.

That means a condition like *"determine whether this is feasible"* is satisfied the moment any verdict is stated — including a lazy, optimistic one. A vague goal actively biases toward "yes, it's feasible," which is the opposite of what this project needs.

**Fix:** every goal below demands a named output file with named sections, per-item labels, and an explicit verdict from a fixed list. Those are hard to fake and easy for the evaluator to check.

Pair each goal with **auto mode**, or you will sit through permission prompts on every file write.

---

## Goal 1 — Evidence inventory (run first, cheap, Sonnet is fine)

Forces an honest accounting of what you actually have before any analysis leans on it.

```
/goal research/EVIDENCE-INVENTORY.md exists, lists every document in research/, classifies each one as PRIMARY-AUDIENCE-DATA, MARKET-RESEARCH, COMPETITOR-RESEARCH, or ASSUMPTION, and ends with a section titled "Questions with no supporting evidence" that lists every JTBD question we cannot currently answer from the available sources — or stop after 15 turns
```

---

## Goal 2 — JTBD analysis (run after the audience research arrives)

Every job must be traceable to a real quote, and honestly labelled.

```
/goal analysis/jtbd-analysis.md exists containing at least 5 candidate jobs, each written as a proper JTBD job statement, each traced to a specific quoted passage with its source document named, and each labelled either EVIDENCED or HYPOTHESIS according to whether it rests on primary audience data — with no job left unlabelled and no job supported only by competitor research being labelled EVIDENCED — or stop after 30 turns
```

---

## Goal 3 — THE FEASIBILITY GATE (the important one — use Opus)

This is the objective "can this actually be built" verdict.

```
/goal analysis/feasibility-verdict.md exists and, for every candidate job in analysis/jtbd-analysis.md, states: (a) what a software product could actually do about it, (b) which part of the job requires human, behavioural, or organisational change that software cannot deliver, (c) which competitor from research/market-overview.md already addresses it and how, and (d) what would have to be true for a new product to beat them. Each job ends with exactly one verdict from BUILDABLE, NEEDS-REALIGNMENT, or NOT-SOFTWARE. The document also answers separately whether the recommended job is (1) commercially viable and (2) valid as a thesis MVP that tests a hypothesis, and ends with a "Kill criteria" section naming the evidence that would disprove the recommendation — or stop after 35 turns
```

Why each clause is there:
- **(b)** is the one most likely to expose that the real problem is organisational, not technical — the classic failure of wellbeing apps.
- **(c)** blocks "we'll do it better" hand-waving by forcing a named competitor.
- **The separate (1)/(2) answers** stop a weak commercial verdict from killing a perfectly good thesis. The MVP is a research instrument, not a business.
- **Kill criteria** forces falsifiability, which is also exactly what a supervisor wants to see in a research paper.

---

## Goal 4 — Realignment (only if Goal 3 returns NEEDS-REALIGNMENT or NOT-SOFTWARE)

This is the "how should I align it better so it could be done" path.

```
/goal analysis/realignment.md proposes at least 3 alternative framings of the concept that keep the approved thesis theme intact, each stating the specific job it serves, what the software would concretely do, why it is more buildable than the rejected version, and what evidence would be needed to validate it — with one option recommended and the trade-offs of the other two stated explicitly — or stop after 25 turns
```

---

## Goal 5 — MVP scope (only after a BUILDABLE verdict)

```
/goal mvp/SCOPE.md defines the smallest application that tests the validated job's core hypothesis, listing what is IN scope, what is explicitly OUT of scope, the single hypothesis it tests, and the measurable signal that will count as validation or failure during phase-2 testing — or stop after 20 turns
```

---

## Later phases

Give each its own scoped goal once the one before it has produced its file: phase-1 research instrument, phase-2 test protocol, MVP build, production plan, digital communication plan, then thesis chapters.

Do **not** try to cover the whole thesis in one goal. A condition broad enough to cover everything is too vague for the evaluator to judge, and it will pass on the first plausible-sounding summary.

## Useful commands
- `/goal` on its own — status: condition, turns used, tokens spent, evaluator's last reason
- `/goal clear` — cancel the active goal
- Goals survive `--resume`; the turn counter resets
