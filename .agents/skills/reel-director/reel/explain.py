"""Explainer pieces: kinetic titles, counters, labels, arrows, bars, icons, a clock.

Times (t0, t1) are shot times in seconds (k.t). Everything animates in and then holds.
"""
import math

from .canvas import clamp, ease, ramp, shade, svg_path, W

ICONS = {  # 24 x 24 SVG paths (drawn filled)
    "heart": "M12 21 C5 15 2 12 2 8 A5 5 0 0 1 12 5 A5 5 0 0 1 22 8 C22 12 19 15 12 21 Z",
    "star": "M12 2 L15 9 L22 9.3 L16.5 14 L18.5 21 L12 17 L5.5 21 L7.5 14 L2 9.3 L9 9 Z",
    "check": "M4 12.5 L9.5 18 L20 6 L22 8 L9.5 22 L2 14.5 Z",
    "cross": "M5 3 L12 10 L19 3 L21 5 L14 12 L21 19 L19 21 L12 14 L5 21 L3 19 L10 12 L3 5 Z",
    "bolt": "M13 2 L4 14 L11 14 L10 22 L20 9 L13 9 Z",
    "flame": "M12 2 C14 7 19 9 19 15 A7 7 0 0 1 5 15 C5 11 8 10 9 6 C10 9 11 10 12 10 C12 7 11 5 12 2 Z",
    "eye": "M1 12 C5 5 19 5 23 12 C19 19 5 19 1 12 Z M12 8 A4 4 0 1 0 12.01 8 Z",
    "lock": "M6 10 L6 7 A6 6 0 0 1 18 7 L18 10 L20 10 L20 22 L4 22 L4 10 Z M8.5 10 L15.5 10 L15.5 7 A3.5 3.5 0 0 0 8.5 7 Z",
    "clock": "M12 2 A10 10 0 1 1 11.99 2 Z",
    "sun": "M12 6 A6 6 0 1 1 11.99 6 Z",
    "moon": "M15 2 A10 10 0 1 0 22 15 A8 8 0 1 1 15 2 Z",
    "drop": "M12 2 C16 8 19 11 19 15 A7 7 0 0 1 5 15 C5 11 8 8 12 2 Z",
    "pin": "M12 2 A7 7 0 0 1 19 9 C19 14 12 22 12 22 C12 22 5 14 5 9 A7 7 0 0 1 12 2 Z",
    "play": "M7 4 L20 12 L7 20 Z",
    "arrow": "M2 10 L15 10 L15 5 L23 12 L15 19 L15 14 L2 14 Z",
    "bulb": "M12 2 A7 7 0 0 1 16 15 L16 18 L8 18 L8 15 A7 7 0 0 1 12 2 Z M9 19.5 L15 19.5 L15 22 L9 22 Z",
    "coin": "M12 2 A10 10 0 1 1 11.99 2 Z M12 3.6 A8.4 8.4 0 1 0 12.01 3.6 Z M12 4.6 A7.4 7.4 0 1 1 11.99 4.6 Z",
    "person": "M12 2 A4.5 4.5 0 1 1 11.99 2 Z M4 22 C4 15 7.5 12.5 12 12.5 C16.5 12.5 20 15 20 22 Z",
    "globe": "M12 2 A10 10 0 1 1 11.99 2 Z",
    "rocket": "M12 1 C16 4 17 9 16 15 L8 15 C7 9 8 4 12 1 Z M8 15 L4 20 L8 19 Z M16 15 L20 20 L16 19 Z M10 16 L14 16 L12 22 Z",
    "warning": "M12 2 L23 21 L1 21 Z",
    "question": "M12 2 A10 10 0 1 1 11.99 2 Z",
    "chart": "M3 21 L3 13 L7 13 L7 21 Z M10 21 L10 8 L14 8 L14 21 Z M17 21 L17 3 L21 3 L21 21 Z",
}


def title(k, text, x=540, y=600, size=120, color="text", font="title", t0=0.0, anim="rise", align="center",
          max_w=900, line_gap=1.05, highlight=None, hl_color="accent", stagger=0.07, stroke=None):
    """Kinetic title: words arrive one after another. anim: rise, pop, type, fade, none.
    highlight: words to draw in hl_color. Wraps to max_w. Returns the block's bottom y."""
    lines = k.wrap(text, max_w, size, font)
    P_ = ".,!?\"'“”‘’:;()"
    hl = {h.lower().strip(P_) for h in (highlight or [])}
    idx = 0
    yy = y
    f = k.font(font, size)
    space = f.measureText(" ")
    for line in lines:
        words = line.split()
        widths = [f.measureText(w) for w in words]
        total = sum(widths) + space * (len(words) - 1)
        cx = x - total / 2 if align == "center" else x if align == "left" else x - total
        for w, ww in zip(words, widths):
            tt = k.t - t0 - idx * stagger
            col = hl_color if w.lower().strip(P_) in hl else color
            if anim == "none":
                a, dy, sc = 1.0, 0.0, 1.0
            elif anim == "type":
                a, dy, sc = (1.0 if tt >= 0 else 0.0), 0.0, 1.0
            elif anim == "fade":
                a, dy, sc = ramp(tt, 0, 0.35), 0.0, 1.0
            elif anim == "pop":
                q = ramp(tt, 0, 0.32, "back")
                a, dy, sc = ramp(tt, 0, 0.12), 0.0, max(0.01, q)
            else:
                q = ramp(tt, 0, 0.42, "out")
                a, dy, sc = ramp(tt, 0, 0.25), (1 - q) * size * 0.45, 1.0
            if a > 0:
                with k.at(cx + ww / 2, yy + dy - size * 0.35, 0, sc):
                    k.text(w, 0, size * 0.35, size, col, font, "center", alpha=a, stroke=stroke)
            cx += ww + space
            idx += 1
        yy += size * line_gap
    return yy


def counter(k, x, y, start, end, t0=0.0, t1=1.2, size=200, color="accent", font="title", fmt="{:,.0f}",
            prefix="", suffix="", align="center"):
    v = start + (end - start) * ramp(k.t, t0, t1, "out")
    s = prefix + fmt.format(v) + suffix
    pop = 1 + 0.08 * math.sin(clamp((k.t - t1) / 0.25) * math.pi) if k.t > t1 else 1
    with k.at(x, y, 0, pop):
        k.text(s, 0, 0, size, color, font, align)
    return s


def label(k, text, x, y, to=None, t0=0.0, size=48, color="text", bg=None, font="label", pad=22, line="text"):
    """A label at (x, y) (its centre), optionally with a leader line to the point `to`."""
    a = ramp(k.t, t0, t0 + 0.3)
    if a <= 0:
        return
    w = k.text_width(text, font, size)
    if to:
        q = ramp(k.t, t0, t0 + 0.45, "out")
        ex, ey = x + (to[0] - x) * q, y + (to[1] - y) * q
        k.line(x, y, ex, ey, line, 4, alpha=a)
        k.circle(ex, ey, 9, line, alpha=a)
    with k.at(x, y, 0, 0.9 + 0.1 * ease(a, "back")):
        if bg:
            k.rect(-w / 2 - pad, -size * 0.85, w + 2 * pad, size * 1.25, bg, r=size * 0.3, alpha=a)
        k.text(text, 0, size * 0.18, size, color, font, "center", alpha=a)


def arrow(k, x1, y1, x2, y2, t0=0.0, t1=0.5, color="accent", width=12, head=36, curve=0.0):
    """An arrow that draws itself from (x1, y1) to (x2, y2). curve bends it (-1..1)."""
    q = ramp(k.t, t0, t1, "out")
    if q <= 0:
        return
    mx, my = (x1 + x2) / 2 - (y2 - y1) * curve * 0.5, (y1 + y2) / 2 + (x2 - x1) * curve * 0.5
    pts = []
    n = 24
    for i in range(int(n * q) + 1):
        u = i / n
        pts.append(((1 - u) ** 2 * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) ** 2 * y1 + 2 * (1 - u) * u * my + u * u * y2))
    if len(pts) > 1:
        k.poly(pts, color, stroke=width, closed=False)
        (ax, ay), (bx, by) = pts[-2], pts[-1]
        ang = math.atan2(by - ay, bx - ax)
        k.poly([(bx + math.cos(ang) * head * 0.4, by + math.sin(ang) * head * 0.4),
                (bx + math.cos(ang + 2.5) * head, by + math.sin(ang + 2.5) * head),
                (bx + math.cos(ang - 2.5) * head, by + math.sin(ang - 2.5) * head)], color)


def bars(k, items, x=140, y=700, w=800, h=600, t0=0.0, stagger=0.15, size=46, horizontal=True, fmt="{:g}"):
    """Bar chart. items: [(label, value, colour), ...]."""
    vmax = max(v for _, v, _ in items) or 1
    n = len(items)
    if horizontal:
        bh = h / n * 0.62
        for i, (lab, v, col) in enumerate(items):
            q = ramp(k.t, t0 + i * stagger, t0 + i * stagger + 0.7, "out")
            by = y + i * h / n
            k.text(lab, x, by - 12, size, "text", "label", "left", alpha=clamp(q * 3))
            k.rect(x, by, max(4, (w - 160) * v / vmax * q), bh, col, r=bh * 0.25)
            k.text(fmt.format(v * q if q < 1 else v), x + (w - 160) * v / vmax * q + 20, by + bh * 0.72, size, "text", "title", "left", alpha=clamp(q * 3))
    else:
        bw = w / n * 0.6
        for i, (lab, v, col) in enumerate(items):
            q = ramp(k.t, t0 + i * stagger, t0 + i * stagger + 0.7, "out")
            bx = x + i * w / n + (w / n - bw) / 2
            bh = (h - 120) * v / vmax * q
            k.rect(bx, y + h - 80 - bh, bw, bh, col, r=bw * 0.12)
            k.text(lab, bx + bw / 2, y + h - 20, size, "text", "label", "center", alpha=clamp(q * 3))
            k.text(fmt.format(v), bx + bw / 2, y + h - 100 - bh, size, "text", "title", "center", alpha=clamp(q * 3))


def icon(k, name, x, y, size=120, color="accent", t0=None, alpha=1.0):
    """A filled icon centred at (x, y). t0: pop in at that time."""
    if name not in ICONS:
        raise KeyError(f"no icon '{name}' ({', '.join(sorted(ICONS))})")
    sc = 1.0
    if t0 is not None:
        sc = ramp(k.t, t0, t0 + 0.35, "back")
        if sc <= 0:
            return
    s = size / 24 * sc
    with k.at(x - 12 * s, y - 12 * s, 0, s):
        k.g.drawPath(svg_path(ICONS[name]), k.paint(color, alpha))
        if name == "clock":
            k.line(12, 12, 12, 6, "paper", 1.6)
            k.line(12, 12, 16, 13, "paper", 1.6)
        if name == "question":
            k.text("?", 12, 17.5, 15, "paper", "title")
    k.subject(x - size / 2, y - size / 2, size, size, "icon:" + name)


def clock(k, x, y, r, h0=0.0, h1=0.0, t0=0.0, t1=1.5, face="paper", ink="ink", accent="accent"):
    """A wall clock whose hands spin from hour h0 to h1."""
    hh = h0 + (h1 - h0) * ramp(k.t, t0, t1)
    k.circle(x, y, r, face)
    k.circle(x, y, r, ink, stroke=r * 0.07)
    for i in range(12):
        a = math.radians(i * 30)
        k.line(x + math.sin(a) * r * 0.78, y - math.cos(a) * r * 0.78, x + math.sin(a) * r * 0.9, y - math.cos(a) * r * 0.9, ink, r * 0.04)
    ah = math.radians(hh * 30)
    am = math.radians((hh % 1) * 360)
    k.line(x, y, x + math.sin(ah) * r * 0.5, y - math.cos(ah) * r * 0.5, ink, r * 0.07)
    k.line(x, y, x + math.sin(am) * r * 0.75, y - math.cos(am) * r * 0.75, accent, r * 0.045)
    k.circle(x, y, r * 0.06, ink)
    k.subject(x - r, y - r, 2 * r, 2 * r, "clock")


def ring(k, x, y, r, frac, t0=0.0, t1=1.0, color="accent", track="ink", width=28):
    """A progress ring filling to frac (0..1)."""
    import skia
    q = frac * ramp(k.t, t0, t1, "out")
    k.circle(x, y, r, track, stroke=width, alpha=0.4)
    p = k.paint(color, stroke=width)
    k.g.drawArc(skia.Rect.MakeLTRB(x - r, y - r, x + r, y + r), -90, 360 * q, False, p)


def card(k, x, y, w, h, color="paper", t0=0.0, r=36, shadow=True):
    """A rounded card that rises in. Returns alpha so content can fade with it."""
    q = ramp(k.t, t0, t0 + 0.4, "out")
    if q <= 0:
        return 0.0
    dy = (1 - q) * 60
    if shadow:
        k.rect(x + 8, y + 18 + dy, w, h, "#000000", r=r, alpha=0.18 * q)
    k.rect(x, y + dy, w, h, color, r=r, alpha=q)
    return q


def strike(k, x1, y, x2, t0, t1=None, color="accent", width=12):
    """A line that strikes through text (a myth being busted)."""
    t1 = t1 if t1 is not None else t0 + 0.3
    q = ramp(k.t, t0, t1, "out")
    if q > 0:
        k.line(x1, y, x1 + (x2 - x1) * q, y, color, width)
