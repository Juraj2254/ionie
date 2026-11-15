"""ionie #2 — The rover that planned by power. Opportunity: built for 90 days, it lasted almost 15 years."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from ionie_common import (LATTE, NIGHT, SODIUM, day_curve, ionie, meter, rover, signoff)  # noqa: E402

DUST = "#B5643A"
SKY_DAY = ["#3A1E12", "#7A3E22", "#C98A5A"]
GROUND_Y = 1300


def mars_ground(k, y=GROUND_Y, dark=0.0):
    k.rect(-300, y, 1680, 1200, "#8E4A2A")
    k.ellipse(300, y + 120, 260, 40, "#7A3E22", alpha=0.6)
    k.ellipse(820, y + 260, 320, 50, "#7A3E22", alpha=0.6)
    if dark > 0:
        k.rect(-300, y, 1680, 1200, "#1A0E08", alpha=dark)


def sky(k, haze=0.0, sun=1.0):
    k.gradient(-300, -300, 1680, 2520, SKY_DAY)
    if sun > 0:
        k.glow(830, 720, 260, "#FFE9C2", strength=0.7 * sun)
        k.circle(830, 720, 46, "#FFF1D6", alpha=sun)
    if haze > 0:
        k.rect(-300, -300, 1680, 2520, DUST, alpha=0.75 * haze)


def landing(k):
    sky(k)
    with k.layer(0.6):
        k.ridges(y=1180, layers=2, colors=["#6E3A22", "#7E4428"], height=140)
    with k.layer(1.0):
        mars_ground(k)
        rover(k, 420 + 40 * k.ramp(k.t, 0, 2.6), GROUND_Y, 1.0, power=1.0)


def counter(k):
    k.fill(NIGHT)
    with k.layer(1.0):
        k.text("planned", 540, 640, size=60, color="#C9B48E", font="label")
        k.text("90", 540, 820, size=200, color=LATTE, font="title")
        k.strike(380, 760, 700, t0=0.6) if hasattr(k, "strike") else None
        k.text("lasted", 540, 1000, size=60, color="#C9B48E", font="label")
        k.counter(540, 1220, 90, 5352, t0=0.8, t1=2.4, size=220)
        k.text("Martian days", 540, 1330, size=64, color=SODIUM, font="label")


def panels(k):
    sky(k, sun=1.0)
    with k.layer(0.5):
        k.rays(830, 720)
    with k.layer(1.0):
        mars_ground(k, 1500)
        # close: the deck big in frame
        rover(k, 520, 1500, 1.9, power=0.6 + 0.4 * k.ramp(k.t, 0.2, 1.4))


def good_day(k):
    k.fill(NIGHT)
    with k.layer(1.0):
        k.icon("sun", 540, 720, size=180, color=SODIUM, t0=0.0)
        meter(k, 240, 920, 560, 180, 0.94 * k.ramp(k.t, 0.2, 1.4, "out"), f"{round(900 * k.ramp(k.t, 0.2, 1.4, 'out'))} Wh")


def storm(k):
    haze = k.ramp(k.t, 0.2, 1.6)
    sky(k, haze=haze, sun=1 - haze)
    with k.layer(1.0):
        mars_ground(k, dark=0.4 * haze)
        rover(k, 540, GROUND_Y, 1.0, power=1 - 0.8 * haze, dust=haze)
    with k.layer(1.3):
        for i in range(70):
            x = (i * 157 + k.T * 900) % 1600 - 260
            y = 300 + (i * 97) % 1200
            k.line(x, y, x + 60, y + 8, "#E0A070", width=4, alpha=0.5 * haze)
    with k.layer(1.1):
        frac = 0.94 - 0.8 * haze
        meter(k, 300, 620, 480, 130, frac, f"{round(900 - (900 - 128) * haze)} Wh")


def rest(k):
    sky(k, haze=1.0, sun=0.0)
    with k.layer(1.0):
        mars_ground(k, 1560, dark=0.5)
        rover(k, 380, 1560, 2.0, power=0.15 + 0.05 * math.sin(k.t * 3), dust=1.0)
        for i in range(3):
            u = (k.t * 0.6 + i / 3) % 1
            k.text("z", 720 + u * 120, 820 - u * 260, size=60 + 30 * i, color=LATTE, font="title", alpha=1 - u)


def wind(k):
    clean = k.ramp(k.t, 0.5, 1.6, "out")
    sky(k, haze=1 - clean, sun=clean)
    with k.layer(1.0):
        mars_ground(k, 1180)
        rover(k, 700, 1180, 0.75, power=0.2 + 0.8 * clean, dust=1 - clean)
    with k.layer(1.3):
        for i in range(5):
            u = k.ramp(k.t, 0.2 + i * 0.08, 1.4 + i * 0.08, "linear")
            x = -200 + u * 1500
            k.poly([(x + j * 60, 980 + i * 40 + 20 * math.sin(j + k.t * 6)) for j in range(6)],
                   "#F2D6B0", stroke=8, closed=False, smooth=True)


def turn(k):
    k.fill(NIGHT)
    u = k.ramp(k.t, 0.4, 1.4, "inout")
    with k.layer(1.0):
        with k.fade(1 - u):
            rover(k, 540, 1180, 1.0, power=1.0)
        with k.fade(u):
            ionie(k, 540, 900, 300, glow=1.0)


def yours(k):
    k.fill(NIGHT)
    with k.layer(1.0):
        pts = day_curve(k, 120, 900, 840, 420, peak=0.42, t_draw=(0.0, 1.6))
        if k.t > 1.2:
            px, py = pts[int(0.42 * 60)]
            with k.fade(k.ramp(k.t, 1.2, 1.6)):
                ionie(k, px, py - 150, 240, glow=1.0)


def end(k):
    signoff(k, glow=1.0)
