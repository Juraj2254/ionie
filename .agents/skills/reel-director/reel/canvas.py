"""The drawing context every scene function receives: `def shot(k): ...`.

Coordinates are always the 1080 x 1920 frame (x right, y down), whatever the
render size: the preview (540 x 960) and the final (1080 x 1920) come from the
same code and the same seed, so the final is the preview, only sharp.

Time: k.t seconds since the shot started, k.p progress 0..1 through the shot,
k.T seconds since the reel started, k.dur the shot's length.
Random numbers: k.rng is re-seeded on every frame from the reel seed and the
shot id, so a layout made with k.rng is identical in every frame.
"""
import math
import os
import random
from contextlib import contextmanager

import skia

W, H = 1080, 1920
FONT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "fonts")
_TYPEFACES = {}


def typeface(name):
    if name not in _TYPEFACES:
        path = name if os.path.isabs(name) else os.path.join(FONT_DIR, name)
        tf = skia.Typeface.MakeFromFile(path)
        if tf is None:
            raise ValueError(f"font not found: {name} (fonts live in {FONT_DIR})")
        _TYPEFACES[name] = tf
    return _TYPEFACES[name]


# ---------------------------------------------------------------- colour

def hex_rgba(c, alpha=1.0):
    """'#rrggbb' / '#rrggbbaa' / (r,g,b[,a]) -> (r,g,b,a) floats 0..1."""
    if isinstance(c, (tuple, list)):
        r, g, b = [float(x) / (255.0 if max(c[:3]) > 1 else 1.0) for x in c[:3]]
        a = float(c[3]) if len(c) > 3 else 1.0
        return (r, g, b, a * alpha)
    s = c.lstrip("#")
    if len(s) == 3:
        s = "".join(ch * 2 for ch in s)
    r, g, b = int(s[0:2], 16) / 255, int(s[2:4], 16) / 255, int(s[4:6], 16) / 255
    a = int(s[6:8], 16) / 255 if len(s) == 8 else 1.0
    return (r, g, b, a * alpha)


def to_skcolor(rgba):
    r, g, b, a = rgba
    return skia.Color(int(round(max(0, min(1, r)) * 255)), int(round(max(0, min(1, g)) * 255)),
                      int(round(max(0, min(1, b)) * 255)), int(round(max(0, min(1, a)) * 255)))


def mix(c1, c2, t):
    a, b = hex_rgba(c1), hex_rgba(c2)
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(4))


def shade(c, amt):
    """amt < 0 darkens toward black, > 0 lightens toward white."""
    r, g, b, a = hex_rgba(c)
    if amt < 0:
        f = 1 + amt
        return (r * f, g * f, b * f, a)
    return (r + (1 - r) * amt, g + (1 - g) * amt, b + (1 - b) * amt, a)


# ---------------------------------------------------------------- easing

def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def ease(x, kind="inout"):
    x = clamp(x)
    if kind == "in":
        return x * x * x
    if kind == "out":
        return 1 - (1 - x) ** 3
    if kind == "back":
        c = 1.70158
        return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
    if kind == "elastic":
        if x in (0, 1):
            return x
        return 2 ** (-10 * x) * math.sin((x * 10 - 0.75) * (2 * math.pi) / 3) + 1
    if kind == "linear":
        return x
    return 4 * x * x * x if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def lerp(a, b, t):
    return a + (b - a) * t


def ramp(t, t0, t1, kind="inout"):
    """0 before t0, eased 0..1 between t0 and t1, 1 after."""
    if t1 <= t0:
        return 1.0 if t >= t0 else 0.0
    return ease((t - t0) / (t1 - t0), kind)


def noise1(x, seed=0):
    """Smooth value noise in -1..1 (for drift, flicker, handheld)."""
    i = math.floor(x)
    f = x - i

    def h(n):
        n = (n * 374761393 + seed * 668265263) & 0xFFFFFFFF
        n = (n ^ (n >> 13)) * 1274126177 & 0xFFFFFFFF
        return ((n ^ (n >> 16)) & 0xFFFF) / 32767.5 - 1.0
    u = f * f * (3 - 2 * f)
    return h(i) * (1 - u) + h(i + 1) * u


# ---------------------------------------------------------------- the context

class K:
    W = W
    H = H

    def __init__(self, canvas, look, plan, shot, t, T, fps, scale, seed, cast, words=None, record=None):
        self.g = canvas
        self.look = look
        self.pal = dict(look["palette"])
        self.pal.update(plan.get("palette", {}))
        self.plan = plan
        self.shot = shot
        self.t = t
        self.dur = max(1e-6, shot["end"] - shot["start"])
        self.p = clamp(t / self.dur)
        self.T = T
        self.fps = fps
        self.scale = scale
        self.seed = seed
        self.cast = cast
        self.words = words or []
        self.rng = random.Random(f"{seed}:{shot['id']}")
        self._record = record if record is not None else {}
        self._cam = camera_at(shot, t, self.dur)
        self._depth = 1.0
        # the boil: on hand-made looks each held drawing shifts a hair
        self._boil = look.get("boil", 0.0)
        self._boil_key = int(math.floor(T * 12)) if look.get("twos") else int(math.floor(T * 8))

    # ---- colour helpers
    def c(self, c, alpha=1.0):
        """A palette name ('accent'), '#hex' or tuple -> skia colour."""
        if isinstance(c, str) and not c.startswith("#"):
            if c not in self.pal:
                raise KeyError(f"no colour '{c}' in the palette ({', '.join(self.pal)})")
            c = self.pal[c]
            if isinstance(c, list):
                c = c[0]
        return to_skcolor(hex_rgba(c, alpha))

    def rgba(self, c, alpha=1.0):
        if isinstance(c, str) and not c.startswith("#"):
            c = self.pal[c]
            if isinstance(c, list):
                c = c[0]
        return hex_rgba(c, alpha)

    def paint(self, color, alpha=1.0, stroke=None, cap="round", blend=None, blur=0):
        p = skia.Paint(AntiAlias=True, Color=self.c(color, alpha))
        if stroke:
            p.setStyle(skia.Paint.kStroke_Style)
            p.setStrokeWidth(stroke)
            p.setStrokeCap({"round": skia.Paint.kRound_Cap, "butt": skia.Paint.kButt_Cap, "square": skia.Paint.kSquare_Cap}[cap])
            p.setStrokeJoin(skia.Paint.kRound_Join)
        if blend:
            p.setBlendMode(getattr(skia.BlendMode, "k" + blend[0].upper() + blend[1:]))
        if blur:
            p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
        return p

    # ---- camera and depth
    @contextmanager
    def layer(self, depth=1.0, shadow=None, alpha=1.0):
        """Draw a layer at a depth: 0 = sky (camera moves don't touch it), 1 = the action plane,
        >1 = foreground (moves more than the action). Papercraft looks add a cut-paper drop shadow."""
        g = self.g
        sh = self.look.get("shadow", 0.0) if shadow is None else shadow
        if sh and depth > 0:
            s = sh * (6 + 10 * min(depth, 1.5))
            g.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.DropShadow(
                s * 0.35, s * 0.6, s * 0.6, s * 0.6, to_skcolor((0.12, 0.07, 0.04, 0.55 * min(1.0, sh * 1.4))))))
        elif alpha < 1:
            g.saveLayerAlpha(None, int(alpha * 255))
        else:
            g.save()
        cam = self._cam
        zoom = 1 + (cam["zoom"] - 1) * depth
        cx, cy = W / 2, H / 2
        g.translate(cx + cam["x"] * depth, cy + cam["y"] * depth)
        if cam["rot"]:
            g.rotate(cam["rot"] * depth)
        g.scale(zoom, zoom)
        g.translate(-cx, -cy)
        if self._boil and depth > 0:
            r = random.Random(f"boil:{self._boil_key}:{depth}")
            b = self._boil * 1.6
            g.translate(r.uniform(-b, b), r.uniform(-b, b))
        prev = self._depth
        self._depth = depth
        try:
            yield self
        finally:
            self._depth = prev
            g.restore()

    @contextmanager
    def at(self, x, y, rot=0.0, s=1.0):
        """Move the origin to (x, y), rotate (degrees) and scale: draw around 0,0."""
        self.g.save()
        self.g.translate(x, y)
        if rot:
            self.g.rotate(rot)
        if s != 1:
            self.g.scale(s, s)
        try:
            yield self
        finally:
            self.g.restore()

    @contextmanager
    def clip_rect(self, x, y, w, h):
        self.g.save()
        self.g.clipRect(skia.Rect.MakeXYWH(x, y, w, h), skia.ClipOp.kIntersect, True)
        try:
            yield self
        finally:
            self.g.restore()

    @contextmanager
    def fade(self, alpha):
        self.g.saveLayerAlpha(None, int(clamp(alpha) * 255))
        try:
            yield self
        finally:
            self.g.restore()

    def subject(self, x, y, w, h, label="subject", person=False):
        """Register what the viewer must see (characters call this themselves). Checked for size,
        for the platforms' safe zones and against the captions."""
        r = self.g.getTotalMatrix().mapRect(skia.Rect.MakeXYWH(x, y, w, h))
        self._record.setdefault("subjects", []).append(
            {"label": label, "person": person, "x": r.left() / self.scale, "y": r.top() / self.scale,
             "w": r.width() / self.scale, "h": r.height() / self.scale})

    # ---- primitives (all in frame coordinates)
    def fill(self, color):
        self.g.drawPaint(self.paint(color))

    def rect(self, x, y, w, h, color, r=0, alpha=1.0, stroke=None):
        p = self.paint(color, alpha, stroke)
        rect = skia.Rect.MakeXYWH(x, y, w, h)
        if r:
            self.g.drawRRect(skia.RRect.MakeRectXY(rect, r, r), p)
        else:
            self.g.drawRect(rect, p)

    def circle(self, x, y, r, color, alpha=1.0, stroke=None):
        self.g.drawCircle(x, y, r, self.paint(color, alpha, stroke))

    def ellipse(self, x, y, rx, ry, color, alpha=1.0, stroke=None, rot=0):
        if rot:
            with self.at(x, y, rot):
                self.g.drawOval(skia.Rect.MakeLTRB(-rx, -ry, rx, ry), self.paint(color, alpha, stroke))
        else:
            self.g.drawOval(skia.Rect.MakeLTRB(x - rx, y - ry, x + rx, y + ry), self.paint(color, alpha, stroke))

    def line(self, x1, y1, x2, y2, color, width=4, alpha=1.0, cap="round"):
        self.g.drawLine(x1, y1, x2, y2, self.paint(color, alpha, stroke=width, cap=cap))

    def poly(self, pts, color, alpha=1.0, stroke=None, closed=True, smooth=False):
        self.g.drawPath(self.path(pts, closed, smooth), self.paint(color, alpha, stroke))

    def path(self, pts, closed=True, smooth=False):
        pa = skia.Path()
        if not pts:
            return pa
        pa.moveTo(*pts[0])
        if smooth and len(pts) > 2:
            # Catmull-Rom through every point, as cubic Béziers
            n = len(pts)
            def P(i):
                if closed:
                    return pts[i % n]
                return pts[max(0, min(n - 1, i))]
            segs = n if closed else n - 1
            for i in range(segs):
                p0, p1, p2, p3 = P(i - 1), P(i), P(i + 1), P(i + 2)
                c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
                c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
                pa.cubicTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1])
        else:
            for pt in pts[1:]:
                pa.lineTo(*pt)
        if closed:
            pa.close()
        return pa

    def svg(self, d, color, x=0, y=0, s=1.0, alpha=1.0, stroke=None):
        """Draw an SVG path string ('M0 0 L10 0 ...') at (x, y), scaled by s."""
        pa = svg_path(d)
        with self.at(x, y, 0, s):
            self.g.drawPath(pa, self.paint(color, alpha, stroke / s if stroke else None))

    def gradient(self, x, y, w, h, stops, vertical=True, alpha=1.0, positions=None):
        cols = [to_skcolor(self.rgba(c, alpha)) for c in stops]
        pts = [skia.Point(x, y), skia.Point(x, y + h)] if vertical else [skia.Point(x, y), skia.Point(x + w, y)]
        sh = skia.GradientShader.MakeLinear(pts, cols, positions)
        self.g.drawRect(skia.Rect.MakeXYWH(x, y, w, h), skia.Paint(Shader=sh, AntiAlias=True))

    def glow(self, x, y, r, color, strength=1.0, blend="plus"):
        """A soft round light: lamps, windows, the sun, a magic spark."""
        c0 = self.rgba(color, clamp(strength))
        cols = [to_skcolor(c0), to_skcolor((c0[0], c0[1], c0[2], c0[3] * 0.35)), to_skcolor((c0[0], c0[1], c0[2], 0))]
        sh = skia.GradientShader.MakeRadial(skia.Point(x, y), max(1, r), cols, [0.0, 0.35, 1.0])
        p = skia.Paint(Shader=sh, AntiAlias=True)
        if blend:
            p.setBlendMode(getattr(skia.BlendMode, "k" + blend[0].upper() + blend[1:]))
        self.g.drawCircle(x, y, r, p)

    def cone(self, x, y, angle, spread, length, color, strength=0.5):
        """A beam of light from (x, y) pointing at `angle` degrees (90 = down)."""
        a0, a1 = math.radians(angle - spread / 2), math.radians(angle + spread / 2)
        pts = [(x, y), (x + math.cos(a0) * length, y + math.sin(a0) * length),
               (x + math.cos(a1) * length, y + math.sin(a1) * length)]
        c0 = self.rgba(color, strength)
        mid = (x + math.cos(math.radians(angle)) * length, y + math.sin(math.radians(angle)) * length)
        sh = skia.GradientShader.MakeLinear([skia.Point(x, y), skia.Point(*mid)],
                                            [to_skcolor(c0), to_skcolor((c0[0], c0[1], c0[2], 0))])
        p = skia.Paint(Shader=sh, AntiAlias=True, BlendMode=skia.BlendMode.kPlus)
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 14))
        self.g.drawPath(self.path(pts), p)

    # ---- text
    def font(self, which="title", size=80):
        fonts = self.look["fonts"]
        name = fonts.get(which) or (which if which.endswith((".ttf", ".otf")) else fonts.get("title"))
        return skia.Font(typeface(name), size)

    def text_width(self, s, which="title", size=80):
        return self.font(which, size).measureText(s)

    def text(self, s, x, y, size=80, color="text", font="title", align="center", alpha=1.0,
             stroke=None, stroke_color="ink", max_w=None, tracking=0.0):
        """One line of text with its baseline at y. Returns its width. Shrinks to fit max_w."""
        f = self.font(font, size)
        w = f.measureText(s) + tracking * max(0, len(s) - 1)
        if max_w and w > max_w:
            size = size * max_w / w
            f = self.font(font, size)
            w = max_w
        x0 = x - w / 2 if align == "center" else x - w if align == "right" else x
        if tracking:
            cx = x0
            for ch in s:
                if stroke:
                    self.g.drawString(ch, cx, y, f, self.paint(stroke_color, alpha, stroke=stroke))
                self.g.drawString(ch, cx, y, f, self.paint(color, alpha))
                cx += f.measureText(ch) + tracking
        else:
            if stroke:
                self.g.drawString(s, x0, y, f, self.paint(stroke_color, alpha, stroke=stroke))
            self.g.drawString(s, x0, y, f, self.paint(color, alpha))
        return w

    def wrap(self, s, max_w, size=80, font="title"):
        f = self.font(font, size)
        lines, cur = [], ""
        for word in s.split():
            trial = (cur + " " + word).strip()
            if cur and f.measureText(trial) > max_w:
                lines.append(cur)
                cur = word
            else:
                cur = trial
        if cur:
            lines.append(cur)
        return lines

    # ---- helpers that live in other modules (attached in reel/__init__)
    def wiggle(self, amount=1.0, speed=1.0, key=0):
        """Smooth -amount..amount drift over time (breathing, bobbing, flicker)."""
        return noise1(self.T * speed + key * 17.3, self.seed + key) * amount

    def flicker(self, base=1.0, amount=0.15, speed=9.0, key=1):
        return clamp(base + noise1(self.T * speed, self.seed + 31 * key) * amount, 0, 2)


# ---------------------------------------------------------------- SVG path strings

def svg_path(d):
    """Parse an SVG path 'd' string (M L H V C S Q T A Z, absolute and relative) into a skia.Path."""
    import re
    toks = re.findall(r"[MmLlHhVvCcSsQqTtAaZz]|-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?", d)
    pa = skia.Path()
    i, cmd = 0, None
    cx = cy = sx = sy = 0.0
    lc = None  # last control point
    def num():
        nonlocal i
        v = float(toks[i]); i += 1
        return v
    while i < len(toks):
        if toks[i].isalpha():
            cmd = toks[i]; i += 1
            if cmd in "Zz":
                pa.close(); cx, cy = sx, sy; lc = None
                continue
        rel = cmd.islower()
        C = cmd.upper()
        ox, oy = (cx, cy) if rel else (0.0, 0.0)
        if C == "M":
            cx, cy = num() + ox, num() + oy; sx, sy = cx, cy
            pa.moveTo(cx, cy); cmd = "l" if rel else "L"; lc = None
        elif C == "L":
            cx, cy = num() + ox, num() + oy; pa.lineTo(cx, cy); lc = None
        elif C == "H":
            cx = num() + (cx if rel else 0); pa.lineTo(cx, cy); lc = None
        elif C == "V":
            cy = num() + (cy if rel else 0); pa.lineTo(cx, cy); lc = None
        elif C == "C":
            x1, y1, x2, y2, x, y = [num() + (ox if j % 2 == 0 else oy) for j in range(6)]
            pa.cubicTo(x1, y1, x2, y2, x, y); lc = (x2, y2); cx, cy = x, y
        elif C == "S":
            x1, y1 = (2 * cx - lc[0], 2 * cy - lc[1]) if lc else (cx, cy)
            x2, y2, x, y = [num() + (ox if j % 2 == 0 else oy) for j in range(4)]
            pa.cubicTo(x1, y1, x2, y2, x, y); lc = (x2, y2); cx, cy = x, y
        elif C == "Q":
            x1, y1, x, y = [num() + (ox if j % 2 == 0 else oy) for j in range(4)]
            pa.quadTo(x1, y1, x, y); lc = (x1, y1); cx, cy = x, y
        elif C == "T":
            x1, y1 = (2 * cx - lc[0], 2 * cy - lc[1]) if lc else (cx, cy)
            x, y = num() + ox, num() + oy
            pa.quadTo(x1, y1, x, y); lc = (x1, y1); cx, cy = x, y
        elif C == "A":
            rx, ry, rot, large, sweep = num(), num(), num(), num(), num()
            x, y = num() + ox, num() + oy
            pa.arcTo(rx, ry, rot, skia.Path.ArcSize.kLarge_ArcSize if large else skia.Path.ArcSize.kSmall_ArcSize,
                     skia.PathDirection.kCW if sweep else skia.PathDirection.kCCW, x, y)
            cx, cy = x, y; lc = None
        else:
            i += 1
    return pa


# ---------------------------------------------------------------- camera moves

MOVES = {"still", "push", "pull", "pan-left", "pan-right", "tilt-up", "tilt-down", "rise", "fall", "drift",
         "orbit-left", "orbit-right", "whip", "shake", "handheld", "crash-zoom", "dolly-left", "dolly-right"}


def camera_at(shot, t, dur):
    """Camera state for a shot's `move`: zoom (1 = framed), x/y pan in frame pixels, rot degrees.
    `move` is a name or {"type": name, "amount": 0..1, "ease": "inout"}."""
    mv = shot.get("move", "still")
    if isinstance(mv, str):
        mv = {"type": mv}
    kind = mv.get("type", "still")
    amt = float(mv.get("amount", 1.0))
    p = ease(t / dur if dur else 0, mv.get("ease", "inout"))
    cam = {"zoom": 1.0, "x": 0.0, "y": 0.0, "rot": 0.0}
    if kind == "push":
        cam["zoom"] = 1 + 0.12 * amt * p
    elif kind == "pull":
        cam["zoom"] = 1 + 0.12 * amt * (1 - p)
    elif kind == "crash-zoom":
        q = ease(min(1, t / 0.35), "out")
        cam["zoom"] = 1 + 0.35 * amt * q
    elif kind in ("pan-left", "dolly-left"):
        cam["x"] = 160 * amt * (p - 0.5)
        cam["zoom"] = 1.06
    elif kind in ("pan-right", "dolly-right"):
        cam["x"] = -160 * amt * (p - 0.5)
        cam["zoom"] = 1.06
    elif kind in ("tilt-up", "rise"):
        cam["y"] = 220 * amt * (p - 0.5)
        cam["zoom"] = 1.06
    elif kind in ("tilt-down", "fall"):
        cam["y"] = -220 * amt * (p - 0.5)
        cam["zoom"] = 1.06
    elif kind == "drift":
        cam["x"] = 50 * amt * noise1(t * 0.35, 5)
        cam["y"] = 40 * amt * noise1(t * 0.3, 9)
        cam["zoom"] = 1.04 + 0.03 * amt * p
    elif kind in ("orbit-left", "orbit-right"):
        s = -1 if kind == "orbit-left" else 1
        cam["x"] = s * 120 * amt * (p - 0.5)
        cam["rot"] = s * 2.0 * amt * (p - 0.5)
        cam["zoom"] = 1.08
    elif kind == "handheld":
        cam["x"] = 9 * amt * noise1(t * 1.3, 3)
        cam["y"] = 7 * amt * noise1(t * 1.1, 4)
        cam["rot"] = 0.35 * amt * noise1(t * 0.9, 6)
        cam["zoom"] = 1.05
    elif kind == "shake":
        decay = max(0.0, 1 - t / 0.6)
        cam["x"] = 26 * amt * decay * noise1(t * 30, 1)
        cam["y"] = 20 * amt * decay * noise1(t * 30, 2)
        cam["zoom"] = 1.04
    # a gentle breath on still shots keeps them alive
    if kind == "still" and mv.get("breathe", True):
        cam["zoom"] = 1 + 0.015 * p
    return cam
