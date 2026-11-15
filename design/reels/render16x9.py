"""Renders a reel folder at 16:9 with the reel-director kit, which itself only does 9:16.

The kit keeps its frame size in module globals (W, H = 1080, 1920); this script switches them to
1920 x 1080 before anything is drawn, then reuses the kit's frame renderer, sound mix and ffmpeg.
The kit's checks assume a vertical phone video (app button zones), so they are not run; look at
out/sheet.jpg instead.

Run with the kit's Python:
  ~/.cache/reel-director/venv/bin/python design/reels/render16x9.py design/reels/0-anketa-uvod [frames|preview|final]
"""
import math
import os
import subprocess
import sys

KIT = os.path.expanduser("~/tools/reel-director-kit")
sys.path.insert(0, KIT)
os.environ["PATH"] = os.path.expanduser("~/.cache/reel-director/bin") + os.pathsep + os.environ["PATH"]

from reel import canvas, explain, recipes, render, sets  # noqa: E402
from reel import audio, plan as plan_mod  # noqa: E402

W, H = 1920, 1080
for mod in (canvas, render, sets, recipes, explain):
    if hasattr(mod, "W"):
        mod.W = W
    if hasattr(mod, "H"):
        mod.H = H
canvas.K.W, canvas.K.H = W, H
render.SIZES = {"preview": 0.5, "final": 1.0, "frames": 0.5}
# Captions and timed texts wrap inside SAFE; widen it from the phone column to a 16:9 subtitle band.
# (Same dict object everywhere it was imported, so mutating it is enough.)
from reel import safe  # noqa: E402
safe.SAFE.update({"left": 200, "right": 1720, "top": 60, "bottom": 1040})


def sheet(fr, out, every=1.0, cols=6):
    """One frame every `every` seconds, tiled, for looking at the whole video at once."""
    import skia
    times = [i * every for i in range(int(fr.total / every) + 1)]
    tw, th = fr.w // 2, fr.h // 2
    rows = math.ceil(len(times) / cols)
    surf = skia.Surface(tw * cols, th * rows)
    c = surf.getCanvas()
    c.clear(skia.ColorBLACK)
    for n, t in enumerate(times):
        img = fr.render(min(fr.nframes - 1, int(t * fr.fps))).makeImageSnapshot()
        c.drawImageRect(img, skia.Rect.MakeXYWH((n % cols) * tw, (n // cols) * th, tw, th))
        c.drawString(f"{t:.0f}s", (n % cols) * tw + 10, (n // cols) * th + 30, skia.Font(None, 26), skia.Paint(Color=skia.ColorWHITE))
    surf.makeImageSnapshot().save(out, skia.kJPEG)


def main(folder, mode="preview"):
    folder = os.path.abspath(folder)
    os.makedirs(os.path.join(folder, "out"), exist_ok=True)
    size = "final" if mode == "final" else "preview"
    fr = render.Frame(folder, size)
    errors = []
    sheet(fr, os.path.join(folder, "out", "sheet.jpg"))
    if mode == "frames":
        print("ok", os.path.join(folder, "out", "sheet.jpg"))
        return
    picture, log, info = render.video(folder, size, progress=False)
    errors = [e for r in log for e in r.get("errors", [])]
    plan = plan_mod.load(folder)
    shots, total = plan_mod.timeline(plan, plan_mod.load_words(folder))
    mix, _ = audio.build(folder, plan, shots, total)
    out = os.path.join(folder, "out", "final-16x9.mp4" if size == "final" else "preview-16x9.mp4")
    render.mux(picture, mix, out)
    probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate:format=duration",
                            "-of", "compact", out], capture_output=True, text=True).stdout.strip()
    print(probe)
    print("errors:", errors[:5] or "none")
    print("ok", out)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "preview")
