# Duolingo pattern study: spacing, motion, interactions and copy length

What ionie takes from Duolingo, measured on the live product on 22 Nov 2026, and how each value maps onto ionie screens. The values feed [`motion-and-interactions.md`](motion-and-interactions.md) and the mockups in [`design/ux/mockups/`](../../design/ux/mockups/index.html).

Scope (Juraj, 22 Nov 2026): copy Duolingo's **patterns** 1:1 (spacing, sizes, timing curves, interaction sequence, copy length). Do **not** copy its characters, illustrations, sounds, colours, fonts or brand look. ionie keeps its bee, emission colours, Baloo 2 / Nunito and the iOS 26/27 Liquid Glass chrome.

---

## 1. Method and limits

| What | How |
|---|---|
| Source | `duolingo.com` web app in headless Chromium at a 390 × 844 px phone viewport (Playwright), no account |
| Screens | 14 states: landing, course picker, 11 onboarding steps (`welcome?welcomeStep=…`), placement lesson with match-pairs, multiple choice, fill-in-the-blank, correct and wrong feedback panels |
| Spacing and type | `getBoundingClientRect()` and `getComputedStyle()` on every visible control and text node |
| Motion | `document.getAnimations()` read on the frame after each tap (duration, delay, easing, keyframes), plus the shipped CSS (`@keyframes`, `transition`, `:active` rules) |
| Copy | `innerText` of each screen, word counts below |

**Shows:** exact values of the Duolingo **web** app at a 390 px viewport on 22 Nov 2026.
**Inferred:** that the native iOS app uses the same system. The web app shares its design tokens (`--web-ui_*`) and layouts with the apps, but native sizes and character animation (Rive) can differ by a few points. No native app or video was measured frame by frame; Appllama (paid) was not used.
**Assumed:** that these patterns transfer to ionie's job. Duolingo optimises a daily learning habit; ionie asks for two check-ins a day. Retention evidence for Duolingo does not transfer to ionie.

---

## 2. Spacing and sizes (px at 390 px width, used 1:1 at ionie's 402 px)

| Element | Duolingo measured | ionie before | ionie now |
|---|---|---|---|
| Screen side padding | `16` (lesson, onboarding, footer) | `22` | **`16`** |
| Primary button | `50` tall, radius `16`. Darker `4` px bottom lip. Label `15/18`, weight 700, tracking `0.8`, uppercase. Padding `0 16` | `58`, radius `20`, lip `6`, `19` px sentence case | **`50`, radius `16`, lip `4`. Label `15` px, weight 800, tracking `0.8`, uppercase** |
| Secondary button | same size, `2` px border, `4` px bottom border | `54`, radius `20`, lip `5` | **same size as primary, border `2`/`4`** |
| Gap between stacked buttons | `12` | `10` | **`12`** |
| Footer | `2` px divider, `20` above the button, `20` below | none | **`2` px divider, `20`/`20`** on question screens |
| Option row (single choice) | `62` tall, radius `12`, border `2`/`4`, gap `12`. Icon column ends at `x = 90`. Label `17/24`, weight 700 | cards `~56`, radius `24`, gap `10` | **`62`, radius `12`, border `2`/`4`, gap `12`. Label `17/24`, weight 800** |
| Option row with subtitle | `134` tall, title `17/24` bold + subtitle `17/24` regular, max 2 lines | n/a | token only, not yet on a screen |
| Choice chip / tap token | `57`–`76` tall, radius `12`, border `2`/`4`, padding `12 16`, label `19` regular | radius `16`, padding `11 16` | **radius `12`, border `2`/`4`, padding `12 16`, `17` px** |
| Picker card (2-up grid) | `161 × 217`, radius `16`, border `2`/`4`, padding `12 12 24`, gap `12` | cards radius `24`, border `2` | **cards: radius `16`, border `2`/`4`** |
| Progress bar | single pill, `16` tall, starts right of an `18` px close icon (`x = 50`–`54`), `y ≈ 18`–`25` below the safe area | ten `10` px boxes + text | **single `16` px pill + text counter** (see §6) |
| Screen title (question) | `25/31` weight 700, `16` px under the progress bar | `30/33` | **`25/31`** |
| Hero title (intro) | `32/40` weight 700 | `30/33` | **`32/40`** on `A1` only |
| Character + bubble header | Character `≈ 110` px at left, bubble at right. Bubble text `17` px, `2` px light-grey border, radius `≈ 16`. Content starts `≈ 210` px from the top | sky band `300`–`420` px tall, `180`–`240` px bee | **Question screens: `110` px bee and bubble, band `≈ 170` px.** Intro screens keep the large centred bee |
| Feature list row | icon `40`, title `16/22` bold, subtitle `14/20`, rows `74` apart with `1` px divider | n/a | token only, not yet on a screen |
| Feedback panel | full-width, tinted, headline `24/26` bold at `16` px inset, button `16` px from edges, panel `≈ 145` px (correct) to `≈ 280` px (with solution text) | n/a | **`B2` save confirmation** (`P5`) |

---

## 3. Motion (measured timings)

| Moment | Duolingo measured | ionie token |
|---|---|---|
| Button press | `transform: translateY(lip)` and lip shadow removed on `:active`; `transform 100 ms linear`, `filter 200 ms ease` | `PRESS_MS = 100`, `translateY(4)`, lip `0`; replaces the `0.97` scale press |
| Option select | tint fill grows from the inset to the full card in `150 ms cubic-bezier(0.32, 0, 0.67, 0)`, then border colour `180 ms cubic-bezier(0.5, 1, 0.89, 1)` after `150 ms`; label colour switches at once | `SELECT_FILL`, `SELECT_BORDER` |
| Correct pair | same `150 ms` fill + `180 ms` border in green, control locks at `330 ms` | `CONFIRM_LOCK_MS = 330` |
| Wrong pair | red fill `150 ms`, border `180 ms`, hold, fade back `300 ms linear` after `600 ms` (≈ `900 ms` total), no dialog | `ERROR_HOLD_MS = 600`, `ERROR_FADE_MS = 300`; used only for invalid input (`E1` wrong code) |
| Feedback panel | slides up from `translateY(100%)` in **`200 ms` with overshoot `cubic-bezier(0.35, 1.8, 0.35, 0.83)`** | `PANEL_IN` |
| Progress fill | width and clip-path `400 ms ease` | `PROGRESS_MS = 400`, in-flow only (see §6) |
| Step transition | outgoing `translateX(0 → -200px)` + fade out, incoming `translateX(200px → 0)` + fade in, `400 ms ease-in-out`; reversed for Back; `none` under reduced motion | `STEP_MS = 400`, `STEP_SHIFT = 200` |
| Sheet / drawer | `translateY(100% ↔ 0)` `400 ms ease-in-out`; backdrop opacity `300 ms ease` | `SHEET_MS = 400`, `BACKDROP_MS = 300` (programmatic open/close; finger-driven release keeps `SPRING_SHEET`) |
| Loading dots | three dots, `1.2 s` loop, opacity `1 → .25 → .5` and scale `1 → .8` | not used: ionie keeps the branded skeleton |
| Reduced motion | every keyframe above set to `animation: none` under `html[reduced-motion]` | `useReducedMotion()` → opacity cross-fade `140 ms` |

---

## 4. Interaction patterns

| Pattern | Duolingo | ionie |
|---|---|---|
| One question per screen | every onboarding step asks one thing, answers are a vertical list | **Adopted:** `A4` becomes three one-question screens (`P6` shows the first); `B3` keeps one question. `C4` (three rating rows) stays as is until its final items are set |
| Continue disabled until an answer | grey button (`#e5e5e5`, no lip) until a choice is made | **Adopted** on every question screen |
| Commit, then feedback, then Continue | `CHECK` → feedback panel slides up → same button becomes `CONTINUE` | **Adopted** for the full-screen check-in (`B2`): `Save` → barium panel "Saved!" → `Continue`. The Home quick sheet (`P2`) keeps the optimistic close + toast |
| Errors in place | wrong answer turns red and shows the correct solution in the panel; no modal | **Adopted** for invalid input only (`E1`). ionie has no wrong answers in check-ins |
| Character speaks the question | the question sits in the speech bubble, options below | **Adopted** on question screens |
| Close, not back, in a flow | `×` at top left during a lesson, arrow during onboarding | **Kept iOS:** circular Liquid Glass back button (`44 pt`) |
| Streaks, hearts, XP, "N in a row" | present | **Not adopted** (no gamification in the pilot, see [`motion-and-interactions.md`](motion-and-interactions.md)) |

---

## 5. Copy length

Measured on the 14 screens:

| Text | Duolingo | Rule for ionie |
|---|---|---|
| Bubble / question | 4–6 words, max 10. Examples: "Why are you learning Spanish?" and "I’ll remind you to practice so it becomes a habit!" | **≤ 7 words, one sentence, no second line.** `<small>` sub-lines removed |
| Screen title | 3–4 words ("Tap the matching pairs", "Select the correct meaning") | **≤ 5 words** |
| Option label | 2–6 words ("Prepare for travel", "I can discuss most topics in detail") | **≤ 6 words** |
| Option subtitle / feature line | 4–8 words ("Common words and practical phrases") | **≤ 8 words** |
| Button | 1 word (`CONTINUE`, `CHECK`), 2–3 only for entry (`GET STARTED`, `I ALREADY HAVE AN ACCOUNT`) | **1–2 words** (`Continue`, `Save`, `Verify`); entry screens up to 3 |
| Feedback headline | 1–2 words ("Correct!", "Great!", "Correct solution:") | **1–2 words** ("Saved!", "Wrong code") |
| Body text | rare; ≤ 2 lines when present | **≤ 12 words** on edge screens (`E1`–`E7`) |

Croatian research items (Karolinska, adherence, WHO-5, consent) are exempt: their approved text keeps its length ([`pilot-study.md`](pilot-study.md#instrument-text)).

---

## 6. Where ionie deliberately differs from 1:1

1. **Progress indicator.** Geometry follows Duolingo (one `16` px pill), but the visible text count ("2 of 10", "2 left") and the static, non-animated setup indicator from the 19 Nov accessibility decision stay ([`onboarding-research-flow.md`](onboarding-research-flow.md)). The `400 ms` fill applies only to in-flow progress such as WHO-5 question steps, never under Reduced Motion. `SetupProgress` in `apps/mobile` still draws ten boxes and must switch to the single pill when the onboarding slice mounts it.
2. **Button case.** Uppercase `15` px labels are adopted 1:1. Revert with one CSS rule (`text-transform`) if the brand review rejects it.
3. **System chrome.** Status bar, Liquid Glass back button and capsule tab bar stay iOS 26/27; Duolingo's web header is not copied.
4. **Colours and characters.** Duolingo greens, reds and blues are replaced by ionie section colours (barium for success, strontium for errors, xenon for selection). The bee replaces Duolingo's characters.
