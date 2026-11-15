"""ionie survey intro, 16:9 (1920 x 1080), English, voiced. Mars rovers plan by energy; we plan by the clock.
Drawn with the same helpers as the reels (ionie_common); render16x9.py sets the frame size.
Shot lengths come from the voiceover, so animations are timed by fractions of k.dur.
Captions sit at the bottom (centre line y = 985): keep subjects between y = 110 and y = 900."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from ionie_common import (BARIUM, LATTE, NIGHT, POTASSIUM, REGOLITH, SODIUM, XENON,  # noqa: E402
                          burner, day_curve, flame, ionie, meter, rover)

W, H = 1920, 1080
DUST = "#B5643A"
SKY_DAY = ["#3A1E12", "#7A3E22", "#C98A5A"]
GLOW = ["#FFF4D6", "#FFE9A8", "#FFDC75", "#FFCD47", "#FFC229", "#FFB81C", "#FFB81C"]
PALE = "#9FC2FF"
MUTED = "#C9B48E"
PANEL = "#2A1C10"


def _mix(a, b, u):
    a = a.lstrip("#"); b = b.lstrip("#")
    ca = [int(a[i:i + 2], 16) for i in (0, 2, 4)]
    cb = [int(b[i:i + 2], 16) for i in (0, 2, 4)]
    return "#" + "".join(f"{round(x + (y - x) * u):02x}" for x, y in zip(ca, cb))


def at(k, frac):
    """Shot time at a fraction of the shot."""
    return frac * k.dur


# ---------------------------------------------------------------- Mars

def mars_sky(k, haze=0.0, sun=1.0, sun_xy=(1500, 260)):
    k.gradient(-300, -300, W + 600, H + 600, SKY_DAY)
    if sun > 0:
        k.glow(*sun_xy, 240, "#FFE9C2", strength=0.7 * sun)
        k.circle(*sun_xy, 44, "#FFF1D6", alpha=sun)
    if haze > 0:
        k.rect(-300, -300, W + 600, H + 600, DUST, alpha=0.78 * haze)


def mars_ground(k, y=820, dark=0.0):
    k.rect(-300, y, W + 600, 700, "#8E4A2A")
    for i in range(8):
        k.ellipse(120 + i * 260, y + 60 + (i % 3) * 50, 120 + (i % 2) * 60, 18, "#7A3E22", alpha=0.6)
    if dark > 0:
        k.rect(-300, y, W + 600, 700, "#1A0E08", alpha=dark)


def landing(k):
    """An airbag cluster bounces in and settles; the rover rolls out of it."""
    mars_sky(k)
    with k.layer(0.6):
        k.ridges(y=760, layers=2, colors=["#6E3A22", "#7E4428"], height=120)
    split = at(k, 0.55)
    with k.layer(1.0):
        mars_ground(k)
        if k.t < split + 0.4:
            u = min(1.0, k.t / split)
            x = -200 + 1160 * (1 - (1 - u) ** 2)
            bounce = abs(math.sin(u * math.pi * 3.5)) * 360 * (1 - u) ** 1.6
            y = 740 - bounce
            with k.fade(1 - k.ramp(k.t, split, split + 0.4)):
                for dx, dy, r in ((0, 0, 70), (-60, 30, 56), (60, 30, 56), (0, -55, 52), (-45, -40, 44), (45, -40, 44)):
                    k.circle(x + dx, y + dy, r, "#E9DCC2")
                    k.circle(x + dx - r * 0.3, y + dy - r * 0.3, r * 0.25, "#FFFFFF", alpha=0.5)
            k.subject(x - 130, y - 100, 260, 200, "airbags")
        if k.t > split:
            with k.fade(k.ramp(k.t, split, split + 0.4)):
                rover(k, 960 + 140 * k.ramp(k.t, split + 0.3, k.dur, "out"), 820, 1.0, power=1.0)
    with k.layer(1.1), k.fade(k.ramp(k.t, 0.3, 0.8)):
        k.text("2004", 220, 210, size=96, color=LATTE, font="title")


def counter(k):
    k.fill(NIGHT)
    with k.layer(1.0):
        k.text("built for", 560, 330, size=56, color=MUTED, font="label")
        k.text("90", 560, 560, size=230, color=LATTE, font="title")
        k.text("days", 560, 650, size=56, color=MUTED, font="label")
        if k.t > 0.5:
            k.strike(430, 500, 690, t0=0.5)
        k.text("lasted", 1360, 330, size=56, color=MUTED, font="label")
        k.counter(1360, 560, 90, 5352, t0=0.4, t1=at(k, 0.8), size=230)
        k.text("Martian days · almost 15 years", 1360, 650, size=56, color=SODIUM, font="label")
    k.subject(400, 380, 1120, 300, "numbers")


def panels(k):
    mars_sky(k, sun=1.0)
    with k.layer(0.5):
        k.rays(1500, 260)
    with k.layer(1.0):
        mars_ground(k, 900)
        rover(k, 760, 900, 1.6, power=0.5 + 0.5 * k.ramp(k.t, 0.2, at(k, 0.8)))


def goodday(k):
    k.fill(NIGHT)
    v = k.ramp(k.t, 0.2, at(k, 0.75), "out")
    with k.layer(1.0):
        k.icon("sun", 520, 470, size=220, color=SODIUM, t0=0.0)
        meter(k, 820, 380, 720, 190, 0.94 * v, f"≈ {round(900 * v)} Wh a day")


def storm(k):
    haze = k.ramp(k.t, 0.3, at(k, 0.6))
    mars_sky(k, haze=haze, sun=1 - haze)
    with k.layer(1.0):
        mars_ground(k, dark=0.4 * haze)
        rover(k, 520, 820, 1.0, power=1 - 0.85 * haze, dust=haze)
    with k.layer(1.3):
        for i in range(90):
            x = (i * 157 + k.T * 1100) % (W + 400) - 200
            y = 80 + (i * 97) % 820
            k.line(x, y, x + 70, y + 8, "#E0A070", width=4, alpha=0.5 * haze)
    with k.layer(1.1):
        meter(k, 1080, 300, 600, 160, 0.94 - 0.8 * haze, f"≈ {round(900 - (900 - 128) * haze)} Wh a day")


def plan(k):
    """The team's routine: 1, check the energy; 2, plan the day."""
    k.fill(NIGHT)
    c1 = k.ramp(k.t, 0.2, 0.7, "back")
    c2 = k.ramp(k.t, at(k, 0.45), at(k, 0.45) + 0.5, "back")
    with k.layer(1.0):
        with k.fade(c1):
            k.rect(250, 230, 600, 560, PANEL, r=40)
            k.text("1 · check the energy", 550, 320, size=50, color=SODIUM, font="title")
            meter(k, 350, 420, 400, 120, 0.25 + 0.6 * (0.5 + 0.5 * math.sin(k.t * 1.3)), "")
            k.icon("check", 550, 690, size=110, color=BARIUM, t0=1.0)
        if k.t > at(k, 0.35):
            k.arrow(890, 510, 1030, 510, t0=at(k, 0.35), t1=at(k, 0.35) + 0.4, color=SODIUM)
        with k.fade(c2):
            k.rect(1070, 230, 600, 560, PANEL, r=40)
            k.text("2 · plan the day", 1370, 320, size=50, color=SODIUM, font="title")
            for j, w in enumerate((420, 340, 380)):
                u = k.ramp(k.t, at(k, 0.55) + j * 0.35, at(k, 0.55) + j * 0.35 + 0.4, "out")
                k.rect(1160, 420 + j * 110, w * u, 50, LATTE, r=25, alpha=0.9)
    k.subject(250, 230, 1420, 560, "plan")


def days(k):
    """Split screen: a strong day (drive) and a weak day (rest)."""
    k.fill(NIGHT)
    with k.clip_rect(-200, -200, 960 + 200, H + 400):
        mars_sky(k, sun=1.0, sun_xy=(820, 330))
        mars_ground(k, 760)
        x = 200 + 360 * k.ramp(k.t, 0.2, k.dur, "inout")
        for i in range(int((x - 200) / 40)):
            k.rect(130 + i * 40, 772, 22, 8, "#6E3A22")
        rover(k, x, 760, 0.85, power=1.0)
        k.text("strong day: drive", 480, 180, size=64, color=LATTE, font="title")
    with k.clip_rect(960, -200, 960 + 200, H + 400):
        mars_sky(k, haze=1.0, sun=0.0)
        mars_ground(k, 760, dark=0.45)
        rover(k, 1440, 760, 0.85, power=0.15, dust=1.0)
        for i in range(3):
            u = (k.t * 0.6 + i / 3) % 1
            k.text("z", 1600 + u * 100, 520 - u * 200, size=50 + 24 * i, color=LATTE, font="title", alpha=1 - u)
        k.text("weak day: rest", 1440, 180, size=64, color=LATTE, font="title")
    k.rect(956, -200, 8, H + 400, NIGHT)


# ---------------------------------------------------------------- us

def turn(k):
    """The rover fades; a person looks up at the wall clock."""
    k.fill(NIGHT)
    u = k.ramp(k.t, 0.2, 1.0, "inout")
    with k.layer(1.0):
        with k.fade(1 - u):
            rover(k, 960, 760, 1.0, power=1.0)
        with k.fade(u):
            k.rect(-300, 820, W + 600, 400, PANEL)
            k.clock(1250, 380, 190, 8.9, 9.0, 0, 1)
            k.person("luka", 720, 820, 520, pose=[["stand", 0], ["look-up", 0.8]], view="side",
                     facing=1, gaze=(1250, 380), emotion="neutral")


def clock(k):
    k.fill(NIGHT)
    with k.layer(1.0):
        k.clock(620, 480, 300, 9, 15, 0.1, at(k, 0.85))
        # the day as a column of hour blocks; the big task drops into 15:00
        for i, h in enumerate(range(9, 18)):
            y = 160 + i * 74
            k.rect(1120, y, 520, 60, PANEL, r=16)
            k.text(f"{h}:00", 1170, y + 42, size=34, color=REGOLITH, font="label")
        drop = k.ramp(k.t, at(k, 0.4), at(k, 0.75), "in")
        y15 = 160 + 6 * 74
        ty = -120 + (y15 + 120) * drop
        k.rect(1250, ty, 380, 60, SODIUM, r=16)
        k.text("hardest task", 1440, ty + 42, size=36, color=NIGHT, font="title")
    k.subject(320, 180, 1320, 660, "clock")


def dip(k):
    k.fill(NIGHT)
    x0, y0, w, h = 260, 260, 1400, 440
    with k.layer(1.0):
        pts = day_curve(k, x0, y0, w, h, peak=0.2, t_draw=(0.0, at(k, 0.35)), labels=False)
        for u, lab in ((0.0, "8:00"), (0.5, "15:00"), (1.0, "22:00")):
            k.text(lab, x0 + u * w, y0 + h + 60, size=40, color=REGOLITH, font="label")
        land = k.ramp(k.t, at(k, 0.3), at(k, 0.45), "in")
        px, py = pts[int(0.5 * 60)]
        if land > 0:
            k.rect(px - 150, py - 70 - (1 - land) * 500, 300, 60, SODIUM, r=16)
            k.text("hardest task", px, py - 28 - (1 - land) * 500, size=36, color=NIGHT, font="title")
        if k.t > at(k, 0.5):
            with k.fade(k.ramp(k.t, at(k, 0.5), at(k, 0.6))):
                k.text("most people's low point", px, py + 120, size=44, color=MUTED, font="label")
    k.subject(x0, y0, w, h, "curve")


def levels(k):
    """Seven glow levels rise; ionie hops up them, brighter each step."""
    k.fill(NIGHT)
    x0, step_w, base = 300, 190, 820
    with k.layer(1.0):
        for i in range(7):
            u = k.ramp(k.t, 0.1 + i * 0.12, 0.4 + i * 0.12, "back")
            hgt = 40 + i * 70
            k.rect(x0 + i * step_w, base - hgt * u, step_w - 18, hgt * u, GLOW[i], r=14)
        hop = min(6.0, max(0.0, (k.t - 0.6) / max(0.2, (k.dur - 1.0) / 7)))
        i = int(hop)
        f = hop - i
        jx = x0 + (i + f) * step_w + (step_w - 18) / 2
        jy = base - (40 + (i + f) * 70) - 110 - math.sin(f * math.pi) * 60
        ionie(k, jx, jy, 160, glow=0.2 + 0.8 * hop / 6)
    k.subject(x0, base - 460, 7 * step_w, 460, "levels")


# ---------------------------------------------------------------- physics

def bohr(k):
    """An energy-level diagram: the electron climbs from level 1 to 3, then falls and lets out light."""
    k.fill(NIGHT)
    ys = (780, 600, 440, 330)
    with k.layer(1.0):
        for n, y in enumerate(ys):
            k.line(560, y, 1360, y, REGOLITH, width=6)
            k.text(f"level {n + 1}", 520, y + 14, size=36, color=REGOLITH, font="label", align="right")
        up = k.ramp(k.t, at(k, 0.25), at(k, 0.45), "back")
        down = k.ramp(k.t, at(k, 0.65), at(k, 0.8), "in")
        y = ys[0] + (ys[2] - ys[0]) * up * (1 - down)
        k.glow(960, y - 22, 60, LATTE, strength=0.6)
        k.circle(960, y - 22, 22, LATTE)
        if up > 0.2 and down < 0.1:
            k.arrow(900, ys[0] - 30, 900, ys[2] + 10, t0=at(k, 0.25), t1=at(k, 0.45), color=XENON)
        if down > 0.5:
            go = k.ramp(k.t, at(k, 0.75), k.dur, "out")
            pts = [(990 + u, y - 22 - u * 0.25 + 18 * math.sin(u / 24 - k.t * 12)) for u in (j / 39 * 560 * go for j in range(40))]
            k.poly(pts, SODIUM, stroke=10, closed=False, smooth=True)
            k.glow(pts[-1][0], pts[-1][1], 70, SODIUM, strength=0.8)
    k.subject(560, 300, 800, 500, "levels")


def atom(k):
    k.fill(NIGHT)
    cx, cy = 760, 500
    radii = (110, 195, 280)
    t = k.t
    with k.layer(1.0):
        for r in radii:
            k.circle(cx, cy, r, REGOLITH, alpha=0.6, stroke=6)
        k.glow(cx, cy, 110, SODIUM, strength=0.5)
        k.circle(cx, cy, 50, SODIUM)
        up = k.ramp(t, 0.2, 0.6, "back")
        down = k.ramp(t, 1.1, 1.5, "in")
        r = radii[0] + (radii[2] - radii[0]) * up * (1 - down)
        a = math.radians(-60 + k.t * 40)
        ex, ey = cx + math.cos(a) * r, cy + math.sin(a) * r
        k.glow(ex, ey, 50, LATTE, strength=0.6)
        k.circle(ex, ey, 22, LATTE)
        go = k.ramp(t, 1.4, 2.6, "out")
        if go > 0:
            length = 900 * go
            pts = [(ex + u, ey - u * 0.2 + 22 * math.sin(u / 26 - k.t * 12)) for u in (i / 39 * length for i in range(40))]
            k.glow(pts[-1][0], pts[-1][1], 90, SODIUM, strength=0.8)
            k.poly(pts, SODIUM, stroke=10, closed=False, smooth=True)
        with k.fade(k.ramp(t, 2.0, 2.6)):
            k.rect(1500, 300, 120, 400, PANEL, r=20)
            k.rect(1500, 470, 120, 22, SODIUM)
            k.text("589 nm", 1560, 760, size=40, color=SODIUM, font="label")
    k.subject(cx - 280, cy - 280, 560, 560, "atom")


def flames2(k):
    k.fill(NIGHT)
    items = [(700, SODIUM, "Na", "sodium"), (1220, POTASSIUM, "K", "potassium")]
    for i, (x, col, sym, label) in enumerate(items):
        on = k.ramp(k.t, 0.15 + i * at(k, 0.4), 0.55 + i * at(k, 0.4), "out")
        with k.layer(0.5):
            if on > 0:
                k.glow(x, 520, 330, col, strength=0.3 * on)
        with k.layer(1.0):
            burner(k, x, 820, 0.95)
            flame(k, x, 820, 220 + 260 * on, _mix(PALE, col, on), key=i + 2)
        with k.layer(1.1), k.fade(on):
            k.text(sym, x + 230, 470, size=110, color=col, font="title")
            k.text(label, x + 230, 530, size=44, color=LATTE, font="label")
        k.subject(x - 100, 360, 200, 460, "flame")


def ions(k):
    """A nerve cell's wall: sodium (yellow) flows in through the gates, potassium (lilac) flows out."""
    k.fill(NIGHT)
    top, bot = 430, 570
    gates = (480, 960, 1440)
    with k.layer(1.0):
        k.rect(-300, top, W + 600, bot - top, "#3B2817")
        for gx in gates:
            k.rect(gx - 40, top - 6, 80, bot - top + 12, NIGHT)
            k.rect(gx - 56, top - 10, 16, bot - top + 20, "#56391F", r=8)
            k.rect(gx + 40, top - 10, 16, bot - top + 20, "#56391F", r=8)
        for i in range(36):
            g = gates[i % 3]
            phase = (k.t * 0.5 + i * 0.137) % 1
            if i % 2 == 0:   # sodium: from above, through a gate, into the cell
                y = 140 + phase * 760
                col = SODIUM
            else:            # potassium: from below, out
                y = 900 - phase * 760
                col = POTASSIUM
            spread = (i % 5 - 2) * 70 * min(1.0, abs(y - 500) / 300)   # funnel into the gate near the wall
            k.circle(g + spread, y, 20, col)
        k.text("Na+", 160, 220, size=70, color=SODIUM, font="title")
        k.text("K+", 1760, 860, size=70, color=POTASSIUM, font="title")
        k.text("a nerve cell's wall", 1700, 400, size=36, color=MUTED, font="label")
    k.subject(300, 140, 1320, 760, "ions")


# ---------------------------------------------------------------- ionie

def name(k):
    k.fill(NIGHT)
    with k.layer(1.0):
        ionie(k, 960, 380, 260, glow=0.3 + 0.7 * k.ramp(k.t, 0.1, 0.8, "out"))
        with k.fade(k.ramp(k.t, 0.4, 0.8, "out")):
            k.text("ion", 960, 790, size=170, color=SODIUM, font="title", align="right")
        with k.fade(k.ramp(k.t, 0.9, 1.3, "out")):
            k.text("ie", 960, 790, size=170, color=LATTE, font="title", align="left")
        with k.fade(k.ramp(k.t, 1.2, 1.6)):
            k.text("ion: a charged particle", 960, 870, size=40, color=MUTED, font="label")


def learn(k):
    """A few short checks a day; ionie learns where the peak is and settles on it."""
    k.fill(NIGHT)
    x0, y0, w, h = 260, 300, 1400, 420
    peak = 0.38
    with k.layer(1.0):
        pts = day_curve(k, x0, y0, w, h, peak=peak, t_draw=(-1, 0), labels=False, color="#3B2817")
        m = max(2, int(len(pts) * k.ramp(k.t, 0.2, at(k, 0.6))))
        k.poly(pts[:m], SODIUM, stroke=14, closed=False, smooth=True)
        for u, lab in ((0.0, "8:00"), (0.5, "15:00"), (1.0, "22:00")):
            k.text(lab, x0 + u * w, y0 + h + 60, size=40, color=REGOLITH, font="label")
        for j, u in enumerate((0.14, 0.57, 0.29, 0.71, 0.43)):   # the checks: pings along the day
            tt = 0.3 + j * at(k, 0.1)
            if k.t > tt:
                cx, cy = pts[int(u * 60)]
                ping = k.ramp(k.t, tt, tt + 0.5, "out")
                k.circle(cx, cy, 14, LATTE)
                k.circle(cx, cy, 14 + 40 * ping, LATTE, alpha=1 - ping, stroke=4)
        settle = k.ramp(k.t, at(k, 0.65), at(k, 0.9), "inout")
        px, py = pts[int(peak * 60)]
        ionie(k, 1560 + (px - 1560) * settle, 200 + (py - 140 - 200) * settle - 8 * math.sin(k.t * 4), 170, glow=0.4 + 0.6 * settle)
    k.subject(x0, y0 - 160, w, h + 160, "curve")


def people(k):
    k.fill(NIGHT)
    with k.layer(0.6):
        k.glow(960, 560, 700, "#3B2817", strength=0.5)
    with k.layer(1.0):
        k.rect(-300, 860, W + 600, 400, PANEL)
        k.person("mia", 560, 860, 560, pose=[["stand", 0], ["wave", 0.6]], view="front", emotion="happy")
        k.person("luka", 960, 860, 600, pose=[["stand", 0], ["cheer", 1.0]], view="front", emotion="happy")
        k.person("ana", 1360, 860, 560, pose=[["stand", 0], ["point", 1.4]], view="front", emotion="happy")
        ionie(k, 1640, 300 - 10 * math.sin(k.t * 3), 120, glow=0.9)


def ask(k):
    k.fill(NIGHT)
    with k.layer(1.0):
        k.ring(620, 470, 230, 1.0, 0.1, at(k, 0.8))
        k.text("7", 620, 520, size=200, color=LATTE, font="title")
        k.text("minutes", 620, 600, size=48, color=MUTED, font="label")
        k.rect(1000, 250, 620, 450, PANEL, r=36)
        for j in range(3):
            y = 340 + j * 120
            t0 = 0.4 + j * at(k, 0.2)
            k.rect(1060, y - 34, 56, 56, "#3B2817", r=14)
            if k.t > t0:
                k.icon("check", 1088, y - 6, size=60, color=SODIUM, t0=t0)
            k.rect(1150, y - 20, [380, 300, 340][j], 30, LATTE, r=15, alpha=0.8)
    k.subject(390, 240, 1230, 470, "survey")


def end(k):
    k.fill(NIGHT)
    with k.layer(1.0):
        ionie(k, 960, 380, 280, glow=1.0)
    with k.fade(k.ramp(k.t, 0.2, 0.7, "out")):
        k.text("ionie", 960, 780, size=170, color=SODIUM, font="title")
    with k.fade(k.ramp(k.t, 0.6, 1.1, "out")):
        k.text("find when you glow", 960, 860, size=56, color=LATTE, font="label")
