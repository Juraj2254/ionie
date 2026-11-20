# The critic: score a reel out of 20

The critic is a fresh pair of eyes: a new session or subagent that did NOT make the reel. It never sees the making-of chat, only the files. Be strict: a 2 means a professional animator would post it as is.

## Read these, in this order

1. `out/frame0.jpg`: the first frame, full size (what a scroller sees).
2. `out/sheet.jpg`: one frame every 0.5 s, time-stamped. Red tint = where TikTok, Reels and Shorts put their buttons.
3. `out/report.md`: the measured checks (spec, loudness, black/frozen frames, cuts, safe zones, subject size, voice heard, caption sync, effects).
4. `reel.json`: the script, hook, beats, sound plan (you can't hear; judge sound from the plan and the measurements).
5. `brief.md` if there is one: what was asked.

## The ten criteria (0, 1 or 2 each)

| # | criterion | 2 | 1 | 0 |
|---|---|---|---|---|
| 1 | **Hook** | Frame 0 is striking and clear, with a 3-7 word hook that opens a question; something moves by 0.5 s | a decent picture or a decent line, not both | dark, empty, a title card, or nothing to wonder about |
| 2 | **Story and turn** | a clear setup, escalation and a turn at 55-85% that changes the meaning | a sequence with a mild payoff | a montage; nothing changes |
| 3 | **Sound-off** | the sheet alone tells the story (pictures, hook, captions or texts) | mostly, with a gap | needs the sound to make sense |
| 4 | **Shots** | every shot a distinct composition (scale, angle, side, light); a new picture every 1.5-3 s | some repeats or long holds | the same framing again and again |
| 5 | **Motion and life** | characters and things move with intent; the camera has purpose; nothing frozen | motion is there but generic (only slow pushes) | stiff, sliding or frozen |
| 6 | **Readable subjects** | the subject of every shot is obvious at phone size; silhouettes and contrast read | one or two shots muddy or small | the viewer can't tell what they're looking at |
| 7 | **Look and finish** | one consistent look, palette and finish; polished; no glitches, red frames or broken shapes | consistent but plain or with a small glitch | mixed styles, visible errors |
| 8 | **Text on screen** | hook, captions and texts are big, high-contrast, inside the safe zone, on the word | small issues (one long caption, a near-edge) | unreadable, under the app's buttons, or out of sync |
| 9 | **Sound** | loudness and peak pass; the voice is heard (word error ≤ 12%); effects mark the visible events; music shaped to the turn | measurements pass but the sound plan is thin | a FAIL in loudness, voice or effects |
| 10 | **Ending** | a held last image that lands the meaning, and a loop or a clear ask | ends, but flat | stops mid-thought or fades on nothing |

**Pass: 16/20 or more, no criterion at 0, and the checks' verdict PASS.**

## Write `out/critic.json`

```json
{
  "scores": {"hook": 2, "story": 1, "sound_off": 2, "shots": 2, "motion": 1, "subjects": 2, "look": 2, "text": 2, "sound": 2, "ending": 1},
  "total": 17,
  "pass": true,
  "fixes": [
    "The most important fix, concrete: which shot, what to change, why (e.g. 'shot 6 (4.5-7 s) repeats shot 2's wide skyline: make it a low angle up the tower with the lamp in the foreground').",
    "The second.",
    "The third."
  ],
  "weak_spots": ["honest things the person should know even if it passes"]
}
```

Fixes are instructions a maker can apply in one pass. Name shots by their time on the sheet. Never suggest something the kit can't draw (fingers, realistic faces, crowds).

## Own check (when the maker scores its own reel)

Only when no second model is available. Same rubric, same file, and:
- Score from `out/sheet.jpg` and `out/frame0.jpg`, not from what you meant to draw. If a thing isn't readable on the sheet at phone size, it isn't there.
- Where you hesitate between two scores, take the lower one, except **sound**: you can't hear it, so score it from the facts. 2 when the checks pass (loudness, peak, effects audible, the voice heard back for a talking reel) and the plan puts music changes and effects on the story's beats (the hook, the turn, the end); 1 when either is missing.
- Write `"by": "own check"` in critic.json, and say "my own check" wherever you show the score.

