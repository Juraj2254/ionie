"""Shot recipes: tested, ready-made shots you fill in from reel.json, no Python needed.

    {"id": "keeper", "dur": 2.6, "move": "push",
     "recipe": "character", "with": {"set": "sea-night", "who": "keeper", "frame": "medium", "emotion": "sad"}}

A reel can be made of recipes alone, or mix them with functions in scenes.py (a shot with "recipe" uses
the recipe; a shot without one uses the scenes.py function of the same name). Every recipe draws past the
frame edges (camera moves never show a border), keeps its subject big enough to read on a phone, keeps
faces and key objects between y=300 and y=1150, and animates (nothing just sits there).

`reel recipes` lists them with their fields. The fields of every recipe are optional except where marked.
"""
import math

from . import explain, rig, sets
from .canvas import clamp, mix, ramp, W, H


def ramp_back(t):
    return max(0.01, ramp(t, 0.0, 0.35, "back"))

PAD = sets.PAD

# ---------------------------------------------------------------- sets (the places)

SETS = {
    "city-night": "a skyline at night, lit windows, a moon, street lamps",
    "city-day": "a skyline by day, clouds",
    "street-night": "a lamp-lit street at night, close buildings (rain: true for rain)",
    "old-town": "an old street (1700s-1800s): brick terraces with chimneys, gas lamps, cobbles; night with time: night",
    "sea-night": "the sea at night under stars and a moon",
    "sea-day": "the sea by day, clouds, a low horizon",
    "sunset": "hills against a low sun",
    "field": "green hills, clouds, a big sky",
    "mountains": "layered mountain ridges",
    "forest": "hills with trees in front and behind",
    "town": "a little town of houses on a hill",
    "room": "inside: a wall, a floor, a window, a lamp",
    "space": "deep space, stars and a planet",
    "plain": "the look's background with soft light and floating motes (for text, icons, numbers)",
}

GROUND = 1500  # the default ground line for full-figure framing


def _lum(k, c):
    from .canvas import hex_rgba
    v = k.pal.get(c, c) if isinstance(c, str) else c
    v = v[0] if isinstance(v, list) else v
    r, g, b, _ = hex_rgba(v)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def _night_sky(k):
    """The look's sky, taken to night: the same hues, deep and dark."""
    return [mix(c, "#070A18", 0.72) for c in k.pal.get("sky", [k.pal["bg"]] * 2)]


def zlib_h(a, b):
    import zlib
    return zlib.crc32(f"{a}:{b}".encode())


def set_(k, name="plain", ground=GROUND, rain=False, time=None, moon=True, key=None, planet=True):
    """Draw a place. Returns the ground line y (where feet go). `key` varies the layout (another street, other
    hills); by default every shot gets its own, so a place never looks pasted from the shot before."""
    name = name or "plain"
    if key is None:
        import zlib
        key = zlib.crc32(str(k.shot.get("uid", k.shot.get("id", ""))).encode()) % 9
    if name not in SETS:
        raise KeyError(f"no set '{name}' ({', '.join(SETS)})")
    night = name.endswith("night") or name == "space" or (time == "night")
    if name == "old-town" and time != "day":
        night = True
    if name == "plain":
        k.fill("bg")
        sky = k.pal.get("sky")
        if isinstance(sky, list) and len(sky) > 1:
            with k.layer(0.0):
                k.gradient(-PAD, -PAD, W + 2 * PAD, H + 2 * PAD, [mix(c, k.pal["bg"], 0.55) for c in sky])
        with k.layer(0.2):
            k.glow(540, 760, 900, "accent2" if "accent2" in k.pal else "light", 0.18)
            k.glow(540, 1300, 700, "accent", 0.10)
        with k.layer(0.6):
            sets.motes(k, n=40, key=key, alpha=0.35)
        return ground
    if name == "space":
        with k.layer(0.0):
            sets.sky(k, stops=["#05060F", "#0B1030", "#141A44"], stars=180)
        if planet:
            with k.layer(0.3):
                sets.planet(k, 820, 420, 170, kind="mars", spin=k.T * 0.02)
        return ground
    if name == "room":
        wall = k.pal.get("mid", "#556070")
        with k.layer(0.6):
            k.rect(-PAD, -PAD, W + 2 * PAD, ground + PAD, mix(wall, "#000000", 0.15))
            sets.window_frame(k, 690, 380, 300, 420, lit=0.8 if night else 0.4)
            k.glow(840, 590, 420, "light", 0.25)
        with k.layer(1.0):
            k.rect(-PAD, ground, W + 2 * PAD, H - ground + PAD, k.pal.get("ground", "#3A3A3A"))
            k.rect(-PAD, ground, W + 2 * PAD, 10, "ink", alpha=0.4)
        return ground
    # outdoor: sky first
    with k.layer(0.0):
        if night:
            dark = _lum(k, k.pal.get("sky", ["#000000"])[0]) < 0.25
            sets.sky(k, stops=None if dark else _night_sky(k), stars=120, moon=(800, 360, 70) if moon else None)
        elif name == "sunset":
            sets.sky(k, sun=(540, 1040, 120))
        else:
            sets.sky(k, sun=(830, 330, 70))
    if not night and name not in ("sunset",):
        with k.layer(0.15):
            sets.clouds(k, n=4, y=420, key=key, alpha=0.8)
    if name in ("sea-night", "sea-day"):
        with k.layer(0.5):
            sets.water(k, y=1180)
            if night:
                k.glow(800, 1240, 260, "light", 0.25)
        return min(ground, 1600)
    if name == "old-town":
        with k.layer(0.35):
            for i, x_ in enumerate(range(-200, 1300, 260)):
                hh = 520 + (zlib_h(key, i) % 5) * 60
                k.rect(x_, ground - 80 - hh, 250, hh + 80, mix(k.pal.get("mid", "#7A4A3A"), "#000000", 0.1 * (i % 2)))
                k.rect(x_ + 30, ground - 80 - hh - 70, 40, 80, k.pal.get("near", "#4A2E25"))
                for r_ in range(3):
                    for c_ in range(2):
                        lit = night and zlib_h(key + r_, i * 7 + c_) % 3 == 0
                        k.rect(x_ + 45 + c_ * 105, ground - hh + 30 + r_ * 150, 60, 90, "light" if lit else "near",
                               alpha=1.0 if lit else 0.85)
        with k.layer(1.0):
            sets.ground(k, y=ground)
            for i in range(14):
                k.ellipse(-100 + i * 95, ground + 40 + (i % 2) * 30, 40, 12, "ink", alpha=0.12)
            sets.lamp(k, 900, ground, h=640, on=1.0 if night else 0.0, style="round")
        if rain:
            with k.layer(1.4):
                sets.rain(k, 0.7, ground_y=ground)
        return ground
    if name in ("city-night", "city-day", "street-night"):
        with k.layer(0.3):
            sets.skyline(k, base=1300 if name != "street-night" else 1400, lit=0.18 if night else 0.0, key=key)
        if name == "street-night":
            with k.layer(0.8):
                sets.building(k, -120, ground, 420, 1150, windows=(3, 7), lit=0.3, key=key + 1)
                sets.building(k, 860, ground, 420, 1050, windows=(3, 6), lit=0.25, key=key + 2)
        with k.layer(1.0):
            sets.ground(k, y=ground)
            if night:
                sets.lamp(k, 170, ground, h=640, on=k.flicker(1.0, 0.03, 5, key))
        if rain:
            with k.layer(1.4):
                sets.rain(k, 0.7, ground_y=ground)
        return ground
    if name in ("sunset", "field", "mountains", "forest", "town"):
        with k.layer(0.3):
            sets.ridges(k, y=1150, layers=3 if name == "mountains" else 2, key=key,
                        height=420 if name == "mountains" else 220)
        with k.layer(0.7):
            sets.hills(k, y=1330, key=key)
            if name == "town":
                for i, (x, w) in enumerate([(150, 260), (430, 300), (760, 280)]):
                    sets.house(k, x, 1360 - 10 * i, w=w, h=w * 0.85, lit=night)
            if name == "forest":
                for i, x in enumerate([60, 250, 860, 1020]):
                    sets.tree(k, x, 1380, h=480 + 60 * (i % 2), kind="pine")
        with k.layer(1.0):
            sets.ground(k, y=ground)
        if name == "forest":
            with k.layer(1.35):
                sets.tree(k, -40, H + 120, h=1300, kind="pine")
        return ground
    return ground


# ---------------------------------------------------------------- props (things people hold or that a shot is about)

PROPS = {
    "umbrella": "an open umbrella (\"umbrella-closed\" for a furled one)", "umbrella-closed": "a furled umbrella",
    "book": "a book", "letter": "an envelope", "cup": "a cup with steam", "key": "a key", "bag": "a bag",
}


def prop(k, name, x, y, size=200, color="accent", **kw):
    """Draw a prop centred at (x, y), `size` px across. A built-in (`PROPS`), any icon name, or a function of your own in
    scenes.py named by "fn:<name>": def <name>(k, s): draws it centred at (0, 0), s px across."""
    if name.startswith("fn:"):
        fn = (getattr(k, "scenes", None) or {}).get(name[3:])
        if fn is None:
            raise KeyError(f"no function '{name[3:]}' in scenes.py (def {name[3:]}(k, s): …)")
        with k.at(x, y):
            fn(k, size)
        return
    c = k.pal.get(color, color) if isinstance(color, str) else color
    c = c[0] if isinstance(c, list) else c
    s = size / 200.0
    with k.at(x, y, 0, s):
        if name == "umbrella":
            dome = [(100 * math.cos(math.pi * (1 - i / 16)), -78 * math.sin(math.pi * (1 - i / 16))) for i in range(17)]
            hem = []
            for i in range(4):  # the scalloped hem between the ribs
                x0 = 100 - i * 50
                hem += [(x0 - 25 * (1 - math.cos(math.pi * j / 6)), 14 * math.sin(math.pi * j / 6)) for j in range(1, 7)]
            k.poly(dome + hem, c)
            for xx in (-50, 0, 50):
                k.line(xx * 0.55, -74, xx, 0, "ink", 2.5, alpha=0.3)
            k.circle(0, -80, 6, "ink")
            k.line(0, -78, 0, 120, "ink", 6)
            k.line(0, 120, -4, 134, "ink", 6)
            k.line(-4, 134, -20, 136, "ink", 6)
            k.line(-20, 136, -26, 124, "ink", 6)
        elif name == "umbrella-closed":
            k.poly([(0, -110), (16, -20), (8, 70), (-8, 70), (-16, -20)], c)
            k.line(0, 70, 0, 110, "ink", 6)
            k.line(0, 110, -16, 124, "ink", 6)
        elif name == "book":
            k.rect(-90, -60, 180, 120, c, r=8)
            k.rect(-80, -52, 160, 104, "paper", r=4)
            k.line(0, -52, 0, 52, "ink", 3, alpha=0.5)
            for i in range(4):
                k.line(-66, -30 + i * 18, -14, -30 + i * 18, "ink", 3, alpha=0.3)
                k.line(14, -30 + i * 18, 66, -30 + i * 18, "ink", 3, alpha=0.3)
        elif name == "letter":
            k.rect(-90, -58, 180, 116, "paper", r=6)
            k.poly([(-90, -58), (0, 10), (90, -58)], "ink", alpha=0.18)
            k.circle(0, 10, 14, c)
        elif name == "cup":
            k.poly([(-60, -40), (60, -40), (45, 60), (-45, 60)], c)
            k.circle(70, 5, 26, c, stroke=10, alpha=1)
            for i, xx in enumerate((-25, 0, 25)):
                k.line(xx, -55 - 6 * math.sin(k.T * 3 + i), xx + 6 * math.sin(k.T * 2 + i), -105, "paper", 6, alpha=0.5)
        elif name == "key":
            k.circle(-55, 0, 38, c)
            k.circle(-55, 0, 16, k.pal.get("bg", "#000000"))
            k.rect(-20, -9, 120, 18, c)
            k.rect(70, 0, 12, 30, c)
            k.rect(90, 0, 10, 22, c)
        elif name == "bag":
            k.rect(-75, -40, 150, 120, c, r=14)
            k.circle(0, -40, 40, "ink", stroke=10)
        else:
            explain.icon(k, name, 0, 0, size=200, color=color)


def _umbrella_pose(pose, prop_, at="hand"):
    """A character holding an open umbrella holds it up with the back arm; works with pose lists too."""
    if prop_ != "umbrella" or at != "hand":
        return pose
    swap = lambda p_: "umbrella" if p_ in ("stand", "hold", "idle") else p_
    if isinstance(pose, (list, tuple)):
        return [[swap(n), t] for n, t in pose]
    return swap(pose)


def _umbrella_in(k, info, color="accent"):
    """An open umbrella whose handle sits in the raised back hand, the canopy over the head."""
    hx, hy = info["hand_back"]
    sz = info["head"][2] * 4.8
    prop(k, "umbrella", hx + 8 * sz / 200, hy - 122 * sz / 200, size=sz, color=color)


# ---------------------------------------------------------------- framing

FRAMES = {  # (ground line, height) for a standing character: how much of them we see
    "wide": (1500, 520),
    "full": (1560, 820),
    "medium": (2050, 1480),
    "close": (3150, 2500),
}
SIDES = {"left": 360, "center": 540, "right": 720}


def _who(k, w):
    if w:
        return w
    cast = k.cast or {}
    if not cast:
        raise KeyError("this recipe needs a character: add one to reel.json \"cast\" and say \"who\"")
    return next(iter(cast))


def _x(v, default=540):
    if isinstance(v, (int, float)):
        return float(v)
    return SIDES.get(v or "", default)


def _label(k, text, y=1180, size=84, t0=0.25, color="text", plate=True):
    if not text:
        return
    lines = k.wrap(text, 860, size, "title")
    h = len(lines) * size * 1.08 + size * 0.5
    if plate:
        light_text = _lum(k, color) > 0.5
        a = clamp((k.t - t0) / 0.3) * (0.55 if light_text else 0.8)
        k.rect(540 - 470, y - size * 0.95, 940, h, "ink" if light_text else "paper", r=28, alpha=a)
    explain.title(k, text, 540, y, size=size, color=color, t0=t0, anim="rise", max_w=860)


# ---------------------------------------------------------------- the recipes

def r_set(k, w):
    """An establishing shot: the place, wide, with an optional hero object in it.
    with: set, object (lighthouse, tower, house, tree, boat, lamp, planet, none), lit (0..1 or a time to light at)."""
    g = set_(k, w.get("set", "field"), rain=w.get("rain", False), time=w.get("time"))
    obj = w.get("object", "none")
    lit = w.get("lit", 1.0)
    on = clamp((k.t - lit) / 0.3) if isinstance(lit, (int, float)) and lit > 1.0 else float(lit)
    with k.layer(1.0):
        if obj == "lighthouse":
            base = min(g, 1300)
            k.ellipse(600, base + 10, 300, 70, "near")
            _lighthouse(k, 600, base, 900, on)
        elif obj == "tower":
            sets.building(k, 380, g, 320, 1050, windows=(3, 9), lit=on * 0.5, top="deco")
        elif obj == "house":
            sets.house(k, 540, g, w=520, h=440, lit=on > 0.5)
        elif obj == "tree":
            sets.tree(k, 540, g, h=900)
        elif obj == "boat":
            sets.boat(k, 540, 1220, s=1.8, kind="sail")
        elif obj == "lamp":
            sets.lamp(k, 540, g, h=900, on=on)
        elif obj == "planet":
            sets.planet(k, 540, 760, 300, kind=w.get("planet", "earth"), spin=k.T * 0.03)
        if obj != "none":
            k.subject(340, 300, 400, 850, obj)


def _lighthouse(k, x, base, h, on=1.0):
    w0, w1 = 230, 150
    top = base - h
    k.poly([(x - w0 / 2, base), (x + w0 / 2, base), (x + w1 / 2, top + 140), (x - w1 / 2, top + 140)], "paper")
    for i in range(3):  # stripes
        y0 = base - (i + 0.5) * h / 3.6
        f0 = (base - y0) / h
        hw = (w0 + (w1 - w0) * f0) / 2
        k.poly([(x - hw, y0), (x + hw, y0), (x + hw * 0.95, y0 - 70), (x - hw * 0.95, y0 - 70)], "accent")
    k.rect(x - 95, top + 60, 190, 90, "ink")
    k.rect(x - 70, top + 70, 140, 70, "light" if on > 0.3 else "mid")
    k.poly([(x - 100, top + 60), (x + 100, top + 60), (x, top - 10)], "ink")
    if on > 0.05:
        k.glow(x, top + 105, 260, "light", 0.9 * on)
        ang = 180 + 50 * math.sin(k.T * 0.9)
        k.cone(x, top + 105, ang, 9, 1400, "light", 0.35 * on)


def r_character(k, w):
    """One character in a place, framed so they read on a phone.
    with: who (cast id), set, frame (full, medium, close, wide), side (left, center, right), pose (or a list:
    [["stand", 0], ["point", 1.2]]), emotion, facing (1 right, -1 left), view (side, front), speaking (true when
    they talk on the voice), gaze ([x, y]), prop (an icon in their hand: heart, star, bulb, coin, phone…)."""
    fr = w.get("frame", "full")
    gy, h = FRAMES.get(fr, FRAMES["full"])
    g = set_(k, w.get("set", "plain"), ground=GROUND if fr in ("full", "wide") else 1500, rain=w.get("rain", False),
             time=w.get("time"))
    if fr in ("full", "wide"):
        gy = g + (60 if fr == "full" else 0)
    x = _x(w.get("side"))
    pose = _umbrella_pose(w.get("pose", "stand"), w.get("prop"), w.get("prop_at", "hand"))
    with k.layer(1.0):
        info = k.person(_who(k, w.get("who")), x, gy, h, pose=pose, facing=w.get("facing", 1),
                        view=w.get("view", "front" if fr == "close" else "side"), speaking=w.get("speaking", False),
                        emotion=w.get("emotion", "neutral"), gaze=tuple(w["gaze"]) if w.get("gaze") else None)
        if w.get("prop"):
            hx, hy = info["hand_front"]
            if w["prop"] == "umbrella" and w.get("prop_at", "hand") == "hand":
                _umbrella_in(k, info, w.get("prop_color", "accent"))
            elif w.get("prop_at") == "over":
                hx0, hy0, hr = info["head"]
                prop(k, w["prop"], hx0, hy0 - hr * 1.6, size=hr * 4.6, color=w.get("prop_color", "accent"))
            else:
                prop(k, w["prop"], hx, hy - h * 0.04, size=max(110, h * 0.16), color=w.get("prop_color", "accent"))
    _label(k, w.get("label"), y=w.get("label_y", 520))


def r_walk(k, w):
    """A character walks through a place (feet planted, no sliding).
    with: who, set, frame (wide, full), direction (right, left), stop (true: they stop and stand at the end)."""
    fr = w.get("frame", "full")
    gy, h = FRAMES.get(fr, FRAMES["full"])
    g = set_(k, w.get("set", "street-night"), rain=w.get("rain", False), time=w.get("time"))
    gy = g + (60 if fr == "full" else 0)
    right = w.get("direction", "right") == "right"
    x0, x1 = (200, 780) if right else (880, 300)
    with k.layer(1.0):
        k.walk(_who(k, w.get("who")), x0, x1, gy, h, t0=0.0, t1=k.dur * (0.8 if w.get("stop", True) else 1.05),
               facing=1 if right else -1, emotion=w.get("emotion", "neutral"))
    _label(k, w.get("label"), y=w.get("label_y", 520))


def r_two(k, w):
    """Two characters facing each other; one of them talks.
    with: a, b (cast ids), set, frame (full, medium), speaker (a, b, none), emotion_a, emotion_b, pose_a, pose_b,
    prop_a, prop_b (a prop in their hand, e.g. umbrella), rain."""
    fr = w.get("frame", "full")
    gy, h = FRAMES.get(fr, FRAMES["full"])
    g = set_(k, w.get("set", "plain"), time=w.get("time"))
    if fr == "full":
        gy = g + 60
    sp = w.get("speaker", "a")
    with k.layer(1.0):
        for who_, x_, f_, side in ((w.get("a") or _who(k, None), 300, 1, "a"),
                                   (w.get("b") or list(k.cast)[min(1, len(k.cast) - 1)], 780, -1, "b")):
            pr = w.get(f"prop_{side}")
            info = k.person(who_, x_, gy, h * (1 if side == "a" else 0.97),
                            pose=_umbrella_pose(w.get(f"pose_{side}", "stand"), pr), facing=f_,
                            speaking=sp == side, emotion=w.get(f"emotion_{side}", "neutral"))
            if pr == "umbrella":
                _umbrella_in(k, info)
            elif pr:
                hx, hy = info["hand_front"]
                prop(k, pr, hx, hy - h * 0.04, size=max(110, h * 0.16))
    if w.get("rain"):
        with k.layer(1.4):
            sets.rain(k, 0.7, ground_y=gy)
    _label(k, w.get("label"), y=w.get("label_y", 520))


def r_title(k, w):
    """Big words that arrive one by one (a title, a question, a punchline).
    with: text (required), highlight (words in the accent colour), icon (above the words), set (default plain),
    size (default 120), y (default 760)."""
    set_(k, w.get("set", "plain"))
    y = w.get("y", 760)
    with k.layer(1.0):
        if w.get("icon"):
            s = 1 + 0.04 * math.sin(k.t * 3)
            with k.at(540, y - 260, 0, s):
                explain.icon(k, w["icon"], 0, 0, size=220, t0=0.0)
        explain.title(k, w["text"], 540, y, size=w.get("size", 120), color="text", t0=0.15, anim="rise",
                      max_w=900, highlight=w.get("highlight"))
        k.subject(140, y - 200, 800, 420, "text")


def r_counter(k, w):
    """A number that rolls up (or down) with what it counts.
    with: from, to (required), label (under it), prefix, suffix, icon, set (default plain)."""
    set_(k, w.get("set", "plain"))
    with k.layer(1.0):
        if w.get("icon"):
            explain.icon(k, w["icon"], 540, 470, size=180, t0=0.0)
        a_, b_ = w.get("from", 0), w["to"]
        fmt = w.get("fmt") or ("{:.0f}" if 1000 <= max(a_, b_) <= 2200 and float(b_).is_integer() else "{:,.0f}")
        unit = w.get("unit")
        if unit:  # "year" -> "1 year", "30 years"
            cur = a_ + (b_ - a_) * ramp(k.t, 0.2, min(k.dur * 0.7, 1.8), "out")
            suffix = " " + (unit if round(cur) == 1 else w.get("units", unit + "s"))
        else:
            suffix = w.get("suffix", "")
        explain.counter(k, 540, 860, a_, b_, t0=0.2, t1=min(k.dur * 0.7, 1.8), size=w.get("size", 230),
                        prefix=w.get("prefix", ""), suffix=suffix, fmt=fmt)
        k.subject(140, 640, 800, 300, "number")
    _label(k, w.get("label"), y=1060, plate=False)


def r_icon(k, w):
    """One big icon that pops, pulses and glows, with a line under it.
    with: icon (required: heart, star, bulb, coin, rocket, clock, globe, lock, eye, flame, drop…), label, color, set."""
    set_(k, w.get("set", "plain"))
    with k.layer(1.0):
        pulse = 1 + 0.06 * math.sin(k.t * 4.2)
        k.glow(540, 700, 420, w.get("color", "accent"), 0.35 * clamp(k.t / 0.4))
        with k.at(540, 700, 0, pulse):
            explain.icon(k, w["icon"], 0, 0, size=w.get("size", 360), color=w.get("color", "accent"), t0=0.0)
        k.subject(360, 520, 360, 360, "icon")
    _label(k, w.get("label"), y=1080, plate=False)


def r_list(k, w):
    """Two to four items that land one after another, each with an icon.
    with: title, items (required: [{"icon": "check", "text": "…"}, …]), set."""
    set_(k, w.get("set", "plain"))
    items = w["items"][:4]
    y0 = 520 if w.get("title") else 420
    with k.layer(1.0):
        if w.get("title"):
            explain.title(k, w["title"], 540, 360, size=96, t0=0.0, anim="rise", max_w=900)
        gap = min(220, 700 / max(1, len(items)))
        for i, it in enumerate(items):
            t0 = 0.3 + i * max(0.35, (k.dur - 0.8) / max(1, len(items)))
            y = y0 + i * gap
            a = clamp((k.t - t0) / 0.25)
            if a <= 0:
                continue
            dx = (1 - clamp((k.t - t0) / 0.35)) * 80
            explain.card(k, 100 + dx, y - 95, 880, 190, t0=t0)
            explain.icon(k, it.get("icon", "check"), 200 + dx, y, size=110, t0=t0)
            k.text(it["text"], 295 + dx, y + 28, 76, "ink", "title", "left", alpha=a, max_w=640)
        k.subject(110, y0 - 85, 860, gap * len(items), "list")


def r_compare(k, w):
    """This vs that: two sides, each with an icon, a big value and a label; the winner glows.
    with: left, right (required: {"icon": "…", "value": "3", "label": "hearts"}), title, winner (left, right, none)."""
    set_(k, w.get("set", "plain"))
    with k.layer(1.0):
        if w.get("title"):
            explain.title(k, w["title"], 540, 400, size=92, t0=0.0, anim="rise", max_w=900)
        for side, x, t0 in (("left", 300, 0.25), ("right", 780, 0.65)):
            d = w[side]
            if w.get("winner") == side:
                k.glow(x, 760, 330, "accent", 0.4 * clamp((k.t - t0 - 0.5) / 0.4))
            explain.icon(k, d.get("icon", "star"), x, 640, size=170, t0=t0)
            if k.t > t0 + 0.2:
                explain.title(k, str(d.get("value", "")), x, 900, size=150, t0=t0 + 0.2, anim="pop", max_w=420,
                              color="accent" if w.get("winner") == side else "text")
                explain.title(k, d.get("label", ""), x, 1015, size=68, t0=t0 + 0.35, anim="rise", max_w=420)
        k.line(540, 560, 540, 1060, "text", 4, alpha=0.35 * clamp(k.t / 0.4))
        k.subject(150, 520, 780, 560, "compare")


def r_object(k, w):
    """A hero object, big and lit, in a place: the thing the line is about.
    with: object (required: planet, boat, house, lamp, lighthouse, phone, clock, or an icon name), planet (earth,
    mars, moon, sun or a #hex), label, set."""
    set_(k, w.get("set", "plain"), time=w.get("time"), planet=w["object"] != "planet")
    obj = w["object"]
    with k.layer(1.0):
        s = 1 + 0.04 * k.ramp(k.t, 0, k.dur, "inout")
        with k.at(540, 760, 0, s):
            if obj == "planet":
                sets.planet(k, 0, 0, 330, kind=w.get("planet", "earth"), spin=k.T * 0.05)
            elif obj == "boat":
                sets.boat(k, 0, 120, s=2.6, kind="sail")
            elif obj == "house":
                sets.house(k, 0, 280, w=640, h=540, lit=True)
            elif obj == "lamp":
                sets.lamp(k, 0, 520, h=1000)
            elif obj == "lighthouse":
                _lighthouse(k, 0, 560, 1000)
            elif obj == "phone":
                sets.phone(k, -170, -380, w=340)
            elif obj == "clock":
                explain.clock(k, 0, 0, 300, 0, w.get("hours", 3), t0=0.2, t1=k.dur)
            else:
                k.glow(0, 0, 420, "accent", 0.3)
                pop = ramp_back(k.t)
                with k.at(0, 0, 0, pop):
                    prop(k, obj, 0, 0, size=520 if obj in PROPS or obj.startswith("fn:") else 420, color=w.get("color", "accent"))
        k.subject(240, 430, 600, 660, obj)
    _label(k, w.get("label"), y=1180, plate=w.get("set", "plain") != "plain")


def r_clock(k, w):
    """Time passing: a clock face whose hands run, with a line.
    with: from, to (hours, e.g. 21 to 24), label, set."""
    set_(k, w.get("set", "plain"))
    with k.layer(1.0):
        explain.clock(k, 540, 740, 300, w.get("from", 9), w.get("to", 12), t0=0.1, t1=k.dur * 0.85)
        k.subject(240, 440, 600, 600, "clock")
    _label(k, w.get("label"), y=1180, plate=False)


def r_route(k, w):
    """From here to there: two pins and a path that draws itself between them.
    with: from, to (labels), title, set."""
    set_(k, w.get("set", "plain"))
    with k.layer(1.0):
        if w.get("title"):
            explain.title(k, w["title"], 540, 400, size=92, t0=0.0, anim="rise", max_w=900)
        a, b = (230, 1000), (850, 620)
        explain.icon(k, "pin", a[0], a[1] - 60, size=140, t0=0.0)
        explain.arrow(k, a[0] + 40, a[1] - 40, b[0] - 40, b[1] + 30, t0=0.3, t1=min(k.dur * 0.7, 1.6), curve=0.35)
        explain.icon(k, "pin", b[0], b[1] - 60, size=140, color="accent2" if "accent2" in k.pal else "accent",
                     t0=min(k.dur * 0.7, 1.6))
        explain.title(k, w.get("from", ""), a[0], a[1] + 95, size=68, t0=0.1, anim="rise", max_w=380)
        explain.title(k, w.get("to", ""), b[0], b[1] + 95, size=68, t0=min(k.dur * 0.7, 1.6), anim="rise", max_w=380)
        k.subject(150, 520, 780, 600, "route")


RECIPES = {
    "set": r_set, "character": r_character, "walk": r_walk, "two": r_two, "title": r_title,
    "counter": r_counter, "icon": r_icon, "list": r_list, "compare": r_compare, "object": r_object,
    "clock": r_clock, "route": r_route,
}

REQUIRED = {"title": ["text"], "counter": ["to"], "icon": ["icon"], "list": ["items"],
            "compare": ["left", "right"], "object": ["object"]}


def draw(k, shot):
    name = shot["recipe"]
    if name not in RECIPES:
        raise KeyError(f"no recipe '{name}' ({', '.join(RECIPES)})")
    RECIPES[name](k, shot.get("with", {}) or {})


def lint(shot):
    """-> list of error strings for one shot that uses a recipe."""
    E = []
    name = shot.get("recipe")
    if name not in RECIPES:
        return [f"shot '{shot.get('id')}': no recipe '{name}' ({', '.join(RECIPES)})"]
    w = shot.get("with", {}) or {}
    for f in REQUIRED.get(name, []):
        if f not in w:
            E.append(f"shot '{shot.get('id')}': recipe '{name}' needs \"{f}\" in \"with\"")
    s = w.get("set")
    if s and s not in SETS:
        E.append(f"shot '{shot.get('id')}': no set '{s}' ({', '.join(SETS)})")
    return E


def listing():
    out = []
    for n, fn in RECIPES.items():
        out.append((n, " ".join((fn.__doc__ or "").split())))
    out.append(("props", "for object and a character's prop: " + ", ".join(f"{k_} ({v_})" for k_, v_ in PROPS.items()) +
                ", any icon name, or fn:<yours> (def <yours>(k, s) in scenes.py, drawn around (0, 0), s px across)"))
    return out
