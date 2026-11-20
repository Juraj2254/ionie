"""Frames: draw every frame from the plan and scenes.py, finish it, encode it.

Rendering is split into contiguous segments, one process each, each piping raw
frames into its own ffmpeg; the segments are joined without re-encoding.
"""
import importlib.util
import json
import math
import os
import random
import shutil
import subprocess
import sys
import tempfile
import time
import zlib
from multiprocessing import get_context

import numpy as np
import skia

from . import recipes, captions as cap
from . import explain
from . import looks as looks_mod
from . import plan as plan_mod
from .canvas import K, W, H, clamp, ease, hex_rgba, ramp, to_skcolor
from .safe import SAFE, HOOK_Y

SIZES = {"preview": 0.5, "final": 1.0, "draft": 0.33}
END_FADE = 0.7


def load_scenes(folder):
    path = os.path.join(folder, "scenes.py")
    if not os.path.exists(path):
        return {}  # a reel made only of recipes needs no scenes.py
    spec = importlib.util.spec_from_file_location(f"scenes_{zlib.crc32(path.encode())}", path)
    mod = importlib.util.module_from_spec(spec)
    sys.path.insert(0, folder)
    spec.loader.exec_module(mod)
    table = dict(getattr(mod, "SCENES", {}))
    for name in dir(mod):
        obj = getattr(mod, name)
        if callable(obj) and not name.startswith("_") and getattr(obj, "__module__", None) == mod.__name__:
            table.setdefault(name, obj)
    return table


# ---------------------------------------------------------------- textures (made once per process)

_TEX = {}


def _noise_image(key, size, seed, kind):
    if key in _TEX:
        return _TEX[key]
    rng = np.random.default_rng(seed)
    if kind == "grain":
        n = rng.normal(0.5, 0.18, (size, size)).clip(0, 1)
    else:  # paper: soft blotches + fibres
        from scipy import ndimage
        n = np.zeros((size, size))
        for octave, amp in ((8, 0.5), (32, 0.3), (128, 0.2)):
            small = rng.random((octave, octave))
            small = np.pad(small, 1, mode="wrap")
            rep = ndimage.zoom(small, (size + 2 * size // octave) / (octave + 2), order=3)
            o = size // octave
            n += amp * rep[o:o + size, o:o + size]
        n = ndimage.gaussian_filter(n, 2, mode="wrap")
        n = (n - n.min()) / (np.ptp(n) or 1)
        n = 0.5 + (n - 0.5) * 0.6 + rng.normal(0, 0.05, (size, size))
        n = n.clip(0, 1)
    g = (n * 255).astype(np.uint8)
    rgba = np.dstack([g, g, g, np.full_like(g, 255)])
    img = skia.Image.fromarray(np.ascontiguousarray(rgba), colorType=skia.ColorType.kRGBA_8888_ColorType)
    _TEX[key] = img
    return img


def _tile(canvas, img, alpha, blend, dx=0, dy=0, scale=1.0, w=W, h=H):
    m = skia.Matrix()
    m.setScale(scale, scale)
    m.postTranslate(dx, dy)
    sh = img.makeShader(skia.TileMode.kRepeat, skia.TileMode.kRepeat, skia.SamplingOptions(skia.FilterMode.kLinear), m)
    p = skia.Paint(Shader=sh, BlendMode=getattr(skia.BlendMode, blend))
    p.setAlphaf(alpha)
    canvas.drawRect(skia.Rect.MakeWH(w, h), p)


def _color_matrix(sat, contrast):
    lr, lg, lb = 0.2126, 0.7152, 0.0722
    s = sat
    m = [
        lr * (1 - s) + s, lg * (1 - s), lb * (1 - s), 0, 0,
        lr * (1 - s), lg * (1 - s) + s, lb * (1 - s), 0, 0,
        lr * (1 - s), lg * (1 - s), lb * (1 - s) + s, 0, 0,
        0, 0, 0, 1, 0,
    ]
    c = contrast
    off = 0.5 * (1 - c)
    for row in range(3):
        for col in range(3):
            m[row * 5 + col] *= c
        m[row * 5 + 4] = off
    return m


def finish(surface, look, frame_index, scale, seed):
    """Grade, bloom, vignette, paper, grain, pixelation: the look's finish, applied in place."""
    post = look.get("post", {})
    c = surface.getCanvas()
    w, h = surface.width(), surface.height()
    img = surface.makeImageSnapshot()
    sat, con = post.get("saturation", 1.0), post.get("contrast", 1.0)
    if sat != 1.0 or con != 1.0:
        c.clear(skia.ColorBLACK)
        c.drawImage(img, 0, 0, skia.SamplingOptions(), skia.Paint(ColorFilter=skia.ColorFilters.Matrix(_color_matrix(sat, con))))
        img = surface.makeImageSnapshot()
    if post.get("tint_amt"):
        p = skia.Paint(Color=to_skcolor(hex_rgba(post["tint"])), BlendMode=skia.BlendMode.kSoftLight)
        p.setAlphaf(clamp(post["tint_amt"] * 4))
        c.drawRect(skia.Rect.MakeWH(w, h), p)
    if post.get("bloom"):
        thr = 0.62
        k = 1 / (1 - thr)
        cm = [
            k, 0, 0, 0, -thr * k,
            0, k, 0, 0, -thr * k,
            0, 0, k, 0, -thr * k,
            0, 0, 0, 1, 0]
        bp = skia.Paint(ColorFilter=skia.ColorFilters.Matrix(cm), ImageFilter=skia.ImageFilters.Blur(28 * scale, 28 * scale),
                        BlendMode=skia.BlendMode.kPlus)
        bp.setAlphaf(clamp(post["bloom"]))
        c.drawImage(img, 0, 0, skia.SamplingOptions(), bp)
    if look.get("paper"):
        tex = _noise_image(("paper", seed), 512, seed + 3, "paper")
        _tile(c, tex, look["paper"] * 0.55, "kMultiply", scale=scale * 1.6, w=w, h=h)
        _tile(c, tex, look["paper"] * 0.25, "kOverlay", scale=scale * 1.6, w=w, h=h)
    if post.get("vignette"):
        v = post["vignette"]
        sh = skia.GradientShader.MakeRadial(skia.Point(w / 2, h * 0.48), math.hypot(w, h) * 0.56,
                                            [to_skcolor((0, 0, 0, 0)), to_skcolor((0, 0, 0, 0)), to_skcolor((0, 0, 0, v))], [0.0, 0.55, 1.0])
        c.drawRect(skia.Rect.MakeWH(w, h), skia.Paint(Shader=sh))
    if post.get("grain"):
        tex = _noise_image(("grain", seed), 256, seed, "grain")
        r = random.Random(f"grain:{seed}:{frame_index if not look.get('twos') else frame_index // 2}")
        _tile(c, tex, post["grain"] * 2.2, "kOverlay", dx=r.uniform(0, 256), dy=r.uniform(0, 256), scale=max(1.0, scale * 1.2), w=w, h=h)
    if post.get("pixel"):
        px = max(1, int(post["pixel"] * scale))
        img = surface.makeImageSnapshot()
        small = img.resize(max(1, w // px), max(1, h // px), skia.SamplingOptions(skia.FilterMode.kLinear))
        c.clear(skia.ColorBLACK)
        c.drawImageRect(small, skia.Rect.MakeWH(w, h), skia.SamplingOptions(skia.FilterMode.kNearest))


# ---------------------------------------------------------------- one frame

class Frame:
    def __init__(self, folder, size="preview"):
        self.folder = folder
        self.plan = plan_mod.load(folder)
        self.look = looks_mod.resolve(self.plan.get("look"))
        self.words = plan_mod.load_words(folder)
        self.shots, self.total = plan_mod.timeline(self.plan, self.words)
        self.scenes = load_scenes(folder)
        self.fps = int(self.plan.get("fps", 30))
        self.scale = SIZES.get(size, size if isinstance(size, float) else 0.5)
        self.w, self.h = int(round(W * self.scale)), int(round(H * self.scale))
        self.w -= self.w % 2
        self.h -= self.h % 2
        self.seed = int(self.plan.get("seed", 7))
        self.surface = skia.Surface(self.w, self.h)
        self.tmp = skia.Surface(self.w, self.h)
        self.chunks = cap.chunks(self.words, **self.plan.get("captions", {}).get("chunk", {})) if self.words else []
        cstyle = dict(self.look.get("captions", {}))
        cstyle.update({k: v for k, v in self.plan.get("captions", {}).items() if k != "chunk"})
        self.cstyle = cstyle
        self.nframes = int(math.ceil(self.total * self.fps))

    def shot_at(self, T):
        for i, s in enumerate(self.shots):
            if s["start"] <= T < s["end"]:
                return i
        return len(self.shots) - 1

    def _draw_shot(self, surface, i, T, record):
        s = self.shots[i]
        c = surface.getCanvas()
        c.save()
        c.clear(to_skcolor(hex_rgba(self.look["palette"]["bg"])))
        c.scale(self.scale, self.scale)
        Ts = T
        if self.look.get("twos"):
            Ts = math.floor(T * 12) / 12.0
        t = max(0.0, Ts - s["start"])
        k = K(c, self.look, self.plan, s, t, Ts, self.fps, self.scale, self.seed, self.plan.get("cast", {}), self.words, record)
        k.scenes = self.scenes
        fn = (lambda kk, _s=s: recipes.draw(kk, _s)) if s.get("recipe") else self.scenes.get(s.get("scene", s["id"]))
        if fn is None:
            c.clear(skia.Color(200, 30, 30))
            record.setdefault("errors", []).append(f"no scene '{s.get('scene')}'")
        else:
            try:
                fn(k)
            except Exception as e:  # a broken scene shows red and is reported, it doesn't kill the render
                import traceback
                c.restore()
                c.save()
                c.clear(skia.Color(200, 30, 30))
                record.setdefault("errors", []).append(f"scene '{s.get('scene')}' at {T:.2f}s: {type(e).__name__}: {e} | " +
                                                       traceback.format_exc().strip().splitlines()[-3].strip())
        c.restore()

    def render(self, fi, record=None):
        """Draw frame fi into self.surface and return it."""
        record = record if record is not None else {}
        T = fi / self.fps
        i = self.shot_at(T)
        s = self.shots[i]
        surf = self.surface
        self._draw_shot(surf, i, T, record)
        # transitions: the incoming shot's "transition" decides how it enters
        blend = None
        if i + 1 < len(self.shots):
            nxt = self.shots[i + 1]
            tr = nxt.get("transition", "cut")
            d = plan_mod.TRANSITIONS.get(tr, 0)
            if d and T > s["end"] - d / 2:
                blend = (i, i + 1, (T - (s["end"] - d / 2)) / d, tr)
        if blend is None and i > 0:
            tr = s.get("transition", "cut")
            d = plan_mod.TRANSITIONS.get(tr, 0)
            if d and T < s["start"] + d / 2:
                blend = (i - 1, i, 0.5 + (T - s["start"]) / d, tr)
        if blend:
            a, b, q, tr = blend
            q = clamp(q)
            # draw the other shot into tmp
            other = b if a == i else a
            self._draw_shot(self.tmp, other, T, {})
            img_this = surf.makeImageSnapshot()
            img_other = self.tmp.makeImageSnapshot()
            img_a, img_b = (img_this, img_other) if a == i else (img_other, img_this)
            c = surf.getCanvas()
            c.clear(skia.ColorBLACK)
            if tr == "fade":
                c.drawImage(img_a, 0, 0)
                p = skia.Paint()
                p.setAlphaf(ease(q))
                c.drawImage(img_b, 0, 0, skia.SamplingOptions(), p)
            elif tr == "dip":
                if q < 0.5:
                    p = skia.Paint(); p.setAlphaf(1 - ease(q * 2)); c.drawImage(img_a, 0, 0, skia.SamplingOptions(), p)
                else:
                    p = skia.Paint(); p.setAlphaf(ease((q - 0.5) * 2)); c.drawImage(img_b, 0, 0, skia.SamplingOptions(), p)
            elif tr == "flash":
                c.drawImage(img_a if q < 0.5 else img_b, 0, 0)
                p = skia.Paint(Color=skia.ColorWHITE)
                p.setAlphaf(1 - abs(q - 0.5) * 2)
                c.drawRect(skia.Rect.MakeWH(self.w, self.h), p)
            elif tr == "whip":
                e = ease(q)
                blur = skia.ImageFilters.Blur(60 * self.scale * math.sin(q * math.pi) + 0.1, 0.1)
                c.drawImage(img_a, -e * self.w, 0, skia.SamplingOptions(), skia.Paint(ImageFilter=blur))
                c.drawImage(img_b, (1 - e) * self.w, 0, skia.SamplingOptions(), skia.Paint(ImageFilter=blur))
        finish(surf, self.look, fi, self.scale, self.seed)
        # overlays in screen space: hook, timed texts, captions
        c = surf.getCanvas()
        c.save()
        c.scale(self.scale, self.scale)
        ov = {"id": "overlay", "start": 0.0, "end": self.total}
        k = K(c, self.look, self.plan, ov, T, T, self.fps, self.scale, self.seed, self.plan.get("cast", {}), self.words, None)
        k._cam = {"zoom": 1.0, "x": 0.0, "y": 0.0, "rot": 0.0}
        hook = self.plan.get("hook")
        if hook and T < hook.get("to", 2.2) + 0.25:
            out = clamp((hook.get("to", 2.2) + 0.25 - T) / 0.25)
            with k.fade(out):
                hs = hook.get("size", 104)
                if hook.get("plate", True):  # a plate under the hook: frame 0 must read on any picture
                    from .canvas import hex_rgba
                    hx_ = (SAFE["left"] + SAFE["right"]) / 2
                    mw = SAFE["right"] - SAFE["left"] - 40
                    lines = k.wrap(hook["text"], mw, hs, hook.get("font", "hook"))
                    wmax = max(k.text_width(l, hook.get("font", "hook"), hs) for l in lines) + hs * 0.9
                    hh = len(lines) * hs * 1.05 + hs * 0.55
                    tc = k.pal.get(hook.get("color", "text"), hook.get("color", "text"))
                    r_, g_, b_, _ = hex_rgba(tc[0] if isinstance(tc, list) else tc)
                    light = 0.2126 * r_ + 0.7152 * g_ + 0.0722 * b_ > 0.5
                    k.rect(hx_ - wmax / 2, hook.get("y", HOOK_Y) + hs * 0.8 - hs * 0.95, wmax, hh, "ink" if light else "paper",
                           r=hs * 0.3, alpha=0.45 if light else 0.78)
                yb = explain.title(k, hook["text"], x=(SAFE["left"] + SAFE["right"]) / 2, y=hook.get("y", HOOK_Y) + hs * 0.8,
                                   size=hs, color=hook.get("color", "text"), font=hook.get("font", "hook"), t0=hook.get("from", 0.0) - 0.0,
                                   anim=hook.get("anim", "pop" if hook.get("from", 0) > 0 else "none"),
                                   max_w=SAFE["right"] - SAFE["left"] - 40, highlight=hook.get("highlight"),
                                   stroke=hs * 0.07 if hook.get("stroke", True) else None, stagger=0.05)
            record.setdefault("hook", {"y": hook.get("y", HOOK_Y), "bottom": yb})
        for tx in self.plan.get("texts", []):
            if tx.get("from", 0) <= T < tx.get("to", 0) + 0.2:
                out = clamp((tx.get("to", 0) + 0.2 - T) / 0.2)
                k.t = T - tx.get("from", 0)
                with k.fade(out):
                    size = max(72, tx.get("size", 88))
                    if tx.get("plate", True):  # a soft plate under the words: they read over any picture
                        lines = k.wrap(tx["text"], tx.get("max_w", SAFE["right"] - SAFE["left"] - 40), size, tx.get("font", "hook"))
                        wmax = max(k.text_width(l, tx.get("font", "hook"), size) for l in lines) + size * 0.9
                        hh = len(lines) * size * 1.05 + size * 0.55
                        y0 = tx.get("y", 520) + size * 0.8 - size * 0.95
                        from .canvas import hex_rgba
                        tc = k.pal.get(tx.get("color", "text"), tx.get("color", "text"))
                        r_, g_, b_, _ = hex_rgba(tc[0] if isinstance(tc, list) else tc)
                        light = 0.2126 * r_ + 0.7152 * g_ + 0.0722 * b_ > 0.5
                        k.rect(tx.get("x", (SAFE["left"] + SAFE["right"]) / 2) - wmax / 2, y0, wmax, hh, "ink" if light else "paper",
                               r=size * 0.3, alpha=(0.5 if light else 0.78) * clamp(k.t / 0.25))
                    yb = explain.title(k, tx["text"], x=tx.get("x", (SAFE["left"] + SAFE["right"]) / 2), y=tx.get("y", 520) + size * 0.8,
                                       size=size, color=tx.get("color", "text"), font=tx.get("font", "hook"),
                                       anim=tx.get("anim", "rise"), max_w=tx.get("max_w", SAFE["right"] - SAFE["left"] - 40),
                                       highlight=tx.get("highlight"), stroke=size * 0.07 if tx.get("stroke", True) else None)
                record.setdefault("texts", []).append({"y": tx.get("y", 520), "bottom": yb, "t": T})
        k.t = T
        if self.chunks and self.cstyle.get("style") != "none":
            cap.draw(k, self.chunks, self.cstyle, self.plan.get("captions", {}).get("emphasis", []), record)
        c.restore()
        # the ending: picture fades out over the last 0.7 s (sound does too)
        if self.plan.get("end_fade", True):
            tail = self.total - T
            if tail < END_FADE:
                p = skia.Paint(Color=skia.ColorBLACK)
                p.setAlphaf(clamp(1 - tail / END_FADE))
                c.drawRect(skia.Rect.MakeWH(self.w, self.h), p)
        record["shot"] = s["uid"]
        return surf

    def pixels(self, fi, record=None):
        surf = self.render(fi, record)
        return surf.makeImageSnapshot().toarray(colorType=skia.ColorType.kRGBA_8888_ColorType)

    def png(self, fi, path, record=None):
        self.render(fi, record)
        self.surface.makeImageSnapshot().save(path, skia.kPNG)


# ---------------------------------------------------------------- the video

def _ffmpeg():
    exe = shutil.which("ffmpeg")
    if not exe:
        raise SystemExit("ffmpeg not found: run `reel doctor`")
    return exe


def _segment(args):
    folder, size, start, end, out, crf, sample_every = args
    fr = Frame(folder, size)
    cmd = [_ffmpeg(), "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{fr.w}x{fr.h}",
           "-r", str(fr.fps), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", str(crf),
           "-pix_fmt", "yuv420p", "-g", str(fr.fps * 2), out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    log = []
    for fi in range(start, end):
        rec = {}
        arr = fr.pixels(fi, rec)
        p.stdin.write(arr.tobytes())
        if fi % sample_every == 0 or rec.get("errors"):
            rec["frame"] = fi
            rec["T"] = fi / fr.fps
            log.append(rec)
    p.stdin.close()
    p.wait()
    if p.returncode:
        raise RuntimeError(f"ffmpeg failed on segment {start}-{end}")
    return log


def video(folder, size="preview", out=None, workers=None, crf=None, progress=True):
    """Render the silent picture to out (mp4). Returns (path, log, frame info)."""
    fr = Frame(folder, size)
    n = fr.nframes
    workers = workers or max(1, min(os.cpu_count() or 2, 10, n // 30 or 1))
    crf = crf or (20 if size == "final" else 23)
    tmpd = tempfile.mkdtemp(prefix="reel-")
    bounds = [round(n * i / workers) for i in range(workers + 1)]
    jobs = [(folder, size, bounds[i], bounds[i + 1], os.path.join(tmpd, f"seg{i:03d}.mp4"), crf, max(1, fr.fps // 2))
            for i in range(workers) if bounds[i + 1] > bounds[i]]
    t0 = time.time()
    log = []
    if len(jobs) == 1:
        log = _segment(jobs[0])
    else:
        with get_context("spawn").Pool(len(jobs)) as pool:
            for part in pool.imap(_segment, jobs):
                log.extend(part)
                if progress:
                    print(f"  … {len(log) / max(1, n / max(1, fr.fps // 2)):.0%}", flush=True)
    lst = os.path.join(tmpd, "list.txt")
    with open(lst, "w") as f:
        for j in jobs:
            f.write(f"file '{j[4]}'\n")
    out = out or os.path.join(folder, "out", f"picture-{size}.mp4")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run([_ffmpeg(), "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out], check=True)
    shutil.rmtree(tmpd, ignore_errors=True)
    log.sort(key=lambda r: r["frame"])
    return out, log, {"frames": n, "fps": fr.fps, "seconds": time.time() - t0, "w": fr.w, "h": fr.h, "total": fr.total,
                      "shots": [{k: s[k] for k in ("uid", "id", "scene", "start", "end") if k in s} | {"transition": s.get("transition", "cut"), "wide": s.get("wide", False)} for s in fr.shots]}


def mux(picture, audio, out):
    subprocess.run([_ffmpeg(), "-y", "-loglevel", "error", "-i", picture, "-i", audio, "-map", "0:v:0", "-map", "1:a:0",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-ac", "2",
                    "-movflags", "+faststart", "-shortest", out], check=True)
    return out
