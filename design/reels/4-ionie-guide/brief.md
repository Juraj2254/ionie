# Brief: ionie, your guide

## 1. The reel in one line
ionie the bee walks a new user through the app (buzz, two taps, one task, a honeycomb week) until the turn: the user's own time slot lights up.

## 2. For whom and why
Account: ionie (ionie.io). Audience: students and junior digital marketers, 20–28. Goal: understand the app in 35 s; usable as an in-app or landing-page intro and as a reel. Series: ionie #4 (bible: `../bible.md`, bee mascot since 20 Nov 2026).

## 3. Format and length
Explainer with voice, ~35 s, 9:16.

## 4. Look
ionie explainer palette (`ionie_common.LOOK`): carbon night, sodium accent, honeycomb background. The phones are the committed mockups in `design/ux/mockups/` (iPhone 18 Pro bezel). Screens enter through their skeletons (K1, K2), never a spinner.

## 5. Cast
ionie: the Duolingo-style bee, `bee()` in `../ionie_common.py`, the same drawing as `design/ux/src/bee.mjs`. Talks on the voiceover's words; body colour follows the glow scale.

## 6. Hook
Text: "Meet ionie. It learns when you glow." Frame 0: the bee flies in fast from the right, wings blurred, glow rising.

## 7. Script
1. Hi! I'm ionie, and I learn when you **glow**.
2. You plan your day by the clock. Your energy has other plans.
3. So twice a day, I buzz you. It takes **fifteen** seconds.
4. Tap how charged your mind and body feel.
5. Then tell me the one task that matters most today.
6. Every check-in fills one cell of your week.
7. And then, your **slot** lights up.
8. **Nine** to **twelve**. Your brightest hours. Do the big thing there.
9. No streaks and no **guilt**. Only your own energy.
10. So, how charged are you **right now**?

## 7b. Sources
No facts or claims: product behaviour only (pilot protocol in `docs/product/pilot-study.md`; check-in windows 10:00 and 16:00; no gamification). No health or efficacy claims. During the pilot, days 1–3 show no slot; the reel does not show days.

## 8. Shot list
| # | line | shot | what changes | camera | sound |
|---|---|---|---|---|---|
| 1 | 1 | hello: bee close, centre | flies in, starts talking | push | sting |
| 2 | 2 | clocks: clock left, bee right | hands spin, bee droops sleepy | dolly-left, whip in | |
| 3 | 3 | buzz: lock screen B1 | bee bumps the phone, it shakes | push | buzz |
| 4 | 4 | checkin: K1 skeleton → B2 | two taps, bee peeks from the right | drift | pop, pop |
| 5 | 5 | task: B4, phone right | the task types itself, tap, bee peeks from the left | pan-right, whip in | type, click |
| 6 | 6 | comb: honeycomb week | cells fill one by one, bee hops | pull | ticks |
| 7 | 7 | slot (turn): K2 skeleton → B5 | flash, green glow, bee lights up | crash-zoom, flash in | sparkle |
| 8 | 8 | slotclose: slot card big | bee points at 09–12 | push | chime |
| 9 | 9 | calm: bee on one hexagon | "streaks" and "guilt" struck out | still, fade in | |
| 10 | 10 | ask: bee + 1–7 dots | dots light one by one | push | pop |

## 9. The turn and the last image
Turn at 21.0 s (60%): the slot lights up. Last image: the bee asking above the seven glow dots, the question that opens every check-in (loops to shot 4).

## 10. Sound
Music: hopeful (library), dips before the turn, lifts on it. Voice: Kokoro `bright-woman`, speed 0.84 (ElevenLabs key not set).

## 11. Posting
In `reel.json` → `post`.

## 12. Quality bar
`reel render` checks PASS, critic ≥ 16/20.
