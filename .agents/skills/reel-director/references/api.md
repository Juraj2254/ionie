# The kit's API

**Recipes first.** Most shots need no code: `"recipe": "<name>", "with": {…}` in reel.json (`reel recipes` lists every
recipe, its fields and the places). This page is for the shots no recipe can make: a function in scenes.py.

**Props.** `object` (the object recipe) and a character's `prop` take a built-in prop (umbrella, umbrella-closed, book,
letter, cup, key, bag), any icon name, or `"fn:<name>"`: a small function of yours in scenes.py, `def zipper(k, s):`,
drawing the thing centred at (0, 0), `s` px across. In your own scenes: `k.prop("umbrella", x, y, size)` and
`k.place("street-night")` (a recipe's place; returns the ground line), so custom shots match recipe shots.

**The hook** (`"hook"` in reel.json): `text`, `to` (seconds on screen, default 2.2), `highlight` (words in the accent),
`y` (top of the block, default 420), `size` (default 104), `color`, `font`, `plate` (default true: a soft plate behind
it so it reads on any frame 0). Timed `texts` take the same fields plus `from`. Keep texts off faces: the check
"texts vs faces" fails when a text sits on a character's head (move its `y`, or frame the shot wider).

**Counters** (the counter recipe): `fmt` (default "{:,.0f}"; years such as 1750 print without a comma), `unit` ("year"
gives "1 year", "30 years"), `prefix`, `suffix`.

Every shot is a function in `scenes.py`: `def name(k): ...`. It is called once per frame. Draw the whole frame each time; use `k.t` / `k.p` to animate.

Coordinates: the 1080 x 1920 frame, always (x right, y down), at any render size. Colours: palette names (`"accent"`, `"ink"`, `"sky"`…) or `"#hex"`.

## Time and randomness

| | |
|---|---|
| `k.t` | seconds since this shot began |
| `k.p` | 0..1 through the shot |
| `k.T` | seconds since the reel began (use for things that run across cuts: rain, clouds) |
| `k.dur` | this shot's length |
| `k.rng` | `random.Random` re-seeded every frame: same values every frame, so layouts made with it don't flicker |
| `k.ramp(t, t0, t1, kind="inout")` | 0 before t0, eased 0..1, 1 after t1. kinds: inout, in, out, back, elastic, linear |
| `k.lerp(a, b, u)`, `k.ease(u, kind)` | |
| `k.wiggle(amount, speed, key)` | smooth drift (breathing, bobbing, handheld) |
| `k.flicker(base, amount, speed, key)` | a light that flickers |
| `k.noise(x, seed)` | smooth value noise -1..1 |

Animate with time, never with state: a frame must be drawable on its own (frames render in parallel, out of order).

## Layers and the camera

```python
with k.layer(0.3):   # far: the camera move barely touches it (parallax)
    k.skyline(base=1200)
with k.layer(1.0):   # the action plane
    k.person("ray", 540, 1500, 560)
with k.layer(1.4):   # foreground: moves more than the action
    k.rain(0.6)
```

`depth` 0 = fixed to the frame (sky), 1 = the action, > 1 = foreground. The shot's `move` in reel.json drives the camera:
`still` (with a slow breath), `push`, `pull`, `pan-left`, `pan-right`, `dolly-left`, `dolly-right`, `tilt-up`, `tilt-down`, `rise`, `fall`, `drift`, `orbit-left`, `orbit-right`, `handheld`, `shake`, `crash-zoom`. As an object: `{"type": "push", "amount": 1.5, "ease": "out"}`.

Papercraft looks give every layer a cut-paper drop shadow automatically (`k.layer(1, shadow=0)` turns it off).
Scenery helpers draw 260 px past every edge, so camera moves never show a border; your own shapes should too.

`with k.at(x, y, rot=0, s=1):` moves the origin. `with k.fade(alpha):` draws a group at an opacity. `with k.clip_rect(x, y, w, h):` clips.

## Shapes

```python
k.fill(color)
k.rect(x, y, w, h, color, r=0, alpha=1, stroke=None)
k.circle(x, y, r, color, alpha=1, stroke=None)
k.ellipse(x, y, rx, ry, color, alpha=1, stroke=None, rot=0)
k.line(x1, y1, x2, y2, color, width=4, alpha=1)
k.poly([(x, y), ...], color, alpha=1, stroke=None, closed=True, smooth=False)   # smooth = Catmull-Rom curve through the points
k.svg("M0 0 L24 0 ...", color, x, y, s=1)      # any SVG path string
k.gradient(x, y, w, h, [c1, c2, ...], vertical=True)
k.glow(x, y, r, color, strength=1)             # additive soft light
k.cone(x, y, angle, spread, length, color, strength=0.5)   # a beam (angle 90 = down)
k.text(s, x, y, size=80, color="text", font="title", align="center", stroke=None, max_w=None)  # baseline at y
k.wrap(s, max_w, size, font) -> lines
k.subject(x, y, w, h, label)                   # register something the viewer must see (characters do it themselves)
k.g                                            # the raw skia canvas, for anything else
```

Fonts by role: `"title"`, `"hook"`, `"caption"`, `"label"` (set by the look), or a file in `fonts/`: Anton, ArchivoBlack, BebasNeue, Inter, PatrickHand, PoiretOne.

## Characters

```python
info = k.person(who, x, y, h, pose="stand", facing=1, view="side", phase=None,
                speaking=False, emotion="neutral", gaze=None, silhouette=False, rim=None, alpha=1)
info = k.walk(who, x0, x1, y, h, t0=0, t1=None, run=False, end_pose="stand", **person_args)
```

- `who`: a cast id from reel.json, or a spec dict. `x` is the centre of the feet, `y` the ground line, `h` the height (feet to top of head). Feet are planted: the body is lifted so the lowest foot touches `y`.
- `pose`: stand, idle, walk, run, point, reach, wave, cheer, think, hold, slump, look-up, sit (y = the seat), kneel, crouch, jump, fall. Or `angles={...}` to set joints yourself (hF/kF/hB/kB hips and knees, sF/eF/sB/eB shoulders and elbows, lean, head; degrees, 0 = hanging down, + = forward).
- `walk` moves them from x0 to x1 between shot times t0 and t1 at the pace their stride sets (no sliding feet), then stands.
- `view`: `"side"` (profile, the most expressive) or `"front"` (facing camera: greetings, talking to camera).
- `speaking=True`: the mouth opens on the voiceover's words (synced to words.json).
- `emotion`: neutral, happy, sad, surprised, angry, worried, determined, calm.
- `gaze=(x, y)`: the eyes look there. Blinks happen by themselves.
- `silhouette=True` draws them in the palette's ink; with a rim (noir looks have one) they read against any background.
- Returns `{"head": (x, y, r), "hand_front": (x, y), "hand_back": (x, y), "box": (x, y, w, h)}`: put a prop in a hand with `info["hand_front"]`.

Cast spec (reel.json `cast`): `build` (slim, average, broad, round, kid, elder), `skin`, `hair` ({style: short, long, bun, curly, ponytail, afro, bob, bald; color}), `top`, `bottom`, `shoes`, `coat` ({color, long}), `dress`, `hat` (fedora, cap, beanie, beret, tophat; `hat_color`), `accessory` (scarf, tie, bag), `sleeves` (long, short), `eyes`.

Size rule: a story-critical character is at least 12% of the frame height (h ≥ 230). Wide establishing shots are allowed smaller: mark the shot `"wide": true`.

## Scenery and props

```python
k.sky(stops=None, stars=0, moon=(x, y, r), sun=(x, y, r))
k.clouds(n=5, y=420, color="#FFFFFF", alpha=0.85, speed=12, size=1, key=0)
k.ridges(y=1100, layers=3, colors=None, rough=1, key=0, peaks=6, height=260)   # draws its own parallax layers
k.hills(y=1300, color="ground", key=0, amp=60)
k.ground(y=1500, color="ground", edge=None)
k.water(y=1300, color=None, glints=True)
k.building(x, base, w, h, color=None, windows=(cols, rows), lit=None, top="flat"|"deco"|"peak") -> window rects
        # lit: a set {(col, row)}, a chance 0..1, or a function (col, row) -> brightness 0..1 (light ONE window later)
k.skyline(base=1250, n=9, colors=None, lit=0.12, key=0, hmin=380, hmax=980, deco=True)
k.lamp(x, base, h=520, on=1.0, color=None, cone=True, style="deco"|"round")
k.tree(x, base, h=420, kind="round"|"pine"|"palm", color=None)
k.house(x, base, w=360, h=300, color=None, roof=None, lit=False)
k.car(x, base, s=1, color=None, facing=1, lights=False)
k.boat(x, y, s=1, kind="paper"|"sail", color=None)        # waterline at y, bobs by itself
k.bird(x, y, s=1, color=None, flap=True, facing=1, perched=False)
k.planet(x, y, r, kind="earth"|"mars"|"moon"|"sun"|"#hex", spin=0, ring=False)
k.window_frame(x, y, w, h, frame="ink", lit=0)
k.phone(x, y, w=300, screen=fn)                        # fn(k, sx, sy, sw, sh) draws the screen
k.rain(amount=1, angle=12, ground_y=None)   k.snow(amount=1)   k.motes(n=60)   k.fog(y, h)   k.rays(x, y)
```

When the kit has no helper (a lighthouse, a cat, a cup, a rocket launch), write a small function in scenes.py with `k.poly`, `k.circle`, `k.rect`: flat shapes in the palette, big and simple.

## Explainer pieces

```python
k.title(text, x=540, y=600, size=120, color="text", font="title", t0=0, anim="rise"|"pop"|"type"|"fade"|"none",
        max_w=900, highlight=["words"], hl_color="accent")      # returns the bottom y
k.counter(x, y, start, end, t0=0, t1=1.2, size=200, fmt="{:,.0f}", prefix="", suffix="")
k.label(text, x, y, to=(px, py), t0=0, size=48, bg=None)
k.arrow(x1, y1, x2, y2, t0=0, t1=0.5, color="accent", curve=0)
k.bars([(label, value, colour), ...], x, y, w, h, t0=0, horizontal=True)
k.icon(name, x, y, size=120, color="accent", t0=None)   # heart star check cross bolt flame eye lock clock sun moon drop pin
                                                         # play arrow bulb coin person globe rocket warning question chart
k.clock(x, y, r, h0, h1, t0, t1)    k.ring(x, y, r, frac, t0, t1)    k.card(x, y, w, h, t0=0)    k.strike(x1, y, x2, t0)
```

## reel.json

(The `//` comments explain the fields; a real reel.json has none.)

```json
{
  "title": "The Last Light",
  "look": "noir",                       // or {"base": "noir", "palette": {"accent": "#E05A47"}, "post": {"grain": 0.04}}
  "fps": 30, "seed": 7,
  "cast": {"ray": {"build": "slim", "coat": {"color": "#3B3A44", "long": true}, "hat": "fedora"}},
  "hook": {"text": "He had one light left.", "to": 2.0, "highlight": ["light"]},   // on screen from frame 0
  "beats": {"twist": 17.5},             // the music drops out just before and lifts on it
  "shots": [
    {"id": "skyline", "dur": 2.4, "move": "push", "wide": true},
    {"id": "walk", "dur": 3.0, "move": "dolly-left", "transition": "cut", "sfx": [{"t": 0.4, "name": "footstep"}]}
  ],
  "texts": [{"text": "Every night at nine", "from": 3.0, "to": 5.0, "y": 520}],   // on-screen story text for silent reels
  "music": {"mood": "noir", "gain": -3},  // a REAL human-made track for the mood (CC0 library); {"bed": "<slug>"} for one;
                                          // {"file": "assets/track.wav"} their own; {"synth": true} the kit's synth; "none" for silence
  "sound": {"beds": [{"name": "rain", "from": 0, "to": 24, "gain": -16}],
            "sfx": [{"t": 17.5, "name": "switch", "gain": -4}]},
  "post": {"caption": "...", "hashtags": ["#animation", "#shortfilm", "#noir"], "alt": "...", "yt_title": "...", "pinned": "..."}
}
```

Talking reels replace timed shots with a script: each line is spoken, captioned and cut on its words.

```json
"script": [
  {"say": "A day on Mars lasts 24 hours and 39 minutes.", "shots": ["mars-wide", "clock"]},
  {"say": "So every Martian day, you'd gain a little time.", "shots": ["sleeper"]}
],
"shots": [{"id": "mars-wide", "move": "push"}, {"id": "clock", "move": "crash-zoom", "transition": "whip"}],
"voice": {"engine": "elevenlabs"|"kokoro"|"file", "id": "narrator", "speed": 1.0, "pause": 0.3},
"captions": {"emphasis": ["Mars", "39"], "size": 80, "y": 1255, "style": "box"},
"outro": 1.2
```

A line with two shots cuts halfway through its words. Voices (`id`): narrator, warm-man, deep-man, american-man, young-man, warm-woman, american-woman, british-woman, bright-woman, calm-woman, kid (Kokoro), or any ElevenLabs voice id. `"file": "assets/me.m4a"` with engine `file` uses their own recording.

Transitions (how a shot enters): `cut` (default), `match`, `whip` (with its own whoosh), `fade`, `dip` (through black), `flash` (with an impact). Use hard cuts for rhythm; save the others for a jump in time or place.

## Looks, moods, sounds

`reel looks`, `reel moods`, `reel sounds` list them. Looks: noir, papercraft, explainer, gouache, chalk, pop, lowpoly (lowpoly is pixelated 2D shading, not real 3D: build depth with layers).
Moods: noir, warm, bright, wonder, tension, hopeful, lofi. Each mood plays a real, human-made CC0 track from the kit's music library by default (`reel moods` lists them with what they sound like), fetched once and cached; the reel's seed picks among a mood's tracks so a series doesn't repeat. The music dips just before `beats.twist` and lifts on it, and fades naturally at the end. The synthesized score (`"synth": true`) is the offline fallback: it sounds generic, so prefer the library or the person's own track.
Effects: whoosh whip pop click tick chime ding sparkle bell thunder impact boom riser swell sting heartbeat paper switch buzz type shutter splash flap glitch drip footstep. Beds: rain wind waves city night room birds crickets fire crackle footsteps.

Automatic sound: a sting on frame 0, a whip whoosh on whip cuts, an impact on flash cuts, the music drop and lift on `beats.twist`, a 0.7 s fade of picture and sound at the end. `"sound": {"auto": false}` turns the automatic effects off.
