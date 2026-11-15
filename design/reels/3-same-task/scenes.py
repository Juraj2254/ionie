"""ionie #3 — Same task, different hour. Peak, dip, recovery — and for some people it runs the other way."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from ionie_common import (BARIUM, LATTE, NIGHT, POTASSIUM, REGOLITH, SODIUM, XENON,  # noqa: E402
                          day_curve, ionie, signoff)

FLOOR = 1420
SEAT = 1190


def room(k, sky, sun=None, moon=None, lamp=0.0, wall="#3B2817", window_x=560):
    """A study room: wall, window with the time of day outside, desk, chair."""
    k.fill(wall)
    with k.layer(0.6):
        wx, wy, ww, wh = window_x, 420, 320, 420
        k.gradient(wx, wy, ww, wh, sky)
        if sun:
            k.glow(wx + sun[0], wy + sun[1], 160, "#FFE9C2", strength=0.6)
            k.circle(wx + sun[0], wy + sun[1], 40, "#FFF1D6")
        if moon:
            k.circle(wx + moon[0], wy + moon[1], 34, LATTE)
            for i in range(8):
                k.circle(wx + (i * 53) % ww, wy + (i * 97) % (wh - 60) + 20, 3, LATTE, alpha=0.8)
        k.rect(wx - 14, wy - 14, ww + 28, wh + 28, "#2A1C10", stroke=18)
        k.line(wx + ww / 2, wy, wx + ww / 2, wy + wh, "#2A1C10", width=12)
    with k.layer(1.0):
        k.rect(-300, FLOOR, 1680, 900, "#2A1C10")
        if lamp > 0:
            k.glow(250, 980, 420, SODIUM, strength=0.45 * lamp)
            k.poly([(205, 880), (295, 880), (275, 830), (225, 830)], SODIUM)
            k.rect(246, 880, 8, 160, "#5A4630")
        # desk
        k.rect(80, 1040, 620, 34, "#6E5B40", r=6)
        k.rect(110, 1074, 26, FLOOR - 1074, "#5A4630")
        k.rect(644, 1074, 26, FLOOR - 1074, "#5A4630")
        # laptop
        k.poly([(330, 1040), (520, 1040), (540, 860), (350, 860)], "#9A8A70")
        k.poly([(342, 1028), (510, 1028), (528, 872), (360, 872)], "#C9D8F0")
        # chair
        k.rect(700, SEAT, 170, 26, "#5A4630", r=6)
        k.rect(840, SEAT - 260, 26, 286, "#5A4630", r=6)
        k.rect(710, SEAT + 26, 20, FLOOR - SEAT - 26, "#4A3A28")
        k.rect(840, SEAT + 26, 20, FLOOR - SEAT - 26, "#4A3A28")


def clock_badge(k, text, color):
    k.rect(90, 660, 280, 104, "#140D06", r=24, alpha=0.85)
    k.text(text, 230, 735, size=64, color=color, font="title")


def slump(k):
    room(k, ["#C98A5A", "#E8B482", "#F2D3A8"], sun=(230, 120))
    with k.layer(1.0):
        k.person("mia", 760, SEAT, 560, pose="sit", facing=-1, emotion="sad")
        clock_badge(k, "3 pm", LATTE)


def morning(k):
    room(k, ["#6FA8DC", "#A9CBEA", "#E2EEF8"], sun=(80, 330), window_x=120, wall="#4A3420")
    with k.layer(1.0):
        k.person("mia", 760, SEAT, 560, pose="sit", facing=-1,
                 emotion="determined", gaze=(440, 950))
        clock_badge(k, "10 am", SODIUM)
    with k.layer(1.1):
        # focused work: bars filling on the screen
        for i in range(4):
            w = 120 * k.ramp(k.t, 0.3 + i * 0.35, 0.8 + i * 0.35, "out")
            k.rect(370, 900 + i * 30, w, 14, XENON, r=4)


def dip(k):
    room(k, ["#C98A5A", "#E8B482", "#F2D3A8"], sun=(230, 160))
    with k.layer(1.0):
        k.person("mia", 760, SEAT, 560, pose="sit", facing=-1, emotion="worried")
        clock_badge(k, "2 pm", REGOLITH)
    with k.layer(1.1):
        # easy tasks: three small check marks
        for i in range(3):
            if k.t > 0.6 + i * 0.5:
                k.icon("check", 400 + i * 60, 940, size=50, color=BARIUM, t0=0.6 + i * 0.5)


def recovery(k):
    room(k, ["#5B3A6E", "#C76B6B", "#F0A35E"], sun=(160, 380), lamp=0.6, window_x=120)
    with k.layer(1.0):
        k.person("mia", 760, SEAT, 560, pose="sit", facing=-1, emotion="happy", gaze=(760, 620))
        clock_badge(k, "6 pm", POTASSIUM)
    with k.layer(1.2):
        if k.t > 0.6:
            k.icon("bulb", 790, 560, size=150, color=SODIUM, t0=0.6)


def night(k):
    room(k, ["#0B1030", "#141A3C", "#1C2456"], moon=(220, 90), lamp=1.0, wall="#24180C", window_x=120)
    with k.layer(1.0):
        k.person("mia", 780, FLOOR, 600, pose=[["stand", 0], ["cheer", 0.7]], facing=-1, emotion="happy")
        clock_badge(k, "10 pm", SODIUM)
    with k.layer(1.1):
        for i in range(4):
            w = 120 * k.ramp(k.t, 0.3 + i * 0.3, 0.7 + i * 0.3, "out")
            k.rect(370, 900 + i * 30, w, 14, SODIUM, r=4)


def yours(k):
    k.fill(NIGHT)
    with k.layer(1.0):
        u = k.ramp(k.t, 0.2, 1.4, "inout")
        peak = 0.22 + 0.5 * u
        pts = day_curve(k, 120, 960, 840, 380, peak=min(peak, 0.72), t_draw=(-1, 0))
        px, py = pts[int(min(peak, 0.72) * 60)]
        ionie(k, px, py - 150 - 10 * math.sin(k.t * 4), 240, glow=0.6 + 0.5 * u)


def end(k):
    signoff(k, glow=1.0)
