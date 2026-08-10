# Zenit — brand rationale

**Status:** source material for Ch 4.2 (*Pozicioniranje i vrijednosna ponuda*).
**Scope:** rationale and constraints only. **No user-facing copy appears in this document** — app strings, landing page and poll wording are written by the author.

---

## The name

Selected from the Napon / Ritam / Zenit shortlist in [audience-research.md §7](../research/audience-research.md#L287). Three arguments, strongest first.

### 1. A zenith implies a descent

Every competitor promises sustained optimisation. Focuzed's paywall reads *"Unlock Your Peak Performance"*; its onboarding sells a *"Peak Focus Window."* The implied model is a ceiling you can raise by paying.

Zenit concedes the opposite. Naming a high point admits a low one. That is not a weakness in the name — it is the differentiating claim, and it maps onto three things the project has already committed to:

- the peak / trough / rebound structure of the rules engine ([engine.ts](../app/src/lib/rules/engine.ts))
- the anti-wellness positioning in [§4](../research/audience-research.md#L173), where the competitor to beat is the high-effort routine people already abandoned
- the prohibition on efficacy claims — a name that promises less is easier to keep honest

### 2. The zenith is observer-relative

It is not a clock time. It shifts with latitude and season, so the same moment differs for every observer. The metaphor already contains personalisation, which is the product's actual claim rather than a marketing overlay.

### 3. It satisfies the §7 brief

Two syllables. Identical in Croatian and English. Encodes position rather than force — unlike *Gas*, which §7 rejected for pointing at pushing harder. Non-clinical register, so no diagnostic-claim exposure.

---

## Two risks

### Vocabulary collision with Focuzed

*Zenit* means peak. Focuzed's core vocabulary is peak. This is a real overlap and hand-waving it would be exactly the "we will do it better" non-answer CLAUDE.md prohibits.

The distinction that holds:

|  | Focuzed | Zenit |
|---|---|---|
| Peak is | an achievement to unlock | a moment that arrives |
| Obtained by | subscribing | noticing |
| Occurs | when optimised | regardless |

The zenith happens whether or not anyone acts on it. That is defensible in a viva — but only if the copy sustains it, which is the author's responsibility and the reason no copy appears here.

### Trademark and search

Zenit collides with Zenit St. Petersburg, Zenit cameras, and Zenith watches. Per CLAUDE.md these are two separate questions and must be answered separately:

- **As a thesis MVP:** irrelevant. The instrument is used by ~30 recruited participants who receive the link personally. Discoverability is not a variable in the study.
- **As a commercial product:** serious. Organic search is effectively unwinnable against a football club, and a trademark application in class 9/42 would face prior marks. This does not block the thesis; it belongs in Ch 4 as a stated limitation of the commercialisation path.

`zenit.hr` resolves to an existing registration. Unresolved, blocks nothing — the study runs on a `.vercel.app` subdomain.

---

## Competitive colour position

Sampled from the nineteen screenshots in `research/competitors/focuzed/` by decoding the JPEGs and counting quantised pixels, discarding near-white, near-black, and low-saturation values.

| Sampled | Role | Share of frame |
|---|---|---|
| `#70a050` | sage green — primary buttons | 4.45% |
| `#103020` | dark forest — app icon | 3.89% |
| `#8040e0` | violet — conversion CTAs | 3.20% |
| `#b0f050` | lime — logo mark | 0.60% |
| `#2040b0` | blue — the "FUEL" ring | 0.21% |

Focuzed occupies green, violet, and a slice of blue. **Warm territory is essentially unclaimed** across the competitors in the market overview. That is a measured observation rather than a preference, and it is what makes amber available.

---

## Colour rationale

### Palette A — time of day

Hue derived from sky colour at each circadian phase, so the palette encodes the rules engine rather than decorating it.

| Token | Hex | Phase |
|---|---|---|
| `peak` | `#2053cb` | morning azure |
| `trough` | `#0c6764` | cool teal |
| `rebound` | `#894e13` | warm amber |
| `night` | `#6448b8` | deep indigo |

**Colour encodes time of day, never energy quality.** This distinction is what keeps the palette compliant with the prohibition on severity coding: a trough rendered as a warning would imply the app is assessing the participant's state, which edges toward the diagnostic claim the project forbids.

The four values were **solved, not chosen.** Each hue was searched over lightness until its WCAG relative luminance landed on 0.108, so all four carry identical perceptual weight and no phase visually outranks another.

### Palette B — single hue

| Token | Hex | Role |
|---|---|---|
| `primary` | `#254be0` | deep cobalt |
| `primary-hover` | `#1835a7` | |
| `accent` | `#894e13` | amber, sparing use |

The justification is optical rather than decorative: **the sky is at its deepest, most saturated blue directly at the zenith.** The colour is literally what the name refers to.

Shared neutrals in both: `base #ffffff`, `surface #f4f5f9`, `border #dfe2ec`, `muted #5a6178`, `contrast #12151f`.

---

## Audit findings

Full workings in [`brand/palette-audit.html`](brand/palette-audit.html), which computes every ratio in the page rather than asserting it.

**Contrast: no failures.** Every foreground/background pair in both palettes clears WCAG AA for body text. Worst case across the entire system is 5.64:1 against a 4.5:1 requirement. Nothing reaches AAA (7:1) — reaching it would require darkening the brand colours until the four phases stopped being distinguishable from one another.

**One unavoidable conflict, and it decides how phase must be presented.** Solving Palette A's phases to identical luminance means they collapse to the same grey under desaturation, and compress heavily under deuteranopia and protanopia.

Equal weight and greyscale separability are mutually exclusive by definition. Equal weight is the correct choice, because the alternative encodes severity. The consequence is binding:

> **Phase must never be carried by colour alone.** Every recommendation states its phase in words, exactly as the rules engine already returns it in the `reasons` array. Colour is redundant reinforcement, not the channel. This is WCAG 1.4.1 regardless of palette.

Palette B avoids the question entirely by never encoding phase in colour.

---

## Constraints binding on copy

The author writes the words. These constraints are inherited from CLAUDE.md, CONTEXT.md and [audience-research.md:219](../research/audience-research.md#L219), and they bind whatever is written:

- No claim to detect, diagnose, screen for, or treat any condition
- No risk scores, severity levels, or comparison to clinical thresholds
- No efficacy claims without measured data — and the study's own data must be reported even if it comes out flat
- No streaks, guilt mechanics, or absence-shaming
- Register: participant-facing product voice, not the academic register of the thesis. CLAUDE.md's terminology rules (*programsko rješenje*, third person, no anglicisms) govern the thesis text, not the interface
- Phase always named in words, per the audit finding above

---

## Decision, August 2026

**Palette B as the brand; Palette A's hues as functional accents.**

Cobalt `#254be0` carries the identity everywhere — app chrome, landing page, poll materials — because one hue is recalled more reliably than four, and because it removes any possibility of the brand itself reading as a severity signal. Palette A's phase hues survive only as small accents inside the recommendation card, always beside the phase named in words.

**One consequence fell out of the arithmetic.** `peak` and the brand primary computed to a contrast ratio of 1.00 — identical. Rather than nudging them apart, *peak simply is the brand colour*. Zenit means the zenith; the peak being the brand is correct rather than a collision. That leaves three distinct accents, not four.

Shipped values: [`app/src/styles/tokens.css`](../app/src/styles/tokens.css). Plain custom properties, no build step, so the same file serves the React app and the plain-HTML landing page in September.

**Contrast is a tested property, not a claim.** [`tokens.test.ts`](../app/src/styles/tokens.test.ts) parses the shipping CSS and asserts every ratio on every run — 28 assertions across both colour modes, including that the four phases stay within a 1.15 luminance spread. It caught a real defect on first run: `border-strong` at `#959595` gave 2.9953:1 against a 3.0 requirement, a shortfall no eye would detect.

Dark mode is included and re-solved rather than lightened by eye. It is not a nicety: the app has a *night* phase and will be opened at 23:00, and a white page at that hour is hostile to the person just asked to report how sleepy they are.

## Open

- `zenit.hr` — registered to someone else. Check whether parked and for sale, or pick a variant.
- Logo and wordmark.
- The recognition poll — structure ready in [`brand/poll-design.md`](brand/poll-design.md), wording pending.
