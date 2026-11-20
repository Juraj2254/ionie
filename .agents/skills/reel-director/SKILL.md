---
name: reel-director
description: Makes animated vertical reels (20-70 s, 9:16) for Instagram Reels, TikTok and YouTube Shorts entirely in code, with a tested kit instead of a renderer written from scratch. Writes the brief (hook, story with a turn, shot list, sound), draws every shot with the kit (jointed characters that walk and talk on the words, scenery, light, camera moves, seven looks such as noir, papercraft, flat explainer, gouache, chalk, pop), voices it (ElevenLabs or a free local voice), scores music to the reel's arc, mixes and masters it, and checks the real file (spec, -16 LUFS and true peak, black or frozen frames, cuts, safe zones under the apps' buttons, subject size, the voice heard back, caption sync). A fresh critic scores it out of 20 before anyone sees it; the 1080p master comes from the same seeded code after the OK, with the cover, captions and posting text. Use for "make a reel", "animated reel", "animated short", "TikTok animation", "explainer video", "a reel about", "make a video in code", "Reel Bot", "Reel Director", a brief.md to render, or any follow-up change to a reel it made.
---

# Reel Director

A topic or a brief in, a finished animated reel out. You are the director and the animator: you decide the story and the shots, then draw them with this kit. The kit does the hard, repeatable parts (characters, camera, light, captions, sound, checks), so your time goes into the story and the pictures.

```
topic ─► brief.md ─► reel.json + scenes.py ─► reel frames (look) ─► reel render (preview + checks)
                                                     ▲                         │
                                                     └── fix ◄── critic /20 ◄──┘
                         OK from the person ─► reel render --final ─► reel pack (master, cover, post.md)
```

`<skill>` is this folder; the command is `<skill>/bin/reel` (write the full path each time, or `REEL=<skill>/bin/reel`). One folder per reel: `~/reels/<slug>/` unless told otherwise. First time on a computer: `sh <skill>/install.sh`, then `$REEL doctor`.

Read before working: [references/craft.md](references/craft.md) (the bar: hooks, story, shots, words, sound), [references/api.md](references/api.md) (every drawing call and reel.json field), and the closest example in [examples/](examples/) for the level of craft expected (never copy its content). [references/brief.md](references/brief.md) is the brief template; [references/critic.md](references/critic.md) the rubric.

Talk like a sharp colleague: short, plain words. While you work, one short progress line per step ("Writing the brief…", "Drawing 9 shots…", "Checking the render…").

## 1. The brief

If there's a `brief.md`, it is the assignment: follow it. Otherwise write one (template in brief.md) from what you were given. Decide everything you can yourself (look, length, shots, sound). Ask only what you can't know, in one message, at most three questions: what the account is about, talking or silent, and any style or character they want. A topic alone is enough to start; pick the format from craft.md.

The brief must have: a one-line story with a turn, a 3-7 word hook and frame 0, a shot list where every shot changes something, the turn at 55-85%, a last image and a loop or ask, the sound plan, and the posting text.

## 2. Plan and draw

```bash
$REEL new ~/reels/<slug> --look noir [--talking]
$REEL recipes          # the ready-made shots and places
```

Write `reel.json` (timing, cast, hook, beats, sound, post). **Build the shots from recipes first**: each shot names a
recipe and fills it in, no code (`"recipe": "character", "with": {"set": "sea-night", "who": "keeper", "frame": "medium",
"pose": [["stand", 0], ["point", 1.2]], "emotion": "worried"}`). Recipes: set (establishing, with a hero object),
character, walk, two, title, counter, icon, list, compare, object, clock, route; places: city, street, sea, sunset,
field, mountains, forest, town, room, space, plain. They are tested: big enough subjects, safe zones, motion, depth.

Write a function in `scenes.py` only for a picture no recipe can make (a lighthouse keeper's logbook, a cat, a rocket
launch), and keep the rest as recipes (`reel new --code` starts a scenes.py). In code, draw like a painter:

- Big simple shapes, strong value contrast, one subject per shot, a key light and a rim.
- Every shot a different composition: scale, angle, side, place, warm/cool.
- Every shot has an event (something moves, lights, arrives, counts) driven by `k.t` / `k.p`.
- Characters with `k.person` / `k.walk`, at least 230 px tall in story shots; `"wide": true` on establishing shots.
- Faces and key objects between y=300 and y=1150; nothing important in the bottom 420 px or the right 150 px.
- Layers for depth (`k.layer(0.3)` far, `1` action, `1.3` foreground) so camera moves give parallax.
- Draw past the frame edges; never leave a gap a camera move could reveal.

Acting: a held character comes alive by itself (breath, weight shift, the head looking round, hands on the stressed
words when `speaking`). Change poses inside a shot with a list: `"pose": [["stand", 0], ["point", 1.2], ["cheer", 2.4]]`
(each change has anticipation and a settle). A character that only holds one pose for a whole shot reads as a paper doll.

Talking reels: `$REEL voice <dir>` records the script and times every word (check the words-per-second line: 2.2-2.8). Silent reels: `"texts"` carry the story for viewers without sound.

`$REEL lint <dir>`: fix every ERROR; act on notes unless you have a reason.

## 3. Look before you render

```bash
$REEL frames <dir>     # frame 0 + one still per shot -> out/frames.jpg (seconds)
$REEL still <dir> 7.5  # one full-size frame when something looks off
```

Open `out/frames.jpg` and check, every time: frame 0 striking with the hook; every shot reads at phone size; no two shots alike; nothing important in the red zones; no red (broken) frames; the turn shot is the strongest picture. Fix, then look again. Two passes at least.

## 4. Render and check

```bash
$REEL render <dir>     # 540x960 preview + sound + every check -> out/preview.mp4, out/report.md, out/sheet.jpg
```

Open `out/sheet.jpg` (one frame every 0.5 s from the real file) and `out/report.md`. Fix every FAIL. Fix WARNs unless the brief explains them. Re-render.

## 5. The critic

A fresh pair of eyes scores it whenever one exists. In Claude Code, spawn a subagent with this prompt: "You are the critic. Read <skill>/references/critic.md and score the reel in <dir> exactly as it says; write out/critic.json." (When a Director bot runs you with Claude, it runs the critic itself: skip this step and write `out/notes.md`, step 7.) When no second model is available (a Director bot working alone), score it yourself with critic.md's "own check" rules and say so ("my own check") wherever the score is shown. Below 16/20 or any 0: apply the fixes, re-render, score again. Two rounds at most; then hand over with the honest weak spots.

## 6. Show it

Give the person `out/preview.mp4` (open it on a Mac: `open`), and in four lines at most: the story in one line, the length and shots, the critic's score, and the honest weak spots (what the critic and the checks found, what the medium can't do). Then: "Say OK for the 1080p master, or tell me what to change: one sentence is enough." Never claim you listened to the audio: say the sound is checked by measurement and the transcription.

## 7. When a Director bot runs you (no person in the chat)

The prompt says so ("MODE: maker"). Then: don't ask questions (decide, and list your assumptions), do steps 2-4, write `out/notes.md` (the story in one line, the shots, the check verdict, what you changed after looking, honest weak spots), and stop at the preview. Render the final only when the prompt says `--final`.

## 8. The final and the hand-over

After the OK: `$REEL render <dir> --final` (the same seed at 1080x1920: identical, only sharp; the checks run again on it), then `$REEL pack <dir>`. Hand over `out/deliver/`: the master MP4, a chat-size copy, `cover.jpg`, `captions.srt` (talking reels), and `post.md` with the caption, hashtags, YouTube title and alt text per platform. Nothing is posted by you; the person posts it, or their scheduler does.

## One-sentence changes

Smallest change, `frames`, render, show:

| they say | do |
|---|---|
| "slower" / "faster" | shot durations; talking: `voice.speed` 0.9 / 1.1 and `voice.pause` |
| "a woman's voice", "deeper", "British" | `voice.id` (api.md lists them) |
| "darker", "warmer", "more colourful" | the look's palette or `post` (saturation, tint) |
| "more cinematic" | more camera moves, rim light, grain, a longer held last image |
| "bigger captions" / "no box" | `captions.size` / `captions.style` |
| "different music" / "no music" | `music.mood` / `"none"` / `"file"` |
| "change shot 4" | edit that scene function |
| "make it a series" | write the bible (cast, palette, captions, music, opener, sign-off) into `bible.md` and reuse it in every brief |

## When something goes wrong

| symptom | fix |
|---|---|
| a red frame on the sheet | that scene raised an error: the render prints it; fix the function |
| `voice` fails on ElevenLabs | the key is missing or out of credits: set `"engine": "kokoro"` (free) and say so |
| the voice reads a word wrong | spell it how it sounds in `say`, and put the real spelling in `captions` |
| "voice heard" WARN | music too loud under the voice: `"music": {"gain": -18}` or a calmer mood |
| loudness FAIL | re-render (the master retries with more headroom); if it persists, lower `sound` gains |
| cuts WARN | shots look alike: change scale, angle or colour between them |
| subject size WARN | make the character bigger or mark an establishing shot `"wide": true` |
| slow render | `$REEL frames` for looking; render only when frames look right |
