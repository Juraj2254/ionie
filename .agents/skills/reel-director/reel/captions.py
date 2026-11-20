"""Word-timed captions: 1-3 words at a time, the spoken word lit, inside the apps' safe zone."""
from .canvas import clamp, ease, ramp
from .safe import SAFE, CAPTION_Y

PUNCT = ".,!?;:—–"


def chunks(words, max_words=3, max_chars=16):
    out, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        text = " ".join(x["w"] for x in cur)
        nxt = words[i + 1] if i + 1 < len(words) else None
        brk = (len(cur) >= max_words or len(text) >= max_chars or w["w"][-1:] in PUNCT or nxt is None
               or (nxt and nxt["start"] - w["end"] > 0.35) or (nxt and nxt.get("line") != w.get("line")))
        if nxt and not brk and len(text + " " + nxt["w"]) > max_chars + 3:
            brk = True
        if brk:
            out.append(cur)
            cur = []
    res = []
    for i, c in enumerate(out):
        start = c[0]["start"]
        end = out[i + 1][0]["start"] if i + 1 < len(out) else c[-1]["end"] + 0.4
        end = min(end, c[-1]["end"] + 0.6)
        res.append({"words": c, "start": start, "end": end})
    return res


def _case(s, mode):
    return s.upper() if mode == "upper" else s.lower() if mode == "lower" else s


def draw(k, chs, style, emphasis=(), record=None):
    """Draw the caption chunk under the playhead. style: the look's captions dict + plan overrides."""
    T = k.T
    cur = None
    for c in chs:
        if c["start"] <= T < c["end"]:
            cur = c
            break
    if not cur:
        return
    size = style.get("size", 80)
    font = style.get("font", "caption")
    case = style.get("case", "none")
    words = [_case(w["w"], case) for w in cur["words"]]
    emph = {e.lower() for e in emphasis}
    f = k.font(font, size)
    space = f.measureText(" ")
    widths = [f.measureText(w) for w in words]
    total = sum(widths) + space * (len(words) - 1)
    max_w = SAFE["right"] - SAFE["left"] - 60
    if total > max_w:
        size *= max_w / total
        f = k.font(font, size)
        space = f.measureText(" ")
        widths = [f.measureText(w) for w in words]
        total = sum(widths) + space * (len(words) - 1)
    cx = (SAFE["left"] + SAFE["right"]) / 2
    cy = style.get("y", CAPTION_Y)
    pop = ease(clamp((T - cur["start"]) / 0.12), "back") if style.get("pop", True) else 1.0
    sc = 0.86 + 0.14 * pop
    x0 = cx - total / 2
    box_h = size * 1.3
    bx, by, bw, bh = x0 - size * 0.35, cy - box_h * 0.62, total + size * 0.7, box_h
    k.g.save()
    k.g.translate(cx, cy)
    k.g.scale(sc, sc)
    k.g.translate(-cx, -cy)
    if style.get("style") == "box":
        k.rect(bx, by, bw, bh, style.get("box", "paper"), r=size * 0.26)
    x = x0
    base = cy + size * 0.33
    for w, ww, raw in zip(words, widths, cur["words"]):
        spoken = raw["start"] <= T
        current = raw["start"] <= T < raw["end"] + 0.05
        is_emph = raw["w"].lower().strip(PUNCT + "'\"") in emph
        col = style.get("highlight", "accent") if (current or is_emph) else style.get("fill", "text")
        alpha = 1.0 if spoken or not style.get("reveal", False) else 0.0
        if style.get("stroke") and style.get("style") != "box":
            k.text(w, x, base, size, style["stroke"], font, "left", alpha=alpha * 0.55, stroke=size * 0.2)
        k.text(w, x, base, size, col, font, "left", alpha=alpha,
               stroke=size * 0.13 if (style.get("stroke") and style.get("style") != "box") else None,
               stroke_color=style.get("stroke") or "ink")
        x += ww + space
    k.g.restore()
    if record is not None:
        record.setdefault("captions", []).append({"x": bx, "y": by, "w": bw, "h": bh, "t": T})
