# Audience Research — Energy-Based Time Management App

**Prepared:** July 2026
**For:** Final-year thesis project, Sveučilište Sjever
**Thesis framing:** The Impact of Energy-Level-Based Workday Planning on Perceived Well-Being and Fatigue

---

## 0. How to read this document

Sections 1–2 are the strategic decision. Sections 3–6 are the audience itself: who they are, what they say, where they are. Sections 7–9 are the action plan: naming, acquisition, content. Section 10 is what to do this week.

**A note on research method and its limits.** Reddit-specific threads were largely not retrievable — search engines heavily favour SEO content over raw forum posts for these keywords. What follows is drawn from: app store listings and their positioning copy, Substack/newsletter writing by and for the affected audience, Croatian journalism and academic literature, and wellness/psychology press. The Croatian academic material is unusually strong and is the most valuable single find in this document. Where language is quoted from a real person it is marked as such. Nothing here is invented.

---

## 1. The single most important finding

**The concept is validated, but the category is now contested. Your differentiation cannot be "energy levels" alone — that is already taken.**

Three apps are live and positioned on almost exactly your premise:

| App | Positioning | Overlap with your concept |
|---|---|---|
| **Focuzed: Align Tasks & Energy** | "The key to productivity isn't willpower — it's your energy level." Pulls phone + wearable health data, suggests deep work when sharp, admin when low. | **Near-identical.** This is your concept, shipped. |
| **DOTO** | "Balance Tasks, Protect Energy." Anti-burnout task manager. Tasks categorised by energy level. Explicitly targets "students and professionals feeling overwhelmed." | Same mechanic, same stated audience. |
| **Burnguard / CognitiveLoad** | Mental energy as a limited, fluctuating reserve; most productivity tools wrongly treat every hour as equal. | Same thesis premise, framed academically. |

**What this means — and it is good news, not bad:**

1. **Market validation is free.** You no longer need to prove the problem exists. Three teams spent money proving it for you. Cite them in your thesis literature review.
2. **Your differentiation must be elsewhere.** The available angles: language and culture (none of these exist in Croatian), the calendar-workload layer (Focuzed uses health data, not schedule density — your Google Calendar `freeBusy` approach is genuinely less crowded), and the transparent rules engine (defensible academically in a way an opaque AI suggestion is not).
3. **Do not compete on wearables.** Focuzed already owns that. Your API document was right to push wearables to Phase 2.

**The clearest white space:** none of these is a *Balkan* product, none speaks Croatian, and none of them has a distribution advantage in your network. That is the gap you can actually walk through.

---

## 2. Strategic fork: which track goes first

You identified two possible products. The research resolves the sequencing clearly.

### Track A — Croatian / Balkan consumer app

**Verdict: this is your thesis vehicle. Build this first.**

Reasons:

- **You can actually reach 30+ users.** Your network (students, friends, party-goers, DJs) is real, warm, and reachable without a marketing budget. For a thesis with a 3-month study window, recruitment feasibility outranks market size. A brilliant B2B concept with 4 participants is a failed thesis.
- **You are the creative department.** You can produce Croatian-language creative that lands culturally without a translator, an agency, or guesswork. This is a genuine structural advantage and it is rare.
- **No competitor speaks the language.** Focuzed, DOTO and Burnguard are all English-only. In Croatian, the category is empty.
- **Croatian academic groundwork exists** (see §5) — including validated Croatian-language burnout instruments. This makes your empirical chapter substantially easier to defend.

**Constraint to accept honestly:** the Balkan consumer market is small and price-sensitive. This track wins you a thesis and a launch story, not a business. That is the correct trade at this stage.

### Track B — International business / professional app

**Verdict: post-thesis. Design for it now, do not sell to it now.**

Reasons:

- You said you cannot reach these people on your own, and that is accurate. B2B acquisition requires either budget, warm network, or long content compounding — you have none of the three inside 3 months.
- The competitive field is strongest here. Focuzed and Burnguard are both aimed at knowledge workers.
- **But:** your CROZ position is a genuine long-term asset for this track. You already sit inside an IT consultancy with IBM partnerships. That is a B2B pilot channel most students would never have. It is just not a *this-semester* channel.

**Concrete implication for the weekend build:** keep the data model and rules engine language-agnostic and locale-aware from day one, even though the UI ships in Croatian. Your API document's normalised schema already does this correctly. Do not hardcode Croatian strings into logic.

### Recommended sequencing

```
Months 1–3   Track A: Croatian consumer MVP → thesis study → 30+ users
Month 4      Thesis writeup + defence
Post-thesis  Track B: English UI, Microsoft Graph, CROZ internal pilot
```

---

## 3. Audience segments, ranked by reachability

Ranking is by *your ability to reach them*, not by market attractiveness.

### Segment 1 — Croatian students juggling study + work + training
**Reachability: very high. Priority: primary.**

The overloaded student is the best-documented burnout population in Croatia and it is your own daily reality, which means your creative instincts about them are trustworthy.

Real voice, from a Croatian journalism student interviewed by Civilno društvo:

> Od posla, fakulteta i autoškole. Još sam morao i balansirati društveni život s tim — jednostavno nemoguće.
> *(Work, university, and driving school. And I still had to balance a social life with it — simply impossible.)*

And from a mechanical engineering student at FSB:

> Umoran sam, ljut i tužan!
> *(I am tired, angry, and sad.)*

That second quote is a headline. It is three words in Croatian, emotionally precise, and it is a real student's own phrasing rather than marketing language. Consider it seriously for landing page or campaign use — with attribution to the source article, or as anonymised sentiment.

Also from the same source, describing what the crash actually looks like — days when the effort of studying goes into staying awake rather than learning. The pattern is: exam periods as acute triggers, plus the demoralising discovery that passing one wave of exams just moves the worry to the next.

**Key behavioural insight:** this segment does not experience its problem as "time management." It experiences it as *being tired and feeling bad about it*. Marketing this as a productivity tool will miss them. Marketing it as "stop fighting your own body" will land.

### Segment 2 — Balkan nightlife / DJ / creative scene
**Reachability: very high (your network). Priority: secondary but strategically valuable.**

This is a genuinely under-served segment that no competitor is even thinking about. Their energy pattern is *inverted and irregular* — late nights, disrupted sleep, weekend peaks, weekday recovery. Every existing energy app implicitly assumes a 9-to-5 chronotype.

Why this matters:

- **Content virality.** This crowd shares. A DJ posting "this app told me not to schedule anything important on a Sunday" is organic reach you cannot buy.
- **Product credibility.** Handling irregular schedules well is a real technical differentiator, not a gimmick.
- **Thesis colour.** A sub-sample with atypical chronotypes strengthens your analysis rather than muddying it, if you frame it deliberately.

**Caution:** do not let this segment become the whole positioning. It is a wedge and an amplifier, not the core market.

### Segment 3 — Neurodivergent / ADHD adults
**Reachability: medium-high online. Priority: high — this is the most motivated audience found.**

This is the strongest finding after the competitive landscape. This group *already thinks in energy-budget terms*, is vocal, actively hunting for tools, and consistently underserved by mainstream productivity apps.

The language is remarkably consistent and remarkably usable:

- "cognitive-energetic dysregulation" — the clinical framing; brains whose energy systems don't align with the demands placed on them
- **"low brain days"** — the community's own term for when usual strategies stop working. This is excellent, specific, non-clinical language.
- "like your brain called in sick but forgot to tell your body" — from an ADHD newsletter. Vivid, shareable, immediately recognisable.
- "If your planner feels more like a guilt trip than a tool" — from a product listing, and it captures the core objection to existing tools precisely.
- "You're not lazy — your brain just needs a better system"

Recurring structural complaints about existing tools:

1. **Rigid planners create shame.** Traditional planners "make you feel like a failure when you can't follow rigid schedules."
2. **Decision-making is itself the drain.** On a low-capacity day, figuring out what to do next costs energy the person doesn't have. This is a *product design requirement*: your app must reduce decisions, not add a new interface to configure.
3. **Reactive rather than prepared.** People handle low-energy days by scrambling, then feeling ashamed. The unmet need is a system already in place *before* the crash.
4. **Meditation frequently doesn't fit.** Multiple accounts of being unable to sit still for meditation but finding real relief in movement or yoga instead.

There is also a whole cottage industry of paid Notion templates and PDF planners built around exactly this — "organizes tasks by effort level (so you don't waste energy deciding)," "energy tracker to spot patterns," "mood & energy check-ins." **People are already paying €5–27 for static PDFs that do a worse version of what your app does.** That is validated willingness-to-pay, and it is a low bar to beat.

### Segment 4 — Croatian knowledge workers / professionals
**Reachability: low without help. Priority: Track B, post-thesis.**

Well-documented need. Croatian occupational-health sources describe the burnout progression in exactly the terms your product addresses: a lack of energy for work accompanied by exhaustion, then chronic fatigue where "the thought of tomorrow's obligations exhausts them further," followed by sleep problems, and attention and concentration difficulties. Note the sequencing — energy depletion appears *early*, before the sleep and cognitive symptoms. That is an argument for early intervention and it is useful framing for both product and thesis.

Your CROZ colleagues are the accessible slice of this segment. Use them as a cross-check group, not the primary study population.

---

## 4. What people have already tried, and why it failed

This section is your messaging goldmine. Position against these, not against other apps.

### Meditation and mindfulness apps
**Complaint: relief is real but short-lived, and the practice itself demands energy.**

One account described meditation working well but the effect lasting only a couple of hours or half a day. Another described burnout making meditation impossible — not wanting to get out of bed, not wanting to unroll the mat, not wanting to sit with the resistance.

There is a real insight buried here worth stealing: that person's solution was to *remove decisions from the practice* — laying out clothes the night before so getting dressed involved no thought. Same principle as your app. Lower the activation cost.

The meditation industry itself has acknowledged the problem — one major app publicly launched a campaign aimed at people who feel like "bad meditators," acknowledging that the category sold one-size-fits-all instant zen.

**Your angle:** *"Doesn't wear off by lunch."* Or in Croatian framing: not another practice to keep up.

### Manifestation, affirmations, vision boards
**Complaint: "manifestation burnout" — the ritual becomes a second job.**

This is a documented and named phenomenon. The pattern: someone wants a big life change, manifesting becomes the primary tool, and they burn out trying too hard. Courses pile up, routines expand, and toxic positivity creeps in — negative emotions get treated as failure. One person was told by a coach that her anxiety was "blocking her manifestations," so she had to stay positive at all costs, which left her ashamed of her real feelings.

Most at risk: Gen Z, young women immersed in social media spirituality, and perfectionist high achievers. **That is a large, specific, reachable audience actively experiencing the failure of their current tool.**

The recommended fix from a practitioner is *subtraction, not addition* — stop all techniques for a day.

**Your angle, and it is a strong one:** you are the app that asks for less, not more. Ten seconds a day. No streak to protect, no ritual to maintain, no vibe to raise. If your check-in ever feels like homework, you have built the wrong product.

### Productivity apps and planners
**Complaint: the system becomes the work.**

Documented pattern: managing the system becomes more demanding than doing the actual work. Endless tweaking and re-prioritising eats the time that should go to real progress. People build the "perfect system" instead of getting things done — a simple to-do list expands into categories, subcategories, deadlines, tags, and notifications that never stop.

There is a striking counter-example worth knowing about: an app called Mom Clock built on the opposite premise — that people don't need motivation, they need *enforcement*, and that every gentle nudge becomes another excuse. Its users are described as "exhausted optimizers." Whether or not you agree, it identifies a real segment: people who have tried multiple systems without lasting results and are sick of encouragement.

**Your angle:** your app makes *one* decision per day for the user and then gets out of the way. Frame the ten-second check-in as the entire commitment.

### Supplements, caffeine, adaptogens
**Complaint: treats the symptom, no learning, no pattern.**

Croatian student media recommends adaptogens (ginseng, rhodiola, schisandra), hydration, naps, and social interaction for study fatigue. Croatian wellness commerce pushes saffron, magnesium, B-complex, and ashwagandha for burnout.

Notably, the *good* advice in that student article is closer to your product than to a supplement: better to nap and then work rested than to force yourself awake all day, because forcing it achieves nothing. That is energy-matched scheduling in plain language.

**Your angle:** the app doesn't sell you anything to consume. It tells you *when*.

---

## 5. Croatian academic foundation — your thesis advantage

This is the most immediately valuable section for your thesis and it costs you nothing to exploit.

### Existing Croatian student burnout research

- **Student burnout across six Croatian universities** (Zagreb, Rijeka, Osijek, Zadar, Dubrovnik, Pula), N = 897, collected April–May 2021. Sample was 723 women and 174 men. This paper also notes that roughly 25% of students face serious and long-lasting psychological difficulties, alongside widespread anxiety, tension and insecurity. **This is your literature review's backbone and your justification for why the problem matters in Croatia specifically.**
- **Stress and burnout at University of Zagreb**, N = 728, using the Oldenburg Burnout Inventory. Notably, data for most participants was collected via online questionnaire distributed through social networks — precedent for your own recruitment method.
- **University of Split medical faculty**, N = 938 students, cross-sectional questionnaire.

### Validated Croatian-language instruments — use one of these

Do not write your own fatigue questions. Your mentor will ask why you didn't use a validated instrument, and there are Croatian ones:

| Instrument | Status in Croatian | Fit for your study |
|---|---|---|
| **BAT-23** (Burnout Assessment Tool) | Croatian version empirically validated on a representative sample of the working population (N = 768), **with national statistical norms published**. Subscales: Exhaustion, Emotional difficulties, Cognitive difficulties, Psychological distance from work. Internal consistency .81–.90. | **Strongest option.** National norms mean you can situate your participants against Croatian baselines — a serious advantage. |
| **MBI-SS** (Maslach Burnout Inventory – Student Survey) | Validated on Zagreb students specifically. | Good if you stay strictly student-focused. |
| **OLBI** (Oldenburg) | Used in the N=728 Zagreb study. | Viable precedent. |

**Recommendation:** propose BAT-23 to your mentor, with MBI-SS as fallback if they prefer a student-specific instrument. The existence of published Croatian norms for BAT-23 is a real methodological asset — mention it explicitly when you ask.

One caution from the Croatian clinical literature that you should reflect in your writing: the Maslach questionnaire was originally developed for research purposes rather than clinical practice. Keep your language on the research side of that line.

### Ethical boundary — non-negotiable

Every Croatian clinical source treats burnout as a recognised occupational phenomenon (WHO ICD classification, 2022) that can be linked to diagnosable disorder. **Your app must not claim to detect, diagnose, or treat burnout, depression, or clinical fatigue.** Frame all output as personal productivity and wellbeing insight based on user-provided signals. This matters for three separate reasons: app store review, thesis ethics approval, and basic honesty to users.

Ask your mentor early whether Sjever requires ethics sign-off for collecting self-reported wellbeing data. If it does, that is weeks of lead time and it belongs in September, not October.

---

## 6. Where these people actually are

Ranked by realistic value to you.

### Tier 1 — Your own network (highest conversion, lowest cost)
- **University peer groups** — WhatsApp/Viber class groups, faculty Facebook groups, corridor conversations. Note: students scatter for summer; contacts collected now, activated in October.
- **DJ / nightlife / party circles** — Instagram DMs, close friends stories, event group chats.
- **Gym / kickboxing / cycling circles** — people who already think about recovery and training load. Conceptually pre-sold.
- **CROZ colleagues** — Slack, in-person. Secondary cross-check group.

### Tier 2 — Croatian digital channels
- **Studentski.hr** — actively publishes on student fatigue and energy ("Kako se riješiti umora i nedostatka energije za vrijeme studiranja", "6 jednostavnih trikova za svladati umor tijekom učenja"). They cover student tech and discounts too. **A pitch to them is realistic and free.** This is the single best Croatian media target.
- **Faculty student associations and student councils** — institutional email lists, event boards.
- **Croatian student Facebook groups** — still the default coordination layer for Croatian student life.
- **Croatian Instagram / TikTok** — your own creative advantage. See §8.

### Tier 3 — International online communities (Track B groundwork)
- **ADHD communities** — the most motivated audience identified. Substack newsletters in this space (ADHD Wisdom Tools, Authentically ADHD, and similar) have engaged, self-selecting readerships and their authors are often open to collaboration.
- **r/ADHD, r/productivity, r/GetStudying, r/college** — worth manual investigation. Note: search engines surface these poorly, so this requires you to browse directly rather than research remotely. 20 minutes of scrolling with a notes file open will beat any amount of second-hand summary.
- **Notion template marketplaces (Gumroad)** — where people already pay for inferior static versions of your product. A free companion template is a legitimate acquisition channel.

### Explicitly deprioritised
- Paid ads — no budget, and B2B CAC is brutal.
- LinkedIn — right channel for Track B, wrong channel for Track A, and your CROZ context makes personal-project posting there slightly awkward.
- Building a Discord community — high maintenance, low return at your stage.

---

## 7. Naming — the creative brief

### What the name must do

1. **Work in Croatian and in English** — Track A ships Croatian, Track B needs the same name to travel.
2. **Be sayable out loud in a loud room.** Your best distribution channel is a friend telling another friend at a party. Two syllables preferred, three maximum. No spelling explanations.
3. **Encode energy, not time.** Every competitor name leans on focus or tasks (Focuzed, DOTO, Burnguard). Energy vocabulary is comparatively open.
4. **Avoid clinical and avoid wellness-cliché.** No "zen", no "mind", no "calm", no "burnout" in the name. The first two are exhausted; the third makes it sound like a medical product and creates the diagnostic-claim problem from §5.
5. **Be available** — domain, Instagram handle, App Store name.

### Direction A — Croatian, battery/electricity metaphor
The strongest territory, because "empty battery" is already how Balkan people describe this state in everyday speech. Instantly understood, zero explanation needed.

- **Baterija** — literal, universally understood, "prazna baterija" is existing idiom. Risk: generic, hard to own, hard to trademark.
- **Napon** — voltage, but also tension/strain. Double meaning is genuinely good. Short, strong consonants, travels reasonably to English speakers.
- **Struja** — current/electricity. Very Croatian, very colloquial.
- **Punjač** — charger. Warm, slightly funny, self-explanatory.
- **Volta / Volt** — international, technical, clean. Probably taken.

### Direction B — Croatian, energy/drive slang
Higher virality potential, higher risk of untranslatability.

- **Gas** — from "daj gas." Punchy, instantly Balkan, one syllable. But semantically it points to *pushing harder*, which is the opposite of your product's message. Probably wrong despite sounding great.
- **Tempo** — works identically in Croatian and English, means pace not speed. Understated and accurate. Possibly too generic.
- **Ritam** — rhythm. Ties neatly to your DJ/music network. Warm, human, non-clinical.
- **Doza** — dose. Slightly edgy, memorable. May read as drug-adjacent, which for the nightlife segment is a feature and for the business segment is a problem.

### Direction C — Coined / abstract
Best trademark and domain availability, worst instant comprehension.

- **Vitals / Vitalis** — Latin root, reads across languages.
- **Zenit** — peak. Identical in Croatian and English. Suggests finding your peak hours. Strong candidate.
- **Kadenca / Cadence** — rhythm of effort, borrowed from cycling. Ties to your own cycling interest. Sophisticated, slightly niche.

### Recommendation

**Shortlist for testing: Napon, Ritam, Zenit.**

All three: two syllables, work in both languages, encode energy or rhythm rather than time or force, avoid clinical register, and sound like a product rather than a self-help programme.

- **Napon** is the boldest — the tension/voltage double meaning is genuinely clever and it sounds like nothing else in the category.
- **Ritam** is the warmest and best-suited to your music network, where a lot of your early virality will come from.
- **Zenit** is the most internationally scalable and the safest bridge to Track B.

**Test method, cheap and fast:** put all three in an Instagram story poll to your own network. You will get 50+ responses in a day, it costs nothing, and it doubles as pre-launch awareness. Do this *before* committing to logo or design system.

---

## 8. Acquisition plan — Track A (Croatian)

### Phase 1: Now → mid-August (before students scatter)
**Goal: contact list, not users.**

- Landing page in Croatian, one page, single call to action: email or Instagram follow.
- Headline built on real student language, not marketing language. The "Umoran sam, ljut i tužan" register is what lands.
- Ask one qualifying question at signup: *"Would you try this in October?"* A yes is worth more than a follower.
- Personal outreach to your own network — DMs, not broadcast posts. Target: 40–60 contacts to yield 30+ October participants.
- Run the name poll (§7).

### Phase 2: mid-August → September (dead recruitment period)
**Goal: build and prepare, do not push acquisition.**

- Students are unreachable. Accept it. Use the time for refinement on cheap models.
- Prepare content assets for the October push.
- Pitch Studentski.hr — they publish exactly this topic and the new academic year is their natural hook. Offer a student-built-it angle; Croatian media likes local student projects.
- Lock the study design and ethics approval.

### Phase 3: October (semester start — your one real window)
**Goal: 30+ active study participants.**

- Semester start is peak receptiveness: fresh resolutions, new timetables, and the memory of last year's exam-period crash still recent.
- Activate the contact list personally, individually. Not a mass email.
- Faculty presence — student association channels, notice boards, lecture-break conversations.
- Baseline measurements collected *before* anyone opens the app. This cannot be retrofitted.

### Content that will actually travel in this network

Your creative advantage is cultural specificity, so use it:

- **The exam-period crash, told honestly.** Not advice — recognition. Balkan humour about suffering is a real genre and you know how to write it.
- **"Which energy type are you"** style formats. Highly shareable, low effort, doubles as onboarding for the concept.
- **DJ/nightlife angle.** "Your body doesn't know it's Monday." Nobody else in this category can credibly make this content.
- **Anti-wellness positioning.** Croatian audiences are broadly sceptical of imported wellness culture. Leaning into "this is not another meditation app, you don't have to become a different person" will land better here than it would in California.

---

## 9. Content and SEO groundwork — Track B (post-thesis)

Low effort now, compounds later. You already do SEO/AEO/GEO work professionally, so this is your home ground.

**Content gaps found — topics with real demand and weak existing coverage:**

1. **"Low brain days"** — community's own term, almost no authoritative content behind it.
2. **Energy-based planning for irregular schedules** — shift workers, nightlife, freelancers. Entirely unserved; every existing tool assumes 9-to-5.
3. **Why meditation relief doesn't last** — a real, repeatedly-voiced complaint with no honest content answering it.
4. **Manifestation burnout as a productivity problem** — currently framed only in spiritual/wellness terms. Nobody has connected it to scheduling and energy budgeting.
5. **Croatian-language energy management content** — essentially nonexistent. You could own this category in Croatian within months, and it feeds Track A too.
6. **Meeting density vs. cognitive capacity** — your Google Calendar `freeBusy` angle. Technical, defensible, and nobody owns it.

**Recommendation:** two or three posts before the thesis is due, purely for indexing time. Not a content programme. Croatian-language posts (#5) do double duty and should come first.

---

## 10. Decisions and next actions

### Decided by this research

| Question | Answer |
|---|---|
| Is the concept validated? | Yes — three live competitors prove the market. |
| Which track first? | Croatian/Balkan consumer (Track A). |
| Primary study population? | Croatian students juggling study + work + training. |
| Secondary segments? | Nightlife/DJ scene (virality), ADHD adults (motivation), CROZ colleagues (cross-check). |
| Wearables in MVP? | No. Focuzed owns that ground; your API doc was right. |
| Differentiation? | Croatian language + calendar-load layer + transparent rules engine. |
| Thesis instrument? | Propose BAT-23 (Croatian norms exist); MBI-SS as fallback. |
| Positioning against? | High-effort wellness routines. You ask for ten seconds, not a lifestyle. |

### Still open

- Final name — test Napon / Ritam / Zenit this week.
- Whether Sjever requires ethics approval — ask your mentor immediately.
- Monetisation for Track A — Balkan price sensitivity is real; free-for-thesis is the honest answer for now.

### This week

1. **Ask your mentor about BAT-23 and ethics approval.** Longest lead time of anything on this list. Do it first.
2. **Run the name poll** on Instagram. One day, free, doubles as awareness.
3. **Landing page in Croatian** with the October qualifying question.
4. **Start DM outreach** to your own network before summer scatters everyone.
5. **Weekend Fable build** — repos, DB schema, Calendar integration, responsive UI, evening reflection loop.

---

## Sources

Croatian student burnout journalism — Civilno društvo, *"Umoran sam, ljut i tužan – studenti otvoreno o burnoutu"*
Croatian student burnout study across six universities (N=897) — ResearchGate, *Studentsko sagorijevanje: izazov sveučilištima*
University of Zagreb stress and burnout study (N=728) — dabar.srce.hr
University of Split medical faculty burnout study (N=938) — zir.nsk.hr
BAT-23 Croatian validation and national norms — hrcak.srce.hr
MBI-SS Croatian student validation — zir.nsk.hr
Croatian clinical burnout descriptions — Škola narodnog zdravlja dr. Andrija Štampar; Poliklinika BINOVA
Croatian student energy/fatigue content — Studentski.hr
Manifestation burnout — Yahoo Creators / Bustle, interviews with Shawna Thibodeau
ADHD low-energy language and community terminology — AFFiNE; Authentically ADHD (Substack); ADHD Wisdom Tools (Substack)
Competitor positioning — Apple App Store listings for Focuzed, DOTO; Burnguard/CognitiveLoad
Productivity app failure patterns — AOL/Clever Dude; Medium (avare); Mom Clock press coverage
Meditation practice barriers during burnout — Forgetting the Self (Substack); Happier press release
ADHD planner and template market pricing — Gumroad listings

---

*Compiled from web research, July 2026. Croatian academic sources are the strongest material here and are directly citable in your thesis. Reddit-specific voice-of-customer remains a gap — 20 minutes of manual browsing in r/ADHD or r/GetStudying with a notes file would fill it faster than any further remote research.*
