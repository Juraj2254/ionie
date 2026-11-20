"""Shared drawing for the ionie reel series: the mascot, the flame, the day curve, the sign-off.

Imported by each reel's scenes.py (the folder above is added to sys.path there), so ionie looks
identical in every episode.
"""
import math

SODIUM = "#FFB81C"
SODIUM_LIP = "#D98C00"
POTASSIUM = "#8550F2"
BARIUM = "#2FA84A"
XENON = "#1670D4"
CARBON = "#3B2817"
NIGHT = "#1E1409"
LATTE = "#FFF8E7"
REGOLITH = "#76603F"

LOOK = {
    "base": "explainer",
    "palette": {
        "bg": NIGHT, "sky": ["#140D06", NIGHT, "#2A1C10"], "far": "#2A1C10", "mid": "#3B2817",
        "near": "#140D06", "ground": "#2A1C10", "ink": "#140D06", "paper": LATTE,
        "accent": SODIUM, "accent2": POTASSIUM, "accent3": BARIUM, "light": "#FFE9A8", "rim": LATTE,
        "text": LATTE, "mars": "#C9643A",
    },
    "fonts": {"hook": "Baloo2-ExtraBold.ttf", "title": "Baloo2-ExtraBold.ttf",
              "caption": "Nunito-ExtraBold.ttf", "label": "Nunito-ExtraBold.ttf"},
    "captions": {"style": "plain", "size": 76, "fill": LATTE, "highlight": SODIUM, "stroke": "#140D06", "case": "none"},
    "post": {"grain": 0.0, "vignette": 0.25, "bloom": 0.35},
    "music": "wonder",
}


def ionie(k, x, y, size, glow=1.0, color=SODIUM, blink=True, smile=1.0, spin=0.0):
    """The mascot: a round charged particle with one tilted orbit and an electron.

    size = body diameter in px. glow 0..1.2 drives the halo (energy level).
    """
    r = size / 2
    if glow > 0:
        k.glow(x, y, r * (1.6 + 1.6 * glow), color, strength=0.55 * glow)
    ang = -18
    orbit_rx, orbit_ry = r * 1.75, r * 0.6
    # back half of the orbit
    k.ellipse(x, y + r * 0.05, orbit_rx, orbit_ry, color, stroke=r * 0.11, rot=ang)
    k.circle(x, y, r, color)
    # a soft lower shade so the body reads as round
    k.ellipse(x + r * 0.1, y + r * 0.35, r * 0.85, r * 0.55, SODIUM_LIP if color == SODIUM else "#000000", alpha=0.18)
    # eyes (pills) and blink
    shut = 1.0
    if blink:
        ph = (k.T * 0.9) % 3.1
        if ph < 0.12:
            shut = 0.15
    ey = y - r * 0.08
    for dx in (-0.33, 0.33):
        k.ellipse(x + dx * r, ey, r * 0.12, r * 0.18 * shut, CARBON)
        if shut > 0.5:
            k.circle(x + dx * r + r * 0.04, ey - r * 0.07, r * 0.045, "#FFFFFF")
    # smile
    w = r * 0.32
    k.poly([(x - w, y + r * 0.2), (x, y + r * (0.2 + 0.22 * smile)), (x + w, y + r * 0.2)],
           CARBON, stroke=r * 0.1, closed=False, smooth=True)
    # the electron on the orbit, front side
    a = math.radians(spin * 360 + k.T * 70)
    ex = orbit_rx * math.cos(a)
    ey2 = orbit_ry * math.sin(a)
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    px, py = x + ex * ca - ey2 * sa, y + r * 0.05 + ex * sa + ey2 * ca
    k.circle(px, py, r * 0.17, color)
    k.subject(x - r, y - r, size, size, "ionie")


def flame(k, x, base, h, color, core="#FFF8E7", key=0):
    """A burner flame, base at (x, base), height h, flickering."""
    w = h * 0.36
    sway = k.wiggle(h * 0.04, 2.2, key)
    tip = k.wiggle(h * 0.06, 3.1, key + 7)
    k.glow(x, base - h * 0.45, h * 0.9, color, strength=0.7)
    outer = [(x - w, base), (x - w * 0.95, base - h * 0.35), (x - w * 0.45 + sway, base - h * 0.75),
             (x + sway * 1.6, base - h - tip), (x + w * 0.5 + sway, base - h * 0.7), (x + w * 0.95, base - h * 0.32),
             (x + w, base)]
    k.poly(outer, color, smooth=True)
    inner = [(x - w * 0.5, base), (x - w * 0.4, base - h * 0.3), (x + sway, base - h * 0.62 - tip * 0.5),
             (x + w * 0.42, base - h * 0.28), (x + w * 0.5, base)]
    k.poly(inner, core, alpha=0.75, smooth=True)


def burner(k, x, base, s=1.0):
    """A lab burner under the flame."""
    k.rect(x - 60 * s, base, 120 * s, 40 * s, "#5A4630", r=10 * s)
    k.rect(x - 36 * s, base + 40 * s, 72 * s, 260 * s, "#4A3A28", r=8 * s)
    k.rect(x - 140 * s, base + 300 * s, 280 * s, 50 * s, "#3B2E20", r=14 * s)


def day_curve(k, x0, y0, w, h, peak=0.25, t_draw=(0.0, 1.0), color=SODIUM, labels=True):
    """Energy across a day: a peak, a dip, a recovery. peak = where the main peak sits (0..1)."""
    pts = []
    n = 60
    for i in range(n + 1):
        u = i / n
        dip = peak + 0.33
        rec = peak + 0.58
        v = (0.95 * math.exp(-((u - peak) / 0.12) ** 2)
             + 0.55 * math.exp(-((u - rec) / 0.12) ** 2)
             - 0.25 * math.exp(-((u - dip) / 0.08) ** 2) + 0.2)
        pts.append((x0 + u * w, y0 + h - min(1.0, max(0.0, v)) * h))
    # axis
    k.line(x0, y0 + h, x0 + w, y0 + h, REGOLITH, width=6)
    reveal = k.ramp(k.t, *t_draw)
    m = max(2, int(len(pts) * reveal))
    k.poly(pts[:m], color, stroke=14, closed=False, smooth=True)
    if labels:
        for u, lab in ((0.0, "8 am"), (0.5, "2 pm"), (1.0, "10 pm")):
            k.text(lab, x0 + u * w, y0 + h + 70, size=44, color=REGOLITH, font="label")
    return pts


def signoff(k, glow=1.0):
    """The series' last image: ionie, the wordmark, the line."""
    k.fill(NIGHT)
    ionie(k, 540, 700, 330, glow=glow)
    up = k.ramp(k.t, 0.3, 0.9, "out")
    with k.fade(up):
        k.text("ionie", 540, 1120, size=190, color=SODIUM, font="title")
        k.text("find when you glow", 540, 1215, size=62, color=LATTE, font="label")


def rover(k, x, y, s=1.0, panel=SODIUM, power=1.0, dust=0.0):
    """Opportunity-style rover, wheels on the ground line y. power 0..1 lights the panels; dust 0..1 covers them."""
    body, dark, metal = "#C9B99C", "#3A2A1C", "#8A7A60"
    # solar deck
    deck_y = y - 170 * s
    k.poly([(x - 230 * s, deck_y), (x + 230 * s, deck_y), (x + 200 * s, deck_y - 26 * s), (x - 200 * s, deck_y - 26 * s)],
           "#3A3020")
    cells = 8
    for i in range(cells):
        cx = x - 200 * s + i * (400 * s / cells)
        k.rect(cx + 4 * s, deck_y - 22 * s, 400 * s / cells - 8 * s, 18 * s, panel, alpha=0.25 + 0.75 * power)
    if dust > 0:
        k.rect(x - 205 * s, deck_y - 26 * s, 410 * s, 26 * s, "#B5643A", alpha=0.85 * dust)
    if power > 0.2:
        k.glow(x, deck_y - 14 * s, 200 * s, panel, strength=0.35 * power)
    k.rect(x - 110 * s, deck_y, 220 * s, 70 * s, body, r=10 * s)
    # mast and camera head
    k.rect(x + 80 * s, deck_y - 190 * s, 16 * s, 190 * s, metal)
    k.rect(x + 56 * s, deck_y - 236 * s, 74 * s, 46 * s, body, r=8 * s)
    k.circle(x + 112 * s, deck_y - 213 * s, 9 * s, dark)
    # rocker bogie and wheels
    k.line(x - 170 * s, y - 34 * s, x + 170 * s, y - 34 * s, metal, width=10 * s)
    k.line(x - 40 * s, deck_y + 70 * s, x - 120 * s, y - 34 * s, metal, width=10 * s)
    k.line(x + 40 * s, deck_y + 70 * s, x + 120 * s, y - 34 * s, metal, width=10 * s)
    for wx in (-170, 0, 170):
        k.circle(x + wx * s, y - 34 * s, 34 * s, dark)
        k.circle(x + wx * s, y - 34 * s, 12 * s, metal)
    k.subject(x - 230 * s, deck_y - 236 * s, 460 * s, 236 * s + 170 * s, "rover")


def meter(k, x, y, w, h, frac, label, color=SODIUM):
    """A battery-style power meter, fill 0..1, with a label under it."""
    k.rect(x, y, w, h, "#C9B48E", r=22, stroke=8)
    k.rect(x + w, y + h * 0.3, 24, h * 0.4, "#C9B48E", r=6)
    k.rect(x + 14, y + 14, max(0.0, (w - 28) * frac), h - 28, color, r=14)
    k.text(label, x + w / 2, y + h + 90, size=78, color=LATTE, font="title")


# ---------------------------------------------------------------- the bee (mascot since 20 Nov 2026)

WING_A = "#DCEBFF"
WING_B = "#C4DCFB"
GLOW = ["#FFF4D6", "#FFE9A8", "#FFDC75", "#FFCD47", "#FFC229", "#FFB81C", "#FFB81C"]


def bee(k, x, y, size, mood="calm", color=SODIUM, glow=0.0, flap=0.0, facing=1, rot=0.0, talking=False,
        look=(0.0, 0.0), key=0):
    """The ionie bee, Duolingo style: the same drawing as design/ux/src/bee.mjs.

    (x, y) = body centre, size = body length in px. mood: sleepy | calm | happy | wink | talk.
    flap 0..1 = wing flutter speed (0 resting). talking=True moves the mouth on the voiceover's words.
    look = pupil offset (-1..1, -1..1). glow 0..1.2 = the energy halo.
    """
    import skia
    from reel.rig import _mouth_open

    s = size / 140.0
    if glow > 0:
        k.glow(x, y - 10 * s, size * (0.8 + 0.6 * glow), color, strength=0.45 * glow)
    with k.at(x, y, rot, s):
        if facing < 0:
            k.g.scale(-1, 1)
        # wings: flutter around their roots
        fl = math.sin(k.T * 38 + key) * 14 * flap if flap else 0
        for (wx, wy, ww, wh, root, base_rot, col) in ((-40, -92, 34, 58, (-23, -38), -25, WING_B),
                                                      (-14, -96, 34, 62, (3, -38), 10, WING_A)):
            k.g.save()
            k.g.translate(*root)
            k.g.rotate(base_rot + fl)
            k.g.translate(-root[0], -root[1])
            k.rect(wx, wy, ww, wh, col, r=17)
            k.g.restore()
        # body capsule and the two carbon stripes, clipped to it
        k.rect(-70, -42, 140, 84, color, r=42)
        k.g.save()
        k.g.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-70, -42, 140, 84), 42, 42), True)
        k.rect(-46, -50, 17, 100, CARBON, r=8)
        k.rect(-18, -50, 17, 100, CARBON, r=8)
        k.ellipse(6, 30, 70, 18, "#000000", alpha=0.07)
        k.g.restore()
        # antennae, bouncing a little
        bob = math.sin(k.T * 5 + key) * 2
        k.line(40, -38, 48, -64 + bob, CARBON, width=6)
        k.circle(48, -66 + bob, 7, CARBON)
        k.line(56, -34, 70, -56 + bob, CARBON, width=6)
        k.circle(71, -58 + bob, 7, CARBON)
        # eyes: white pills, pupils, a blink every ~3 s
        ph = (k.T + key * 0.37) % 3.2
        shut = ph < 0.12
        lx, ly = look[0] * 3, look[1] * 3
        for ex in (26, 48):
            if shut or mood == "happy":
                k.poly([(ex + 1, -8), (ex + 8.5, -15), (ex + 16, -8)], CARBON, stroke=4, closed=False, smooth=True)
                continue
            k.rect(ex, -24, 17, 26, "#FFFFFF", r=8.5)
            if mood == "wink" and ex == 48:
                k.rect(ex - 1, -26, 19, 14, color)
                continue
            k.rect(ex + 5 + lx, -21 + ly, 9, 13, CARBON, r=4.5)
            k.circle(ex + 11 + lx, -17 + ly, 2, "#FFFFFF")
            if mood == "sleepy":
                k.rect(ex - 2, -30, 21, 18, color)
        # mouth
        if talking:
            o, _shape = _mouth_open(k, True)
            if o > 0.08:
                k.ellipse(46, 14, 6 + 3 * o, 2 + 8 * o, "#B03A3A")
            else:
                k.poly([(38, 13), (46, 19), (54, 13)], CARBON, stroke=4, closed=False, smooth=True)
        elif mood == "happy":
            k.poly([(34, 10), (46, 26), (58, 10)], "#B03A3A", smooth=True)
            k.line(36, 10, 56, 10, "#FFFFFF", width=4)
        elif mood == "sleepy":
            k.line(40, 16, 52, 16, CARBON, width=4)
        else:
            k.poly([(38, 13), (46, 20), (54, 13)], CARBON, stroke=4, closed=False, smooth=True)
    k.subject(x - size * 0.55, y - size * 0.75, size * 1.1, size * 1.1, "ionie")
