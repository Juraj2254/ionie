"""Scenery, props and weather. Big simple shapes in the look's palette.

Everything is seeded: the same call draws the same city in every frame, so only
what you animate (k.t, k.p) moves. Colours are palette names or '#hex'.
"""
import math
import random

import skia

from .canvas import clamp, ease, hex_rgba, mix, noise1, shade, to_skcolor, W, H

PAD = 260  # draw scenery past the frame edges so camera moves never show a border


def sky(k, stops=None, stars=0, moon=None, sun=None, twinkle=True):
    """Fill the frame with a vertical gradient (top -> bottom), optional stars, moon=(x, y, r), sun=(x, y, r)."""
    stops = stops or k.pal.get("sky", [k.pal["bg"], k.pal["bg"]])
    k.gradient(-PAD, -PAD, W + 2 * PAD, H + 2 * PAD, stops)
    if stars:
        r = random.Random(f"stars:{k.seed}")
        for i in range(stars):
            x, y = r.uniform(-PAD, W + PAD), r.uniform(-PAD, H * 0.62)
            a = 0.35 + 0.65 * r.random()
            if twinkle:
                a *= 0.65 + 0.35 * math.sin(k.T * (1.5 + r.random() * 2) + i)
            k.circle(x, y, r.uniform(1.2, 3.4), "#FFFFFF", alpha=clamp(a))
    if moon:
        mx, my, mr = moon
        k.glow(mx, my, mr * 4.5, k.pal.get("light", "#FFF2D0"), 0.35)
        k.circle(mx, my, mr, mix(k.pal.get("paper", "#F4EEDC"), "#FFFFFF", 0.4))
        k.circle(mx - mr * 0.3, my - mr * 0.15, mr * 0.18, "#000000", alpha=0.07)
        k.circle(mx + mr * 0.25, my + mr * 0.3, mr * 0.12, "#000000", alpha=0.07)
    if sun:
        sx, sy, sr = sun
        k.glow(sx, sy, sr * 6, k.pal.get("light", "#FFE6A8"), 0.6)
        k.circle(sx, sy, sr, k.pal.get("light", "#FFE6A8"))


def clouds(k, n=5, y=420, color="#FFFFFF", alpha=0.85, speed=12, size=1.0, spread=260, key=0):
    """Flat-bottomed cartoon clouds drifting across the sky."""
    r = random.Random(f"clouds:{k.seed}:{key}")
    for i in range(n):
        cx = (r.uniform(-PAD, W + PAD) + k.T * speed * r.uniform(0.6, 1.4)) % (W + 2 * PAD) - PAD
        cy = y + r.uniform(-spread / 2, spread / 2)
        s = size * r.uniform(0.7, 1.3)
        w = 260 * s
        pa = skia.Path()
        pa.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(cx - w / 2, cy - 34 * s, w, 68 * s), 34 * s, 34 * s))
        for bx, by, br in ((-0.22, -0.5, 0.62), (0.08, -0.9, 0.8), (0.32, -0.45, 0.58)):
            pa.addCircle(cx + bx * w, cy + by * 60 * s, br * 70 * s)
        p = k.paint(color, alpha)
        k.g.save()
        k.g.clipRect(skia.Rect.MakeXYWH(cx - w, cy - 200 * s, 2 * w, 200 * s + 34 * s))
        k.g.drawPath(pa, p)
        k.g.restore()


def ridges(k, y=1100, layers=3, colors=None, rough=1.0, key=0, peaks=6, height=260):
    """Layered hills or mountains from far (top) to near. colors: far -> near."""
    colors = colors or [k.pal["far"], k.pal["mid"], k.pal["near"]][:layers]
    for li in range(layers):
        r = random.Random(f"ridge:{k.seed}:{key}:{li}")
        yy = y + li * 140
        pts = [(-PAD, H + PAD)]
        n = peaks + li * 2
        for i in range(n + 1):
            x = -PAD + (W + 2 * PAD) * i / n
            h = height * (0.5 + 0.5 * r.random()) * rough * (1 - li * 0.2)
            pts.append((x, yy - h * (0.6 + 0.4 * math.sin(i * 1.7 + li))))
        pts.append((W + PAD, H + PAD))
        with k.layer(0.25 + li * 0.3):
            k.poly(pts, colors[min(li, len(colors) - 1)], smooth=False if rough > 1.2 else True)


def hills(k, y=1300, color="ground", key=0, amp=60):
    pts = [(-PAD, H + PAD)]
    for i in range(13):
        x = -PAD + (W + 2 * PAD) * i / 12
        pts.append((x, y - amp * math.sin(i * 0.9 + key)))
    pts.append((W + PAD, H + PAD))
    k.poly(pts, color, smooth=True)


def ground(k, y=1500, color="ground", edge=None):
    k.rect(-PAD, y, W + 2 * PAD, H - y + PAD, color)
    if edge:
        k.rect(-PAD, y, W + 2 * PAD, 6, edge)


def water(k, y=1300, color=None, glints=True, depth=None, ripple=1.0):
    color = color or k.pal.get("water", k.pal["mid"])
    k.gradient(-PAD, y, W + 2 * PAD, (depth or (H - y)) + PAD, [color, shade(color, -0.35)])
    if glints:
        r = random.Random(f"glint:{k.seed}")
        for i in range(40):
            gx = r.uniform(-PAD, W + PAD)
            gy = y + (r.random() ** 1.6) * (H - y)
            w = r.uniform(20, 70) * (0.6 + (gy - y) / (H - y))
            a = 0.25 + 0.25 * math.sin(k.T * 2.5 * ripple + i)
            k.line(gx - w / 2 + 12 * math.sin(k.T + i), gy, gx + w / 2 + 12 * math.sin(k.T + i), gy, "#FFFFFF", 3, alpha=clamp(a))


def building(k, x, base, w, h, color=None, windows=(4, 8), lit=None, lit_color=None, deco=True, key=0, top="flat", glow=0.3):
    """A building with a window grid. lit: a set of (col, row), a 0..1 chance, or a function (col, row) -> 0..1
    brightness. Returns the window rectangles [(col, row, x, y, w, h)] so a scene can light one later."""
    color = color or k.pal["near"]
    lit_color = lit_color or k.pal.get("light", "#FFD48A")
    y = base - h
    k.rect(x, y, w, h + PAD, color)
    if top == "deco" or (deco is True and top == "flat" and h > 500):
        # Art Deco setbacks and a spire
        k.rect(x + w * 0.15, y - h * 0.08, w * 0.7, h * 0.08 + 2, color)
        k.rect(x + w * 0.3, y - h * 0.15, w * 0.4, h * 0.07 + 2, color)
        k.poly([(x + w * 0.46, y - h * 0.15), (x + w * 0.5, y - h * 0.27), (x + w * 0.54, y - h * 0.15)], color)
    elif top == "peak":
        k.poly([(x - 10, y), (x + w / 2, y - w * 0.45), (x + w + 10, y)], color)
    cols, rows = windows
    r = random.Random(f"bld:{k.seed}:{key}:{x}")
    out = []
    mx, my = w * 0.14, h * 0.06
    ww = (w - 2 * mx) / (cols * 1.7)
    wh = min(ww * 1.5, (h - 2 * my) / (rows * 1.6))
    for ci in range(cols):
        for ri in range(rows):
            wx = x + mx + ci * (w - 2 * mx - ww) / max(1, cols - 1)
            wy = y + my + ri * (h - 2 * my - wh) / max(1, rows - 1)
            if callable(lit):
                b = lit(ci, ri)
            elif isinstance(lit, (set, list, tuple)):
                b = 1.0 if (ci, ri) in lit else 0.0
            elif isinstance(lit, (int, float)):
                b = 1.0 if r.random() < lit else 0.0
            else:
                b = 0.0
            rgba = k.rgba(color)
            lum = 0.2126 * rgba[0] + 0.7152 * rgba[1] + 0.0722 * rgba[2]
            pane = shade(color, 0.13) if lum < 0.22 else shade(color, -0.3)   # unlit panes stay visible
            k.rect(wx, wy, ww, wh, pane)
            if b > 0:
                k.rect(wx, wy, ww, wh, lit_color, alpha=clamp(b))
                k.glow(wx + ww / 2, wy + wh / 2, ww * (2.4 + 4 * glow), lit_color, glow * b)
            out.append((ci, ri, wx, wy, ww, wh))
    return out


def skyline(k, base=1250, n=9, colors=None, lit=0.12, key=0, hmin=380, hmax=980, deco=True):
    colors = colors or [k.pal["far"], k.pal["mid"]]
    r = random.Random(f"sky:{k.seed}:{key}")
    x = -PAD
    i = 0
    while x < W + PAD:
        w = r.uniform(110, 230)
        h = r.uniform(hmin, hmax)
        c = colors[i % len(colors)] if len(colors) > 1 else colors[0]
        building(k, x, base, w, h, c, windows=(max(2, int(w / 55)), max(3, int(h / 90))), lit=lit, key=key * 100 + i,
                 deco=deco, top="deco" if (deco and r.random() < 0.3) else "flat")
        x += w + r.uniform(-10, 18)
        i += 1


def lamp(k, x, base, h=520, on=1.0, color=None, cone=True, style="deco"):
    """A street lamp; on 0..1 (flicker it with k.flicker())."""
    color = color or k.pal.get("light", "#FFD48A")
    post = k.pal.get("ink", "#05070D")
    k.rect(x - 7, base - h, 14, h, post)
    k.rect(x - 22, base - 24, 44, 24, post, r=4)
    head_y = base - h
    if style == "deco":
        k.poly([(x - 34, head_y + 12), (x + 34, head_y + 12), (x + 20, head_y - 46), (x - 20, head_y - 46)], post)
        k.rect(x - 22, head_y - 40, 44, 44, mix(post, color, 0.85 if on > 0.05 else 0.08), r=4)
        k.poly([(x - 28, head_y - 46), (x + 28, head_y - 46), (x, head_y - 76)], post)
    else:
        k.circle(x, head_y - 20, 26, mix(post, color, 0.85 if on > 0.05 else 0.08))
    if on > 0.02:
        k.glow(x, head_y - 18, 220, color, 0.55 * on)
        if cone:
            k.cone(x, head_y, 90, 46, h * 1.05, color, 0.35 * on)
        k.ellipse(x, base + 6, 190, 30, color, alpha=0.22 * on)
    k.subject(x - 40, head_y - 80, 80, h + 80, "lamp")


def tree(k, x, base, h=420, kind="round", color=None, trunk=None, sway=1.0):
    color = color or k.pal.get("near", "#3F5E4C")
    trunk = trunk or shade(color, -0.4)
    s = 3 * sway * math.sin(k.T * 1.3 + x * 0.01)
    k.rect(x - h * 0.04, base - h * 0.45, h * 0.08, h * 0.45 + 4, trunk)
    if kind == "pine":
        for i in range(3):
            w = h * (0.42 - i * 0.1)
            yb = base - h * (0.25 + i * 0.22)
            k.poly([(x - w + s * i, yb), (x + w + s * i, yb), (x + s * (i + 1), yb - h * 0.4)], color)
    elif kind == "palm":
        k.line(x, base, x + h * 0.1 + s, base - h * 0.9, trunk, h * 0.05)
        for a in range(6):
            ang = math.radians(-160 + a * 28)
            k.line(x + h * 0.1 + s, base - h * 0.9, x + h * 0.1 + s + math.cos(ang) * h * 0.4,
                   base - h * 0.9 + math.sin(ang) * h * 0.2 + h * 0.12, color, h * 0.06)
    else:
        k.circle(x + s, base - h * 0.62, h * 0.3, color)
        k.circle(x - h * 0.17 + s, base - h * 0.5, h * 0.22, color)
        k.circle(x + h * 0.18 + s, base - h * 0.52, h * 0.21, shade(color, -0.08))


def rain(k, amount=1.0, angle=12, color="#BFD3E6", ground_y=None, speed=1.0, key=0, alpha=0.45):
    """Screen-space rain streaks (draw in a layer at depth 0 or >1 for foreground rain)."""
    r = random.Random(f"rain:{k.seed}:{key}")
    n = int(220 * amount)
    dx = math.tan(math.radians(angle))
    for i in range(n):
        x0 = r.uniform(-200, W + 200)
        sp = r.uniform(1900, 2600) * speed
        ln = r.uniform(40, 90)
        y = (r.uniform(0, H + 300) + k.T * sp) % (H + 300) - 150
        x = x0 + dx * y
        k.line(x, y, x + dx * ln, y + ln, color, r.uniform(1.6, 3.2), alpha=alpha * r.uniform(0.5, 1))
    if ground_y:
        for i in range(int(40 * amount)):
            ph = (k.T * 3 + r.random()) % 1
            sx = r.uniform(-50, W + 50)
            k.ellipse(sx, ground_y + r.uniform(0, 200), 10 + 26 * ph, 3 + 6 * ph, color, alpha=alpha * (1 - ph), stroke=2)


def snow(k, amount=1.0, color="#FFFFFF", key=0):
    r = random.Random(f"snow:{k.seed}:{key}")
    for i in range(int(160 * amount)):
        x0 = r.uniform(-100, W + 100)
        sp = r.uniform(80, 200)
        y = (r.uniform(0, H + 100) + k.T * sp) % (H + 100) - 50
        x = x0 + 30 * math.sin(k.T * 0.8 + i)
        k.circle(x, y, r.uniform(3, 8), color, alpha=r.uniform(0.5, 0.95))


def motes(k, n=60, color=None, key=0, area=(0, 0, W, H), size=(2, 5), alpha=0.6):
    """Floating dust, fireflies or embers."""
    color = color or k.pal.get("light", "#FFE6A8")
    r = random.Random(f"motes:{k.seed}:{key}")
    ax, ay, aw, ah = area
    for i in range(n):
        x = ax + (r.random() * aw + 25 * math.sin(k.T * r.uniform(0.2, 0.6) + i)) % aw
        y = ay + (r.random() * ah - k.T * r.uniform(5, 25)) % ah
        a = alpha * (0.4 + 0.6 * abs(math.sin(k.T * r.uniform(0.6, 2) + i)))
        k.circle(x, y, r.uniform(*size), color, alpha=a)


def fog(k, y=1200, h=300, color=None, alpha=0.35):
    color = color or k.pal.get("fog", k.pal["far"])
    k.gradient(-PAD, y - h / 2, W + 2 * PAD, h, [hex_rgba(k.rgba(color), 0)[:3] + (0,), k.rgba(color, alpha), hex_rgba(k.rgba(color), 0)[:3] + (0,)])


def rays(k, x, y, color=None, n=7, length=1500, spread=50, strength=0.18, angle=100):
    color = color or k.pal.get("light", "#FFF2D0")
    for i in range(n):
        a = angle - spread / 2 + spread * i / max(1, n - 1)
        k.cone(x, y, a, 3 + 2 * math.sin(k.T + i), length, color, strength * (0.6 + 0.4 * math.sin(k.T * 0.7 + i)))


def boat(k, x, y, s=1.0, kind="paper", color=None, bob=True):
    """A boat floating with its waterline at y."""
    color = color or (k.pal.get("paper", "#FFF6E6") if kind == "paper" else k.pal.get("accent", "#D9412B"))
    by = y + (6 * math.sin(k.T * 2.0) * s if bob else 0)
    rot = 3 * math.sin(k.T * 1.6) if bob else 0
    with k.at(x, by, rot, s):
        if kind == "paper":
            k.poly([(-150, -10), (150, -10), (95, 45), (-95, 45)], shade(color, -0.08))
            k.poly([(-150, -10), (0, -10), (-30, -150)], color)
            k.poly([(0, -10), (150, -10), (25, -170)], shade(color, -0.04))
            k.poly([(-30, -150), (25, -170), (0, -10)], shade(color, -0.18))
        else:
            k.poly([(-160, -10), (160, -10), (110, 50), (-110, 50)], shade(color, -0.2))
            k.rect(-6, -260, 12, 252, k.pal.get("ink"))
            k.poly([(6, -250), (6, -30), (150, -30)], k.pal.get("paper", "#FFFFFF"))
    k.subject(x - 150 * s, by - 170 * s, 300 * s, 215 * s, "boat")


def bird(k, x, y, s=1.0, color=None, flap=True, facing=1, speed=7.0, perched=False):
    color = color or k.pal.get("accent", "#D9412B")
    a = math.sin(k.T * speed) if flap and not perched else -0.2
    with k.at(x, y, 0, s):
        g = k.g
        if facing < 0:
            g.scale(-1, 1)
        k.ellipse(0, 0, 46, 28, color)
        k.circle(38, -16, 20, color)
        k.poly([(54, -18), (76, -12), (54, -8)], k.pal.get("accent3", "#F2C14E"))
        k.circle(44, -20, 4.2, "#141414")
        k.poly([(-40, -6), (-78, -24), (-74, 4)], shade(color, -0.15))
        wing_y = -60 * a
        k.poly([(-14, -8), (22, -6), (0, wing_y - 10)], shade(color, -0.12))
        if perched:
            k.line(-6, 26, -10, 44, "#3A2A22", 4)
            k.line(10, 26, 8, 44, "#3A2A22", 4)
    k.subject(x - 80 * s, y - 70 * s, 160 * s, 110 * s, "bird")


def house(k, x, base, w=360, h=300, color=None, roof=None, door=None, lit=False):
    color = color or k.pal.get("paper", "#FFF6E6")
    roof = roof or k.pal.get("accent", "#D9412B")
    k.rect(x, base - h, w, h + 10, color)
    k.poly([(x - 30, base - h), (x + w / 2, base - h - w * 0.45), (x + w + 30, base - h)], roof)
    k.rect(x + w * 0.42, base - h * 0.5, w * 0.18, h * 0.5, door or shade(roof, -0.3), r=6)
    for wx in (x + w * 0.12, x + w * 0.68):
        k.rect(wx, base - h * 0.75, w * 0.2, h * 0.24, k.pal.get("light") if lit else shade(color, -0.3), r=4)
        if lit:
            k.glow(wx + w * 0.1, base - h * 0.63, w * 0.35, k.pal.get("light"), 0.3)


def car(k, x, base, s=1.0, color=None, facing=1, lights=False):
    color = color or k.pal.get("accent", "#D9412B")
    with k.at(x, base, 0, s):
        if facing < 0:
            k.g.scale(-1, 1)
        k.rect(-170, -110, 340, 75, color, r=26)
        k.poly([(-100, -110), (-60, -175), (70, -175), (115, -110)], shade(color, -0.08))
        k.poly([(-82, -114), (-52, -162), (2, -162), (2, -114)], k.pal.get("accent2", "#7FB6C9"))
        k.poly([(12, -114), (12, -162), (62, -162), (96, -114)], k.pal.get("accent2", "#7FB6C9"))
        for wx in (-100, 100):
            k.circle(wx, -32, 36, "#1A1A1F")
            k.circle(wx, -32, 14, "#9A9AA4")
        if lights:
            k.glow(170, -80, 160, k.pal.get("light", "#FFE6A8"), 0.6)


def planet(k, x, y, r, kind="earth", spin=0.0, ring=False):
    """A planet: kind earth, mars, moon, sun, or a colour."""
    base = {"earth": k.pal.get("earth", "#3D8BD9"), "mars": k.pal.get("mars", "#D8643A"), "moon": "#BDB8AE",
            "sun": k.pal.get("light", "#FFD25A")}.get(kind, kind)
    if kind == "sun":
        k.glow(x, y, r * 3.2, base, 0.7)
    k.circle(x, y, r, base)
    k.g.save()
    pa = skia.Path()
    pa.addCircle(x, y, r)
    k.g.clipPath(pa, skia.ClipOp.kIntersect, True)
    rr = random.Random(f"planet:{kind}")
    if kind == "earth":
        land = k.pal.get("land", "#57B36A")
        for i in range(6):
            cx = x - r + ((rr.random() * 2 * r + spin * r) % (2.6 * r))
            cy = y + rr.uniform(-0.7, 0.7) * r
            k.ellipse(cx, cy, r * rr.uniform(0.2, 0.42), r * rr.uniform(0.14, 0.3), land)
        k.ellipse(x, y - r * 0.92, r * 0.6, r * 0.14, "#FFFFFF", alpha=0.9)
    elif kind == "mars":
        for i in range(7):
            cx = x - r + ((rr.random() * 2 * r + spin * r) % (2.6 * r))
            k.ellipse(cx, y + rr.uniform(-0.7, 0.7) * r, r * rr.uniform(0.12, 0.3), r * rr.uniform(0.06, 0.16), shade(base, -0.25), alpha=0.8)
        k.ellipse(x, y - r * 0.93, r * 0.38, r * 0.1, "#FFF4EA", alpha=0.85)
    elif kind == "moon":
        for i in range(8):
            k.circle(x + rr.uniform(-0.7, 0.7) * r, y + rr.uniform(-0.7, 0.7) * r, r * rr.uniform(0.06, 0.16), shade(base, -0.18))
    # terminator shading
    sh = skia.GradientShader.MakeLinear([skia.Point(x - r, y - r), skia.Point(x + r, y + r)],
                                        [to_skcolor((1, 1, 1, 0.12)), to_skcolor((0, 0, 0, 0)), to_skcolor((0, 0, 0, 0.45))], [0, 0.45, 1])
    k.g.drawCircle(x, y, r, skia.Paint(Shader=sh, AntiAlias=True))
    k.g.restore()
    if ring:
        k.ellipse(x, y, r * 1.7, r * 0.35, k.pal.get("paper", "#FFFFFF"), alpha=0.7, stroke=r * 0.06, rot=-14)
    k.subject(x - r, y - r, 2 * r, 2 * r, kind)


def window_frame(k, x, y, w, h, frame="ink", lit=0.0, sill=True):
    """An interior window: a frame and panes, optional light from it."""
    if lit:
        k.rect(x, y, w, h, k.pal.get("light", "#FFE6A8"), alpha=clamp(lit))
        k.glow(x + w / 2, y + h / 2, max(w, h) * 1.2, k.pal.get("light"), 0.3 * lit)
    k.rect(x, y, w, h, frame, stroke=16)
    k.line(x + w / 2, y, x + w / 2, y + h, frame, 10)
    k.line(x, y + h / 2, x + w, y + h / 2, frame, 10)
    if sill:
        k.rect(x - 20, y + h, w + 40, 18, frame)


def phone(k, x, y, w=300, screen=None, color="#111114"):
    """A phone at (x, y) top-left; screen(k, sx, sy, sw, sh) draws its screen."""
    h = w * 2.05
    k.rect(x, y, w, h, color, r=w * 0.14)
    sx, sy, sw, sh = x + w * 0.05, y + w * 0.05, w * 0.9, h - w * 0.1
    k.rect(sx, sy, sw, sh, "#F5F3EE", r=w * 0.1)
    if screen:
        with k.clip_rect(sx, sy, sw, sh):
            screen(k, sx, sy, sw, sh)
    k.subject(x, y, w, h, "phone")
