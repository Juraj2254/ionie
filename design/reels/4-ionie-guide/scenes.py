"""ionie #4 — the guide. The bee walks a new user through the app, screen by screen.

Story: you plan by the clock, your energy doesn't. ionie buzzes twice a day, you tap two numbers and
name one task; the week fills cell by cell, and then (the turn) your slot lights up. Ends on the
question that opens every check-in, so the loop leads back to the start.

The phones show the real mockups from design/ux/mockups/ (iPhone 18 Pro bezel). Every screen enters
through its skeleton (K1-K3): ionie never shows a spinner.
"""
import math
import os
import sys

import skia

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from ionie_common import (BARIUM, CARBON, GLOW, LATTE, NIGHT, POTASSIUM, SODIUM, XENON,  # noqa: E402
                          bee)

MOCKUPS = os.path.join(HERE, "..", "..", "ux", "mockups")
_IMG = {}


def img(name):
    if name not in _IMG:
        _IMG[name] = skia.Image.open(os.path.join(MOCKUPS, name + ".png"))
    return _IMG[name]


PH_H = 1060                     # phone height on screen; the framed mockup is 1318 x 2717
PH_W = PH_H * 1318 / 2717


def phone(k, cx, top, name, alpha=1.0, rot=0.0, under=None, mix=0.0):
    """A framed mockup centred on cx. under/mix: cross-fade from a skeleton (under) into name."""
    with k.at(cx, top + PH_H / 2, rot):
        k.ellipse(0, PH_H / 2 + 26, PH_W * 0.42, 22, "#000000", alpha=0.25 * alpha)
        r = skia.Rect.MakeXYWH(-PH_W / 2, -PH_H / 2, PH_W, PH_H)
        p = skia.Paint(AntiAlias=True)
        if under is not None and mix < 1:
            p.setAlphaf(alpha)
            k.g.drawImageRect(img(under), r, skia.SamplingOptions(skia.FilterMode.kLinear), p)
        p.setAlphaf(alpha * (mix if under is not None else 1.0))
        k.g.drawImageRect(img(name), r, skia.SamplingOptions(skia.FilterMode.kLinear), p)
    k.subject(cx - PH_W / 2, top, PH_W, PH_H, "phone")


def on_phone(cx, top, u, v):
    """A point on the phone image (u, v in 0..1 of the framed mockup) in frame coordinates."""
    return cx - PH_W / 2 + u * PH_W, top + v * PH_H


def tap(k, x, y, t0, color=CARBON):
    """A finger tap: a dot that lands and a ring that spreads."""
    u = (k.t - t0) / 0.5
    if 0 <= u <= 1:
        k.circle(x, y, 34 * (1 - 0.3 * u), color, alpha=0.35 * (1 - u))
        k.circle(x, y, 30 + 70 * u, color, alpha=0.0, stroke=6)
        k.circle(x, y, 30 + 70 * u, LATTE, alpha=0.9 * (1 - u), stroke=8)


def honey_bg(k, color="#2A1C10", alpha=0.55, drift=0.0):
    """A field of soft hexagons behind everything."""
    k.fill(NIGHT)
    with k.layer(0.3):
        R = 92
        for row in range(-2, 16):
            for col in range(-2, 9):
                cx = col * R * 1.75 + (row % 2) * R * 0.875 + drift * k.T * 10
                cy = row * R * 1.5
                pts = [(cx + R * 0.92 * math.cos(math.radians(60 * i - 30)),
                        cy + R * 0.92 * math.sin(math.radians(60 * i - 30))) for i in range(6)]
                k.poly(pts, color, alpha=alpha)


def hover(k, amp=14, speed=2.0, key=0):
    return math.sin(k.T * speed + key) * amp


# ------------------------------------------------------------------ shots

def hello(k):
    """Hook: ionie flies in fast from the right and waves (wings blur), glow up."""
    honey_bg(k)
    with k.layer(1.0):
        arrive = k.ramp(k.t, 0.0, 0.7, "back")
        x = k.lerp(1400, 540, arrive)
        y = 760 + hover(k, 18)
        bee(k, x, y, 520, mood="talk" if k.t > 0.7 else "happy", glow=0.6 + 0.4 * arrive, flap=1.0,
            rot=k.lerp(-20, -6, arrive) + math.sin(k.t * 3) * 3, talking=k.t > 0.7, key=1)


def clocks(k):
    """The clock spins its hours; ionie droops beside it, sleepy in the afternoon dip."""
    honey_bg(k, alpha=0.35)
    with k.layer(1.0):
        cx, cy, r = 370, 700, 260
        k.circle(cx, cy, r + 18, "#2A1C10")
        k.circle(cx, cy, r, LATTE)
        for h in range(12):
            a = math.radians(h * 30)
            k.line(cx + math.sin(a) * r * 0.82, cy - math.cos(a) * r * 0.82,
                   cx + math.sin(a) * r * 0.92, cy - math.cos(a) * r * 0.92, CARBON, width=10)
        spin = k.T * 220
        a1, a2 = math.radians(spin), math.radians(spin / 12)
        k.line(cx, cy, cx + math.sin(a1) * r * 0.75, cy - math.cos(a1) * r * 0.75, CARBON, width=12)
        k.line(cx, cy, cx + math.sin(a2) * r * 0.5, cy - math.cos(a2) * r * 0.5, SODIUM, width=18)
        k.circle(cx, cy, 18, CARBON)
        droop = k.ramp(k.t, 0.6, 1.8, "inout")
        bee(k, 800, 820 + 80 * droop + hover(k, 8, 1.2), 300, mood="sleepy" if droop > 0.5 else "calm",
            color=GLOW[3], glow=0.15, flap=0.3, rot=12 * droop, facing=-1, talking=True, key=2)


def buzz(k):
    """Lock screen at 10:00: ionie bumps the phone, it shakes, the nudge arrives."""
    honey_bg(k, alpha=0.4)
    top = 150
    shake = math.sin(k.t * 60) * 10 * (k.ramp(k.t, 0.8, 0.9) - k.ramp(k.t, 1.3, 1.6))
    with k.layer(1.0):
        phone(k, 540 + shake, top, "B1-reminder", rot=shake * 0.2)
        fly = k.ramp(k.t, 0.0, 0.85, "in")
        bx = k.lerp(-200, 250, fly) - 30 * k.ramp(k.t, 0.85, 1.2, "out")
        bee(k, bx, 380 + hover(k, 12, 3), 260, mood="talk", glow=0.7, flap=1.0, rot=10, talking=True, key=3)


def checkin(k):
    """Skeleton K1 pulses, the check-in appears, two taps: mind 6, body 4. ionie peeks from the right."""
    honey_bg(k, alpha=0.4)
    top, cx = 140, 480
    mix = k.ramp(k.t, 0.35, 0.75)
    with k.layer(1.0):
        phone(k, cx, top, "B2-check-in", under="K1-loading-check-in", mix=mix)
        tap(k, *on_phone(cx, top, 0.706, 0.397), 1.0)
        tap(k, *on_phone(cx, top, 0.50, 0.559), 1.7)
        peek = k.ramp(k.t, 0.5, 1.1, "back")
        bee(k, k.lerp(1260, 930, peek), 560 + hover(k, 6, 2), 300, mood="wink" if k.t > 2.2 else "calm",
            glow=0.4, flap=0.2, facing=-1, rot=-18, look=(-1, 0.3), talking=True, key=4)


def task(k):
    """Today's task: typing, then ionie peeks in from the left edge of the frame."""
    honey_bg(k, alpha=0.4)
    top, cx = 140, 600
    with k.layer(1.0):
        phone(k, cx, top, "B4-today-s-task")
        fx, fy = on_phone(cx, top, 0.5, 0.431)
        typed = int(k.ramp(k.t, 0.3, 1.6, "linear") * 20)
        if typed < 20:  # cover the field text until it's "typed"
            k.rect(fx - PH_W * 0.36 + typed * PH_W * 0.018, fy - 24, PH_W * 0.66 - typed * PH_W * 0.018, 48, "#FFFFFF")
        tap(k, *on_phone(cx, top, 0.5, 0.79), 2.2, BARIUM)
        peek = k.ramp(k.t, 0.4, 1.0, "back")
        bee(k, k.lerp(-180, 150, peek), 820 + hover(k, 8), 280, mood="talk", glow=0.4, flap=0.2, rot=18,
            look=(1, 0), talking=True, key=5)


def comb(k):
    """The week fills cell by cell; ionie hops from cell to cell."""
    k.fill(NIGHT)
    R = 78                              # flat-top hexagons in a honeycomb: 7 day columns, morning over afternoon
    vals = [[6, 5, 4, 3, 5, 6, 5], [4, 3, 3, 4, 5, 4, 3]]
    COL = R * 0.9 * 1.5 + 6
    ROW = R * 0.9 * math.sqrt(3) + 6
    X0 = 540 - 3 * COL - 40
    cells = []
    for d in range(7):
        for r in range(2):
            cx = X0 + d * COL
            cy = 600 + r * ROW + (d % 2) * ROW / 2
            cells.append((d * 2 + r, cx, cy, vals[r][d]))
    with k.layer(1.0):
        n = k.ramp(k.t, 0.1, 2.6, "linear") * len(cells)
        for i, cx, cy, v in cells:
            pts = [(cx + R * 0.9 * math.cos(math.radians(60 * a)), cy + R * 0.9 * math.sin(math.radians(60 * a)))
                   for a in range(6)]
            k.poly(pts, "#2A1C10")
            if i < n:
                grow = min(1.0, n - i)
                pts2 = [(cx + R * 0.84 * grow * math.cos(math.radians(60 * a)),
                         cy + R * 0.84 * grow * math.sin(math.radians(60 * a))) for a in range(6)]
                k.poly(pts2, GLOW[v - 1])
                if grow >= 1:
                    k.text(str(v), cx, cy + 20, size=56, color=CARBON, font="title")
        for d, lbl in enumerate("MTWTFSS"):
            k.text(lbl, X0 + d * COL, 1010, size=48, color=LATTE, font="label", alpha=0.7)
        idx = min(len(cells) - 1, int(n))
        _, hx, hy, _ = cells[idx]
        hop = abs(math.sin((n % 1) * math.pi)) * 70
        bee(k, hx, hy - 110 - hop, 200, mood="happy", glow=0.5, flap=0.8, talking=False, key=6)


def slot(k):
    """The turn: skeleton K2, a flash, the slot appears; ionie lights up."""
    honey_bg(k, color="#24330F", alpha=0.35)
    top, cx = 140, 540
    mix = k.ramp(k.t, 0.55, 0.7)
    with k.layer(1.0):
        if k.t > 0.55:
            k.glow(cx, 600, 700, BARIUM, strength=0.6 * k.ramp(k.t, 0.55, 1.2, "out"))
        phone(k, cx, top, "B5-recommended-slot", under="K2-loading-slot", mix=mix)
        pop = k.ramp(k.t, 0.6, 1.1, "back")
        bee(k, 820, 470 - 60 * pop + hover(k, 10, 3), 150 + 110 * pop, mood="happy" if pop > 0.5 else "calm",
            glow=0.3 + 0.9 * pop, color=GLOW[6], flap=1.0, rot=-10, facing=-1, key=7)


def slotclose(k):
    """Close on the slot card and the day strip; ionie points at nine to twelve."""
    honey_bg(k, color="#24330F", alpha=0.35)
    with k.layer(1.0):
        # draw the phone big so the card fills the frame
        with k.clip_rect(-300, -300, 1680, 1480), k.at(540, 600, 0, 1.0):
            S = 1.9
            w, h = PH_W * S, PH_H * S
            r = skia.Rect.MakeXYWH(-w / 2, -h * 0.55, w, h)
            k.g.drawImageRect(img("B5-recommended-slot"), r, skia.SamplingOptions(skia.FilterMode.kLinear),
                              skia.Paint(AntiAlias=True))
        k.subject(140, 300, 800, 700, "slot")
        bx = 880 + hover(k, 10, 2)
        bee(k, bx, 1000 + hover(k, 8, 2.4), 240, mood="talk", glow=0.8, color=GLOW[6], flap=0.6, facing=-1,
            rot=-14, look=(-1, -0.5), talking=True, key=8)


def calm(k):
    """No streaks, no guilt: ionie rests on one glowing hexagon, breathing slowly."""
    k.fill(NIGHT)
    with k.layer(1.0):
        cx, cy, R = 540, 900, 230
        k.glow(cx, cy, 420, SODIUM, strength=0.35)
        pts = [(cx + R * math.cos(math.radians(60 * a - 30)), cy + R * math.sin(math.radians(60 * a - 30)))
               for a in range(6)]
        k.poly(pts, GLOW[4])
        breathe = math.sin(k.T * 1.6) * 6
        bee(k, cx, cy - R - 60 + breathe, 360, mood="talk", glow=0.5, flap=0.0, talking=True, key=9)
        for i, lbl in enumerate(["streaks", "guilt"]):
            u = k.ramp(k.t, 0.2 + 0.5 * i, 0.6 + 0.5 * i, "out")
            with k.fade(u):
                x = 250 + 580 * i
                k.text(lbl, x, 440, size=70, color=LATTE, font="label")
                k.line(x - 130, 418, x - 130 + 260 * u, 418, "#D93A31", width=10)


def ask(k):
    """The loop: ionie asks; the seven glow dots light one by one under it."""
    honey_bg(k, alpha=0.5)
    with k.layer(1.0):
        bee(k, 540, 620 + hover(k, 12), 460, mood="talk", glow=0.9, flap=0.6, talking=True, key=10)
        for i in range(7):
            u = k.ramp(k.t, 0.3 + 0.18 * i, 0.5 + 0.18 * i, "back")
            x = 540 + (i - 3) * 132
            k.circle(x, 1030, 58 * u, GLOW[i])
            if u > 0.6:
                k.text(str(i + 1), x, 1053, size=60, color=CARBON, font="title")
