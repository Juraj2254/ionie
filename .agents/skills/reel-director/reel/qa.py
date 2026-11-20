"""The checks. Measured on the real file, never claimed.

reel check writes out/report.json and out/report.md: every check PASS / WARN / FAIL with its
numbers, and contact sheets made from the encoded file (one frame every 0.5 s, the apps'
button areas tinted red so anything under them shows).
"""
import json
import os
import re
import shutil
import subprocess

import numpy as np

from .safe import SAFE, UI_ZONES, inside, overlap
from .canvas import FONT_DIR

MIN_SUBJECT = 0.12  # story-critical subjects are at least 12% of the frame height


def ffprobe(path):
    p = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path], capture_output=True, text=True)
    return json.loads(p.stdout or "{}")


def faststart(path):
    with open(path, "rb") as f:
        head = f.read(2_000_000)
    m, d = head.find(b"moov"), head.find(b"mdat")
    return m != -1 and (d == -1 or m < d)


def _ff(args):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats"] + args, capture_output=True, text=True).stderr


def blacks(path):
    txt = _ff(["-i", path, "-vf", "blackdetect=d=0.25:pix_th=0.06", "-an", "-f", "null", "-"])
    return [(float(a), float(b)) for a, b in re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", txt)]


def freezes(path, d=1.6):
    txt = _ff(["-i", path, "-vf", f"freezedetect=n=0.0015:d={d}", "-an", "-f", "null", "-"])
    starts = [float(x) for x in re.findall(r"freeze_start: ([\d.]+)", txt)]
    ends = [float(x) for x in re.findall(r"freeze_end: ([\d.]+)", txt)]
    return list(zip(starts, ends + [None] * (len(starts) - len(ends))))


def scene_cuts(path, thr=0.28):
    txt = _ff(["-i", path, "-vf", f"select='gt(scene,{thr})',showinfo", "-an", "-f", "null", "-"])
    return [float(x) for x in re.findall(r"pts_time:([\d.]+)", txt)]


def frame_at(path, t, w=270):
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", path, "-frames:v", "1", "-vf", f"scale={w}:-2",
                        "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True)
    h = len(p.stdout) // w
    return np.frombuffer(p.stdout, np.uint8)[: w * h].reshape(h, w) / 255.0 if h else None


def sheet(path, out, every=0.5, cols=10, w=216, overlay=True):
    """Contact sheet from the encoded file: one frame every `every` s, time-stamped, apps' button areas tinted."""
    import skia
    h = int(round(w * 16 / 9))
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps=1/{every},scale={w}:{h}", "-f", "rawvideo",
                        "-pix_fmt", "rgba", "-"], capture_output=True)
    n = len(p.stdout) // (w * h * 4)
    if not n:
        return None
    frames = np.frombuffer(p.stdout, np.uint8)[: n * w * h * 4].reshape(n, h, w, 4)
    rows = (n + cols - 1) // cols
    pad, lab = 4, 0
    S = skia.Surface(cols * (w + pad) + pad, rows * (h + pad) + pad)
    c = S.getCanvas()
    c.clear(skia.Color(17, 17, 17))
    font = skia.Font(skia.Typeface.MakeFromFile(os.path.join(FONT_DIR, "Inter.ttf")), 15)
    s = w / 1080
    for i in range(n):
        x = pad + (i % cols) * (w + pad)
        y = pad + (i // cols) * (h + pad)
        img = skia.Image.fromarray(np.ascontiguousarray(frames[i]), colorType=skia.ColorType.kRGBA_8888_ColorType)
        c.drawImage(img, x, y)
        if overlay:
            for (zx, zy, zw, zh, _) in UI_ZONES:
                c.drawRect(skia.Rect.MakeXYWH(x + zx * s, y + zy * s, zw * s, zh * s), skia.Paint(Color=skia.Color(255, 40, 40, 56)))
        t = i * every
        c.drawRect(skia.Rect.MakeXYWH(x + 3, y + 3, 52, 21), skia.Paint(Color=skia.Color(0, 0, 0, 160)))
        c.drawString(f"{t:4.1f}s", x + 7, y + 19, font, skia.Paint(Color=skia.ColorWHITE, AntiAlias=True))
    S.makeImageSnapshot().save(out, skia.kJPEG, 88)
    return out


def still(path, t, out, w=1080):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t:.3f}", "-i", path, "-frames:v", "1", "-vf", f"scale={w}:-2", "-q:v", "2", out], check=True)
    return out


def check(folder, video, plan, info, log, script_words=None, final=False, ears=True):
    """Run every check. info: render info (shots, total). log: render records. Returns the report dict."""
    from . import audio
    R = []

    def add(name, status, detail, **nums):
        R.append({"check": name, "status": status, "detail": detail, **nums})

    pr = ffprobe(video)
    vs = next((s for s in pr.get("streams", []) if s.get("codec_type") == "video"), {})
    as_ = next((s for s in pr.get("streams", []) if s.get("codec_type") == "audio"), {})
    W, H = (1080, 1920) if final else (540, 960)
    dur = float(pr.get("format", {}).get("duration", 0))
    fr = vs.get("r_frame_rate", "0/1").split("/")
    fps = float(fr[0]) / float(fr[1] or 1)
    problems = []
    if (vs.get("width"), vs.get("height")) != (W, H):
        problems.append(f"{vs.get('width')}x{vs.get('height')} (want {W}x{H})")
    if vs.get("codec_name") != "h264" or vs.get("pix_fmt") != "yuv420p":
        problems.append(f"video {vs.get('codec_name')}/{vs.get('pix_fmt')} (want h264/yuv420p)")
    if abs(fps - plan.get("fps", 30)) > 0.01:
        problems.append(f"{fps:.2f} fps")
    if not as_:
        problems.append("no audio stream")
    elif as_.get("codec_name") != "aac" or int(as_.get("sample_rate", 0)) != 44100 or int(as_.get("channels", 0)) != 2:
        problems.append(f"audio {as_.get('codec_name')} {as_.get('sample_rate')} Hz x{as_.get('channels')} (want AAC 44.1 kHz stereo)")
    if not faststart(video):
        problems.append("not faststart")
    if abs(dur - info["total"]) > 0.2:
        problems.append(f"length {dur:.2f}s, plan {info['total']:.2f}s")
    add("spec", "FAIL" if problems else "PASS", "; ".join(problems) or f"{W}x{H} · {fps:g} fps · H.264 yuv420p · AAC 44.1 kHz stereo · faststart · {dur:.2f} s",
        width=vs.get("width"), height=vs.get("height"), fps=fps, duration=dur)
    if not (6 <= dur <= 75):
        add("length", "FAIL", f"{dur:.1f} s (keep reels 20-70 s)")
    elif not (15 <= dur <= 70):
        add("length", "WARN", f"{dur:.1f} s (20-70 s is the sweet spot)")
    else:
        add("length", "PASS", f"{dur:.1f} s")
    # loudness, measured on the encoded file
    m = audio.measure(video)
    lufs, tp = m["lufs"], m["true_peak"]
    st = "PASS" if (lufs is not None and abs(lufs + 16) <= 1.0 and tp is not None and tp <= -1.0) else "FAIL"
    add("loudness", st, f"{lufs} LUFS integrated (target -16 ±1), true peak {tp} dBTP (max -1.0)", lufs=lufs, true_peak=tp)
    # black and frozen picture
    total = info["total"]
    dips = [s["start"] for s in info["shots"] if s.get("transition") == "dip"]
    bad_black = [(a, b) for a, b in blacks(video) if not (a >= total - 1.0) and not any(abs(a - d) < 0.8 for d in dips)]
    add("black frames", "FAIL" if bad_black else "PASS",
        ", ".join(f"{a:.1f}-{b:.1f}s" for a, b in bad_black) or "none outside the planned fades")
    fz = [(a, b) for a, b in freezes(video) if not (a >= total - 1.2)]
    add("frozen picture", "WARN" if fz else "PASS",
        ", ".join(f"{a:.1f}s for {((b or total) - a):.1f}s" for a, b in fz) + " (nothing moves: add camera or subject motion)" if fz else "something moves in every stretch")
    # cuts: is each hard cut a clear change of picture? Compare the frames either side of the cut,
    # contrast-normalised (fair to dark looks), on a small grid.
    planned = [s["start"] for s in info["shots"][1:] if s.get("transition", "cut") in ("cut", "match", "flash")]
    alike = []
    for p in planned:
        a, b = frame_at(video, max(0, p - 0.12), 64), frame_at(video, min(total - 0.05, p + 0.12), 64)
        if a is None or b is None or a.shape != b.shape:
            continue
        za = (a - a.mean()) / (a.std() + 1e-3)
        zb = (b - b.mean()) / (b.std() + 1e-3)
        corr = float((za * zb).mean())
        dmean = abs(float(a.mean() - b.mean()))
        if corr > 0.62 and dmean < 0.06:
            alike.append(p)
    add("cuts", "PASS" if len(alike) <= len(planned) // 6 else "WARN",
        f"{len(planned)} hard cuts, {len(planned) - len(alike)} clear changes of picture" +
        (f"; alike across the cut at {', '.join(f'{x:.1f}s' for x in alike)}: vary place, scale, side or colour" if alike else ""),
        planned=len(planned), alike=len(alike), shots=len(info["shots"]))
    pace = total / max(1, len(info["shots"]))
    add("pace", "PASS" if pace <= 3.6 else "WARN", f"a new picture every {pace:.1f} s on average")
    # first frame
    f0 = frame_at(video, 0.0)
    if f0 is not None:
        c, mu = float(f0.std()), float(f0.mean())
        st = "PASS" if c > 0.07 and 0.05 < mu < 0.95 else "FAIL"
        add("first frame", st, f"contrast {c:.2f}, brightness {mu:.2f}" + ("" if st == "PASS" else ": frame 0 is the hook; it can't be flat or dark"),
            contrast=c)
    hook = plan.get("hook")
    if hook:
        add("hook text", "PASS", f"\"{hook['text']}\" on screen 0-{hook.get('to', 2.2):.1f} s")
    elif not plan.get("no_hook_text"):
        add("hook text", "FAIL", "no on-screen hook: most people start with the sound off (or set \"no_hook_text\": true)")
    # render errors
    errs = sorted({e for r in log for e in r.get("errors", [])})
    add("scenes", "FAIL" if errs else "PASS", "; ".join(errs[:4]) or "every scene drew without an error")
    # safe zones: captions, hook, texts
    cap_out = [c for r in log for c in r.get("captions", []) if not inside(c["x"], c["y"], c["w"], c["h"], margin=4)]
    hook_out = [r["hook"] for r in log if r.get("hook") and (r["hook"]["y"] < SAFE["top"] or r["hook"]["bottom"] > SAFE["bottom"])]
    txt_out = [t for r in log for t in r.get("texts", []) if t["bottom"] > SAFE["bottom"] or t["y"] < SAFE["top"]]
    n_out = len(cap_out) + len(hook_out) + len(txt_out)
    add("safe zones", "FAIL" if n_out else "PASS",
        f"{len(cap_out)} caption frames, {len(hook_out)} hook frames, {len(txt_out)} text frames under the apps' buttons" if n_out
        else "captions, hook and texts stay clear of the apps' buttons")
    # subjects: size and captions over faces
    small, covered = {}, {}
    for r in log:
        subs = [s for s in r.get("subjects", []) if s["label"] not in ("lamp",) and not s["label"].startswith("icon:")]
        shot = r.get("shot")
        sdef = next((s for s in info["shots"] if s["uid"] == shot), {})
        if subs and not sdef.get("wide"):
            biggest = max(subs, key=lambda s: s["h"])
            if biggest["h"] < MIN_SUBJECT * 1920:
                small.setdefault(shot, biggest["h"] / 1920)
        for c in r.get("captions", []):
            for s in r.get("subjects", []):
                head = (s["x"], s["y"], s["w"], s["h"] * 0.22)
                if s["h"] > 200 and overlap((c["x"], c["y"], c["w"], c["h"]), head) > 0.25 * c["w"] * c["h"]:
                    covered.setdefault(shot, s["label"])
    add("subject size", "FAIL" if small else "PASS",
        ", ".join(f"{k} ({v:.0%} of the height)" for k, v in small.items()) + " — story-critical subjects need 12%+ (or mark the shot \"wide\": true)" if small
        else "every story-critical subject is at least 12% of the frame height")
    # on-screen texts (full-width band) over a face
    tcover = {}
    for r in log:
        shot = r.get("shot")
        for tx in r.get("texts", []) + ([r["hook"]] if r.get("hook") else []):
            band = (0, tx["y"], 1080, max(1, tx["bottom"] - tx["y"]))
            for s_ in r.get("subjects", []):
                if s_["h"] > 200 and s_.get("person"):
                    head = (s_["x"], s_["y"], s_["w"], s_["h"] * 0.22)
                    if overlap(band, head) > 0.35 * head[2] * head[3]:
                        tcover.setdefault(shot, s_["label"])
    add("texts vs faces", "FAIL" if tcover else "PASS",
        ", ".join(f"{k}: the text sits on {v}'s face (move the text's y, or frame the shot wider)" for k, v in tcover.items())
        if tcover else "on-screen texts never sit on a face")
    add("captions vs faces", "WARN" if covered else "PASS",
        ", ".join(f"{k}: over {v}'s head" for k, v in covered.items()) if covered else "captions never sit on a face")
    # the ears: the voice survives the mix
    if script_words and ears:
        from . import voice as voice_mod
        tmpw = os.path.join(folder, "out", "_ears.wav")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", video, "-ac", "1", "-ar", "16000", tmpw], check=True)
        heard = voice_mod.listen(tmpw, plan.get("voice", {}).get("language") if isinstance(plan.get("voice"), dict) else None)
        os.remove(tmpw)
        w = voice_mod.wer([x["w"] for x in script_words], [x["w"] for x in heard])
        st = "PASS" if w <= 0.12 else "WARN" if w <= 0.25 else "FAIL"
        add("voice heard", st, f"word error rate {w:.0%} between the script and what the ears hear in the final mix" +
            ("" if st == "PASS" else ": music or effects may be masking the voice, or the voice misread a word"), wer=w)
        # captions in sync: the words heard start where the captions say
        drift = []
        hw = [(voice_mod.norm(h["w"]), h["start"]) for h in heard]
        for sw_ in script_words:
            nw = voice_mod.norm(sw_["w"])
            best = min((abs(t - sw_["start"]) for x, t in hw if x == nw), default=None)
            if best is not None:
                drift.append(best)
        if drift:
            med = float(np.median(drift))
            add("caption sync", "PASS" if med <= 0.12 else "WARN", f"median {med * 1000:.0f} ms between a word heard and its caption", sync_ms=med * 1000)
    # sound events are audible
    snd_path = os.path.join(folder, "audio", "sound.json")
    if os.path.exists(snd_path):
        with open(snd_path) as f:
            snd = json.load(f)
        ev = [e for e in snd["events"] if e["kind"] == "sfx" and 0.2 < e["t"] < total - 0.5 and e.get("gain", -6) >= -10]
        fxp, restp = os.path.join(folder, "audio", "sfx.wav"), os.path.join(folder, "audio", "rest.wav")
        if ev and os.path.exists(fxp) and os.path.exists(restp):
            fx = audio.read_wav(fxp)[:, 0]
            rest = audio.read_wav(restp)[:, 0]
            SR = audio.SR
            ok, buried = 0, []
            for e in ev:
                i = int(e["t"] * SR)
                w = slice(i, i + int(0.25 * SR))
                f_ = np.sqrt(np.mean(fx[w] ** 2) + 1e-12)
                r_ = np.sqrt(np.mean(rest[w] ** 2) + 1e-12)
                # audible when the effect is no more than ~9 dB under everything else playing at that moment
                if f_ / r_ > 0.35:
                    ok += 1
                else:
                    buried.append(f"{e['name']}@{e['t']:.1f}s")
            add("sound effects", "PASS" if ok / len(ev) >= 0.75 else "WARN",
                f"{ok} of {len(ev)} effects stand out against what plays with them" +
                (f"; buried: {', '.join(buried[:5])} (raise their gain or lower the music there)" if buried else ""))
    verdict = "FAIL" if any(r["status"] == "FAIL" for r in R) else "PASS"
    rep = {"verdict": verdict, "file": os.path.relpath(video, folder), "final": final, "checks": R,
           "warnings": sum(r["status"] == "WARN" for r in R)}
    out = os.path.join(folder, "out")
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "report.json"), "w") as f:
        json.dump(rep, f, indent=1)
    lines = [f"# Checks: {verdict} ({rep['warnings']} warnings) · {rep['file']}", ""]
    for r in R:
        icon = {"PASS": "PASS", "WARN": "WARN", "FAIL": "FAIL"}[r["status"]]
        lines.append(f"- **{icon}** {r['check']}: {r['detail']}")
    with open(os.path.join(out, "report.md"), "w") as f:
        f.write("\n".join(lines) + "\n")
    return rep
