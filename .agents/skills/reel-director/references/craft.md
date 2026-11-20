# Craft: what makes an animated reel get watched

Rendering tricks don't save a weak reel. The story and the shot design decide. This page is the bar.

## The first 1.5 seconds

Most viewers decide in the first second, and most start with the sound off. Frame 0 has three jobs: be striking, say what this is, and open a question.

- **Frame 0 is a finished picture**, not a fade from black: strong contrast, one clear subject, the hook text already on it.
- **The hook text** (3-7 words, `"hook"` in reel.json) states the stakes or the question. It's on screen from frame 0 to ~2 s and stays readable without sound.
- **Motion in the first 0.5 s**: a camera push, a figure stepping in, a light flickering, rain. A still first second reads as an ad.
- **A sound on frame 0** (the kit puts a sting there): the first thing heard is designed, not silence.

Hook patterns that work (write the line and frame 0 together):

| pattern | text | frame 0 |
|---|---|---|
| stakes | "He had one light left." | a dark city, one lamp |
| impossible fact | "A day on Mars is longer." | Mars filling the frame, a clock |
| question | "Why do cats knock things over?" | a paw on a cup at the edge of a table |
| countdown | "3 signs your plant is dying" | a drooping plant, the number 3 |
| before → after | "This paper boat crossed an ocean." | a tiny boat on a huge sea |
| contradiction | "The slowest animal never loses." | a sloth winning a race |
| you | "You've been boiling pasta wrong." | a pot boiling over |
| secret | "Nobody tells you this about the moon." | the moon, half lit |
| mid-action | "And then the window lit up." | a dark tower, one window glowing |
| number | "37 minutes. Every single day." | a giant 37 counting up |

Avoid "Did you know…", "In this video…", a logo, a title card, a slow fade-in, a static wide shot with nothing moving.

## Story: setup, turn, last image

A story with a turn beats a montage of pretty scenes. Every reel, even an explainer, has these:

1. **Setup (0 to ~30%)**: who or what, and what they want or what's wrong. One character, one place, one desire.
2. **Escalation (30 to 55-85%)**: it gets harder or stranger. Each shot adds information; none repeats.
3. **The turn (at 55-85%, `beats.twist`)**: the reversal, the reveal, the punchline, the surprising number. The music drops out just before it and lifts on it.
4. **The last image (the final 2-3 s)**: one picture that holds the meaning. Hold it about 1.5 s; the kit fades out over the last 0.7 s.
5. **Loop or ask**: the last image or line leads back into the first, so the replay feels intentional ("…and that's why he leaves the light on." → the opening lamp). For a series, end with the next question.

Formats and their spine:

| format | length | spine |
|---|---|---|
| tiny story (silent) | 20-35 s | want → obstacle → turn → last image |
| explainer with a voice | 30-60 s | hook fact → why it's surprising → how it works (3 beats max) → what it means for you → loop line |
| myth vs fact | 25-45 s | the myth (shown as true) → strike it → the truth with one number → why it matters |
| countdown / list | 30-50 s | the promise → 3 items, best last → payoff |
| quote or verse | 20-40 s | the line in pieces, each with a picture that makes it concrete → the full line on the last image |
| series episode | 30-60 s | the bible's recurring opener (≤1.5 s) → episode story → the series' sign-off beat |

## Shots

- **A new picture every 1.5 to 3 seconds.** `reel lint` warns over 3.6 s average.
- **Every shot is a distinct composition.** Vary scale (wide ↔ close-up ↔ insert), angle (eye level, low looking up, overhead), side (subject left ↔ right), light (warm ↔ cool), and place. Never reuse a background twice in a row.
- **Say what changes, not only what exists.** "The window lights up" is a shot; "a building at night" is wallpaper. Every shot has an event: someone moves, a light changes, a number counts, a thing arrives.
- **One subject, big.** Characters in story shots are at least 12% of the frame height; close-ups fill a third of the frame or more. Small figures are fine only in a wide establishing shot (`"wide": true`) and never twice in a row.
- **Faces and key objects stay between y=300 and y=1150.** The captions sit around y=1255 and the apps cover the bottom 420 px and the right 150 px.
- **Camera with intent**: a push builds tension or focus, a pull reveals, a dolly follows, handheld for nerves, crash-zoom for a punchline, still for a held image. Not every shot moves; most do.
- **Light**: one key light per shot (a lamp, a window, the moon) and a rim on characters against dark backgrounds. Silhouettes against a bright sky read best at phone size.
- **Cut on action**: cut when something starts to move, or on the beat of a word.
- **Match cuts** (a round lamp → the round moon) make montage feel designed.

## Words (talking reels)

- **2.3 to 2.8 words a second.** 30 s ≈ 70 words, 45 s ≈ 105, 60 s ≈ 140.
- The first line is the hook spoken: under 12 words, said in under 2 s.
- **One idea a line**, 6 to 14 words, concrete nouns, present tense, "you".
- Numbers as digits in captions ("39 minutes"), and say each number once, clearly.
- Write for the ear: short sentences, no parentheses, no lists of more than three.
- The picture shows what the words say, at the moment they say it ("Mars" → Mars; "every night" → a clock passing midnight).
- Emphasis words (the number, the twist word) go in `captions.emphasis`.

## Sound-off readability

Mute the reel and watch the contact sheet: is the story clear? If not, add on-screen text (`"texts"`) for silent reels, make the action bigger, or simplify. The hook text, the captions and the pictures must carry it alone.

## Sound

- The voice is king: the music ducks under it (about 11 dB) automatically. Don't fight it with busy effects while someone speaks.
- **An effect on every event the eye sees**: a light switches on (`switch`), a door, footsteps on a walk, a whoosh on a fast move, a pop when a label appears, a `tick` on a counter, `thunder` on a flash.
- **Beds make places**: rain, city, waves, birds, room tone under every scene (quiet: -14 to -20 dB).
- Silent reels let the music lead (`"music": {"gain": -3}`) and tell the story through effects.
- Leave a breath of near-silence before the turn (the kit's music drop-out) and hit the turn with a sound.

## Series: the bible

When reels are a series, every brief pastes the bible: the same cast specs (identical hex colours), the same look and palette, the same caption style, the same music mood, the same 1-second opener and sign-off. Viewers should recognise an episode from one frame.

## What the medium can't do (say it, design around it)

- Characters are simple puppets: no fingers, no subtle acting. Tell stories with poses, staging, light and timing, not facial nuance.
- No crowds of detailed people; use silhouettes, windows, lights, or one character standing for many.
- Synthesized music is clean but not a composer's; for a signature sound use the person's licensed track (`"music": {"file": ...}`) or ElevenLabs music.
- Nobody here can listen. Sound is checked by measurement (loudness, true peak, the ears' transcription, effect levels), so say so and never claim you heard it.
