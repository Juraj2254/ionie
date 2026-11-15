"""ionie #1 — Energy Levels. Atoms glow one exact colour; you have energy levels too."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from ionie_common import (BARIUM, LATTE, NIGHT, POTASSIUM, REGOLITH, SODIUM, XENON,  # noqa: E402
                          burner, day_curve, flame, ionie, signoff)

PALE = "#9FC2FF"   # a clean burner flame before anything is added


def _mix(a, b, u):
    a = a.lstrip("#"); b = b.lstrip("#")
    ca = [int(a[i:i + 2], 16) for i in (0, 2, 4)]
    cb = [int(b[i:i + 2], 16) for i in (0, 2, 4)]
    return "#" + "".join(f"{round(x + (y - x) * u):02x}" for x, y in zip(ca, cb))


def flame0(k):
    k.fill(NIGHT)
    with k.layer(0.4):
        k.glow(540, 1000, 700, "#3B2817", strength=0.6)
    salt = k.ramp(k.t, 0.5, 1.05, "in")
    lit = k.ramp(k.t, 1.05, 1.5, "out")
    color = _mix(PALE, SODIUM, lit)
    with k.layer(1.0):
        burner(k, 540, 1180, 1.2)
        flame(k, 540, 1180, 360 + 220 * lit, color, key=1)
        # the pinch of salt falling into the flame
        if salt < 1:
            for i in range(9):
                gx = 540 + (i - 4) * 9 + k.wiggle(4, 3, i)
                gy = 640 + salt * 480 + (i % 3) * 14
                k.rect(gx, gy, 10, 10, LATTE, alpha=0.9)
        if lit > 0:
            for i in range(14):
                a = i / 14 * math.tau
                d = 120 + 260 * k.ramp(k.t, 1.05, 2.0, "out")
                k.circle(540 + math.cos(a) * d, 960 + math.sin(a) * d * 0.7, 7, SODIUM,
                         alpha=1 - k.ramp(k.t, 1.4, 2.6))


def _element(k, color, sym, name, nm, x, key, base=1190, h=640):
    k.fill(NIGHT)
    with k.layer(0.5):
        k.glow(x, base - h * 0.4, 620, color, strength=0.25)
    with k.layer(1.0):
        burner(k, x, base, 1.25)
        flame(k, x, base, h, color, key=key)
    with k.layer(1.15):
        if x == 540:
            lx, ly = 540, base - h - 120
        else:
            lx, ly = 1080 - x - (40 if x < 540 else -40), 760
        k.text(sym, lx, ly, size=190, color=color, font="title")
        k.text(name, lx, ly + 80, size=58, color=LATTE, font="label")
        if nm:
            k.text(nm, lx, ly + 150, size=46, color=REGOLITH, font="label")


def sodium(k):
    _element(k, SODIUM, "Na", "sodium", "589 nm", 330, 2)


def potassium(k):
    _element(k, POTASSIUM, "K", "potassium", "", 750, 3)


def barium(k):
    _element(k, BARIUM, "Ba", "barium", "", 540, 4, base=1330, h=520)


def atom(k):
    k.fill(NIGHT)
    cx, cy = 540, 860
    radii = (150, 260, 370)
    with k.layer(1.0):
        for i, r in enumerate(radii):
            k.circle(cx, cy, r, REGOLITH, alpha=0.6, stroke=6)
        k.glow(cx, cy, 130, SODIUM, strength=0.5)
        k.circle(cx, cy, 62, SODIUM)
        # heat arrives (0.2-0.9): the electron jumps from ring 1 to ring 3 (1.0-1.5), then falls back (2.0-2.4)
        up = k.ramp(k.t, 1.0, 1.5, "back")
        down = k.ramp(k.t, 2.0, 2.4, "in")
        r = radii[0] + (radii[2] - radii[0]) * up * (1 - down)
        a = math.radians(-60 + k.t * 40)
        ex, ey = cx + math.cos(a) * r, cy + math.sin(a) * r
        k.glow(ex, ey, 60, LATTE, strength=0.6)
        k.circle(ex, ey, 26, LATTE)
        # heat: small flames under the atom before the jump
        heat = k.ramp(k.t, 0.1, 0.5) * (1 - k.ramp(k.t, 1.2, 1.6))
        if heat > 0:
            with k.fade(heat):
                for dx in (-120, 0, 120):
                    flame(k, cx + dx, 1330, 150, XENON, key=dx)
        # the photon: a wavy line of sodium light flying out after the fall
        go = k.ramp(k.t, 2.3, 3.4, "out")
        if go > 0:
            sx, sy = ex, ey
            length = 600 * go
            pts = []
            for i in range(40):
                u = i / 39 * length
                pts.append((sx + u, sy - u * 0.45 + 24 * math.sin(u / 26 - k.t * 12)))
            k.glow(pts[-1][0], pts[-1][1], 90, SODIUM, strength=0.8)
            k.poly(pts, SODIUM, stroke=10, closed=False, smooth=True)


def mars(k):
    k.fill(NIGHT)
    with k.layer(0.3):
        k.sky(stars=60)
    with k.layer(0.7):
        k.planet(540, 2050, 1150, kind="mars")
    with k.layer(1.0):
        # the rover: a boxy body, a mast and wheels, on the horizon
        bx, by = 320, 1080
        k.rect(bx - 120, by - 70, 240, 70, "#B9A88E", r=10)
        k.rect(bx - 150, by - 90, 300, 22, "#6E5B40", r=4)
        k.rect(bx + 60, by - 230, 18, 150, "#B9A88E")
        k.rect(bx + 40, by - 270, 70, 44, "#D8C9AE", r=8)
        for wx in (-100, 0, 100):
            k.circle(bx + wx, by + 14, 30, "#3A2A1C")
        # the rock and the zap at 0.6 s
        rx, ry = 790, 1060
        k.ellipse(rx, ry, 120, 70, "#7A3A20")
        zap = k.ramp(k.t, 0.6, 0.75)
        if k.t > 0.6:
            k.line(bx + 105, by - 250, rx - 10, ry - 30, "#FF6A3D", width=6, alpha=max(0.0, 1 - k.ramp(k.t, 0.9, 1.3)))
            spark = 1 - k.ramp(k.t, 0.75, 2.2, "out") * 0.6
            k.glow(rx - 10, ry - 40, 140 * zap, LATTE, strength=spark)
        # the colours read from the flash
        if k.t > 1.0:
            cols = [SODIUM, POTASSIUM, BARIUM, XENON, "#D93A31"]
            for i, c in enumerate(cols):
                h = 40 + 180 * k.ramp(k.t, 1.0 + i * 0.12, 1.5 + i * 0.12, "back") * (0.5 + 0.5 * math.sin(i * 1.7) ** 2)
                k.rect(660 + i * 52, 930 - h, 40, h, c, r=6)


def turn(k):
    k.fill(NIGHT)
    g = 0.15 + 1.0 * k.ramp(k.t, 0.3, 1.6, "out")
    with k.layer(1.0):
        ionie(k, 540, 860, 300, glow=g)


def curve(k):
    k.fill(NIGHT)
    with k.layer(1.0):
        pts = day_curve(k, 120, 760, 840, 480, peak=0.22, t_draw=(0.1, 2.4))
        if k.t > 1.0:
            px, py = pts[int(0.22 * 60)]
            with k.fade(k.ramp(k.t, 1.0, 1.4)):
                k.text("peak", px, py - 50, size=50, color=SODIUM, font="label")
        if k.t > 1.8:
            dx, dy = pts[int(0.55 * 60)]
            with k.fade(k.ramp(k.t, 1.8, 2.2)):
                k.text("dip", dx, dy - 40, size=50, color="#C9B48E", font="label")


def yours(k):
    k.fill(NIGHT)
    with k.layer(1.0):
        u = k.ramp(k.t, 0.2, 1.4, "inout")
        peak = 0.22 + 0.33 * u
        pts = day_curve(k, 120, 960, 840, 380, peak=peak, t_draw=(-1, 0))
        px, py = pts[int(peak * 60)]
        ionie(k, px, py - 150 - 10 * math.sin(k.t * 4), 240, glow=0.6 + 0.5 * u)


def end(k):
    signoff(k, glow=1.0)
