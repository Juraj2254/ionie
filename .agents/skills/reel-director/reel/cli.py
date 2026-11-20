"""reel: the command line.

  reel setup                   once, after install.sh: install what's missing, draw a test reel, one READY line
  reel doctor [--fix]          check (and install) what the kit needs
  reel new DIR --look noir     start a reel folder (reel.json made of recipes; --code adds a scenes.py)
  reel recipes                 the ready-made shots (fill them in from reel.json, no code)
  reel looks | moods | sounds  what's available
  reel lint DIR                check the plan before rendering
  reel voice DIR               make the voiceover and its word timings
  reel frames DIR              one still per shot -> out/frames.jpg (fast: look before you render)
  reel still DIR T             one full-size frame at T seconds -> out/still-T.png
  reel render DIR [--final]    picture + sound + checks -> out/preview.mp4 (540x960) or out/final.mp4 (1080x1920)
  reel check DIR [--final]     re-run the checks on the last render
  reel pack DIR                the hand-over: master, chat copy, cover, captions, post.md
  reel gate DIR                did the last preview pass every check? one line: GATE PASS / GATE FAIL
  reel claude                  is Claude available on this computer? one line: CLAUDE READY / CLAUDE OFF
  reel make DIR                Claude makes (or fixes) the reel from DIR/task.md, with its own retry; one verdict line
  reel critic DIR              a fresh Claude scores the reel out of 20; one line: CRITIC n/20
"""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def say(*a):
    print(*a, flush=True)


# ---------------------------------------------------------------- doctor

REQUIRED = [("skia", "skia-python"), ("numpy", "numpy"), ("scipy", "scipy"), ("soundfile", "soundfile")]
OPTIONAL = [("kokoro_onnx", "kokoro-onnx", "the free local voice"), ("faster_whisper", "faster-whisper", "the ears (word timings, listen-back check)")]


def _has(mod):
    try:
        __import__(mod)
        return True
    except Exception:
        return False


def doctor(fix=False):
    ok = True
    v = sys.version_info
    say(f"{'ok ' if v >= (3, 10) else 'NO '} python {v.major}.{v.minor} ({sys.executable})")
    if v < (3, 10):
        ok = False
    missing = []
    for mod, pkg in REQUIRED:
        try:
            __import__(mod)
            say(f"ok  {pkg}")
        except Exception:
            say(f"NO  {pkg}")
            missing.append(pkg)
    for mod, pkg, why in OPTIONAL:
        try:
            __import__(mod)
            say(f"ok  {pkg} ({why})")
        except Exception:
            say(f"--  {pkg} missing: {why}")
            missing.append(pkg)
    if missing and fix:
        say(f"installing {', '.join(missing)} …")
        r = subprocess.run([sys.executable, "-m", "pip", "install", "-q"] + missing)
        if r.returncode:
            say("pip failed; try: uv pip install -p " + sys.executable + " " + " ".join(missing))
            ok = False
        else:
            import importlib
            importlib.invalidate_caches()
            for mod, pkg in REQUIRED:
                if pkg in missing and not _has(mod):
                    ok = False
    elif missing and any(p for _, p in REQUIRED if p in missing):
        ok = False
    ears_voice = all(_has(mod) for mod, _, _ in OPTIONAL)
    for exe in ("ffmpeg", "ffprobe"):
        path = shutil.which(exe)
        if path:
            ver = subprocess.run([exe, "-version"], capture_output=True, text=True).stdout.split("\n")[0][:60]
            say(f"ok  {exe}: {ver}")
        else:
            say(f"NO  {exe} not found (install.sh fetches a static build on Linux; `brew install ffmpeg` on a Mac)")
            ok = False
    fonts = os.listdir(os.path.join(KIT, "fonts"))
    say(f"ok  {len([f for f in fonts if f.endswith('.ttf')])} fonts")
    say(f"{'ok ' if os.environ.get('ELEVENLABS_API_KEY') else '-- '} ElevenLabs key {'present' if os.environ.get('ELEVENLABS_API_KEY') else 'not set (the free local voice is used)'}")
    if not ok:
        say("NOT READY")
    elif ears_voice:
        say("READY")
    else:
        say("READY (silent reels only: talking reels need kokoro-onnx and faster-whisper; run reel doctor --fix)")
    return ok


# ---------------------------------------------------------------- new

TEMPLATE_SCENES = '''"""Scenes for {title}. One function per shot; k is the drawing context (see the API reference)."""


def opening(k):
    k.sky(stars=30)
    with k.layer(0.4):
        k.ridges(y=1150)
    with k.layer(1.0):
        k.ground(1480, "ground")
        k.walk("hero", 160, 620, 1480, 520)


def closer(k):
    k.sky()
    with k.layer(1.0):
        k.ground(1480, "ground")
        k.person("hero", 540, 1480, 640, pose="cheer", emotion="happy")
'''


def new(folder, look, talking, force=False, code=False):
    if os.path.exists(os.path.join(folder, "reel.json")) and not force:
        say(f"{folder} already has a reel.json: not overwriting it (your plan stays as it is). "
            "Edit it, pick a new folder, or add --force to start this one over.")
        sys.exit(1)
    os.makedirs(folder, exist_ok=True)
    import re as _re
    title = _re.sub(r"^\d+[-_ ]+", "", os.path.basename(os.path.abspath(folder))).replace("-", " ").title()
    plan = {
        "title": title, "look": look, "fps": 30, "seed": 7,
        "cast": {"hero": {"build": "average", "top": "accent", "bottom": "#2A2F3A", "hair": {"style": "short", "color": "#2B1D14"}}},
        "hook": {"text": "Write a 3-7 word hook", "to": 2.0},
        "beats": {"twist": 7.0},
        "shots": [{"id": "opening", "dur": 3.0, "move": "push", "recipe": "walk", "with": {"set": "field", "who": "hero"}},
                  {"id": "closer", "dur": 3.0, "move": "pull", "transition": "whip", "recipe": "character",
                   "with": {"set": "sunset", "who": "hero", "frame": "medium", "pose": [["stand", 0], ["cheer", 1.0]], "emotion": "happy"}}],
        "music": {"mood": None},
        "sound": {"beds": [], "sfx": []},
        "post": {"caption": "", "hashtags": [], "alt": "", "yt_title": ""},
    }
    if talking:
        plan.pop("shots")
        plan["shots"] = [{"id": "opening", "move": "push", "recipe": "title", "with": {"text": "The hook goes here", "icon": "question"}},
                         {"id": "closer", "move": "pull", "transition": "whip", "recipe": "character",
                          "with": {"set": "plain", "who": "hero", "frame": "medium", "view": "front", "speaking": True}}]
        plan["script"] = [{"say": "First line: the hook.", "shots": ["opening"]}, {"say": "Last line: the payoff.", "shots": ["closer"]}]
        plan["voice"] = {"engine": "kokoro", "id": "narrator", "speed": 1.0}
    plan["music"]["mood"] = None
    plan["music"] = {}
    with open(os.path.join(folder, "reel.json"), "w") as f:
        json.dump(plan, f, indent=2)
    if code and not os.path.exists(os.path.join(folder, "scenes.py")):
        with open(os.path.join(folder, "scenes.py"), "w") as f:
            f.write(TEMPLATE_SCENES.format(title=title))
    say(f"started {folder}: fill in reel.json (`reel recipes` lists the ready-made shots), then `reel frames {folder}`")


# ---------------------------------------------------------------- helpers

def _plan(folder):
    from . import plan as plan_mod
    return plan_mod.load(folder)


def _voice_key(plan):
    return hashlib.sha1(json.dumps([plan.get("script"), plan.get("voice")], sort_keys=True).encode()).hexdigest()


def ensure_voice(folder, plan, force=False):
    from . import voice as voice_mod
    if not plan.get("script"):
        return []
    v = plan.get("voice", {})
    if isinstance(v, dict) and v.get("engine") == "none":
        raise SystemExit("this reel has a script but voice engine 'none': drop the script (use timed shots) or pick a voice")
    meta = os.path.join(folder, "audio", "voice.key")
    words_p = os.path.join(folder, "audio", "words.json")
    key = _voice_key(plan)
    if not force and os.path.exists(meta) and os.path.exists(words_p) and open(meta).read() == key:
        with open(words_p) as f:
            return json.load(f)
    say("voice: recording the script …")
    t = time.time()
    wav, words, matched = voice_mod.make(plan, folder)
    with open(meta, "w") as f:
        f.write(key)
    dur = max(w["end"] for w in words) if words else 0
    n = len(words)
    say(f"voice: {n} words, {dur:.1f} s ({n / max(dur, 0.1):.1f} words/s), timed in {time.time() - t:.0f} s" +
        (f", {matched:.0%} of the words matched by ear" if matched is not None else ""))
    return words


def lint_cmd(folder, quiet=False):
    from . import plan as plan_mod, render, audio
    plan = plan_mod.load(folder)
    try:
        scenes = render.load_scenes(folder)
    except SystemExit as e:
        say(f"ERROR {e}")
        return False
    except Exception as e:
        say(f"ERROR scenes.py doesn't load: {type(e).__name__}: {e}")
        return False
    words = plan_mod.load_words(folder) if plan.get("script") else []
    E, W = plan_mod.lint(plan, set(scenes), words, audio.SFX, list(audio.MOODS) + ["none"])
    for b in plan.get("sound", {}).get("beds", []):
        if b.get("name") not in audio.BEDS:
            E.append(f"unknown bed '{b.get('name')}' ({', '.join(sorted(audio.BEDS))})")
    for fx in plan.get("sound", {}).get("sfx", []):
        if fx.get("name") not in audio.SFX:
            E.append(f"unknown sound '{fx.get('name')}' ({', '.join(sorted(audio.SFX))})")
    for e in E:
        say(f"ERROR {e}")
    if not quiet or E:
        for w in W:
            say(f"note  {w}")
    if not E and not quiet:
        say("lint: ok")
    return not E


# ---------------------------------------------------------------- frames

def frames(folder, size="preview"):
    import skia
    import numpy as np
    from . import render
    from .safe import UI_ZONES
    plan = _plan(folder)
    if plan.get("script"):
        ensure_voice(folder, plan)
    fr = render.Frame(folder, size)
    tiles = []
    errors = []
    times = [0.0] + [(s["start"] + s["end"]) / 2 for s in fr.shots]
    labels = ["frame 0"] + [f"{i + 1} {s['uid']}" for i, s in enumerate(fr.shots)]
    for t, lab in zip(times, labels):
        rec = {}
        fi = min(fr.nframes - 1, int(t * fr.fps))
        surf = fr.render(fi, rec)
        errors += rec.get("errors", [])
        img = surf.makeImageSnapshot()
        tiles.append((img, lab, t))
    tw, th = 270, 480
    cols = min(6, len(tiles))
    rows = (len(tiles) + cols - 1) // cols
    sheet = skia.Surface(cols * (tw + 8) + 8, rows * (th + 40) + 8)
    c = sheet.getCanvas()
    c.clear(skia.Color(17, 17, 17))
    font = skia.Font(skia.Typeface.MakeFromFile(os.path.join(KIT, "fonts", "Inter.ttf")), 18)
    for i, (img, lab, t) in enumerate(tiles):
        x = 8 + (i % cols) * (tw + 8)
        y = 8 + (i // cols) * (th + 40)
        c.drawImageRect(img, skia.Rect.MakeXYWH(x, y, tw, th), skia.SamplingOptions(skia.FilterMode.kLinear))
        s = tw / 1080
        for (zx, zy, zw, zh, _) in UI_ZONES:
            p = skia.Paint(Color=skia.Color(255, 40, 40, 50))
            c.drawRect(skia.Rect.MakeXYWH(x + zx * s, y + zy * s, zw * s, zh * s), p)
        c.drawString(f"{lab}  {t:.1f}s", x, y + th + 26, font, skia.Paint(Color=skia.ColorWHITE, AntiAlias=True))
    out = os.path.join(folder, "out")
    os.makedirs(out, exist_ok=True)
    path = os.path.join(out, "frames.jpg")
    sheet.makeImageSnapshot().save(path, skia.kJPEG, 90)
    for e in sorted(set(errors)):
        say(f"ERROR {e}")
    say(f"frames: {len(fr.shots)} shots, {fr.total:.1f} s -> {path}")
    return path


def still_cmd(folder, t):
    from . import render
    plan = _plan(folder)
    if plan.get("script"):
        ensure_voice(folder, plan)
    fr = render.Frame(folder, "final")
    rec = {}
    path = os.path.join(folder, "out", f"still-{t:.2f}.png")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    fr.png(min(fr.nframes - 1, int(t * fr.fps)), path, rec)
    for e in rec.get("errors", []):
        say(f"ERROR {e}")
    say(path)


# ---------------------------------------------------------------- render

def render_cmd(folder, final=False, check=True, ears=True):
    from . import render, audio, qa, plan as plan_mod
    folder = os.path.abspath(folder)
    plan = plan_mod.load(folder)
    words = ensure_voice(folder, plan)
    if not lint_cmd(folder, quiet=True):
        raise SystemExit("fix the errors above, then render again")
    size = "final" if final else "preview"
    t0 = time.time()
    say(f"picture: rendering {size} …")
    pic, log, info = render.video(folder, size)
    say(f"picture: {info['frames']} frames in {info['seconds']:.0f} s")
    shots, total = plan_mod.timeline(plan, words)
    mix, events = audio.build(folder, plan, shots, total)
    out = os.path.join(folder, "out", f"{size}.mp4")
    render.mux(pic, mix, out)
    # true peak after AAC: if the encode pushed it over -1 dBTP, master again with more headroom
    m = audio.measure(out)
    tries = 0
    while m["true_peak"] is not None and m["true_peak"] > -1.0 and tries < 3:
        tries += 1
        tp = -1.5 - 0.6 * tries
        audio.loudnorm(os.path.join(folder, "audio", "mix-raw.wav"), mix, target=-16.0, tp=tp)
        render.mux(pic, mix, out)
        m = audio.measure(out)
    os.remove(pic)
    vdir = os.path.join(folder, "out", "renders")
    os.makedirs(vdir, exist_ok=True)
    n = len([f for f in os.listdir(vdir) if f.endswith(".mp4")]) + 1
    shutil.copy(out, os.path.join(vdir, f"v{n}-{size}.mp4"))
    with open(os.path.join(folder, "out", f"render-{size}.json"), "w") as f:
        json.dump({"info": info, "log": log}, f)
    say(f"render: {out} ({os.path.getsize(out) / 1e6:.1f} MB, {total:.1f} s, {time.time() - t0:.0f} s in all)")
    if check:
        return check_cmd(folder, final, ears=ears)


def check_cmd(folder, final=False, ears=True):
    from . import qa, plan as plan_mod
    folder = os.path.abspath(folder)
    plan = plan_mod.load(folder)
    size = "final" if final else "preview"
    video = os.path.join(folder, "out", f"{size}.mp4")
    rj = os.path.join(folder, "out", f"render-{size}.json")
    if not os.path.exists(video) or not os.path.exists(rj):
        raise SystemExit(f"no {size} render yet: run `reel render {'--final ' if final else ''}{folder}`")
    with open(rj) as f:
        r = json.load(f)
    words = plan_mod.load_words(folder) if plan.get("script") else []
    rep = qa.check(folder, video, plan, r["info"], r["log"], words, final, ears=ears)
    qa.sheet(video, os.path.join(folder, "out", "sheet.jpg"))
    qa.still(video, 0.0, os.path.join(folder, "out", "frame0.jpg"))
    for c in rep["checks"]:
        say(f"{c['status']:4s}  {c['check']}: {c['detail']}")
    say(f"checks: {rep['verdict']} ({rep['warnings']} warnings) · contact sheet out/sheet.jpg · report out/report.md")
    return rep


def pack_cmd(folder):
    from . import pack, plan as plan_mod
    folder = os.path.abspath(folder)
    plan = plan_mod.load(folder)
    words = plan_mod.load_words(folder) if plan.get("script") else []
    _, total = plan_mod.timeline(plan, words)
    res = pack.pack(folder, plan, words, total)
    say(f"pack: {res['folder']}")
    say(f"  master {os.path.basename(res['master'])} ({res['master_mb']} MB) · chat copy {res['chat_mb']} MB · cover.jpg · post.md" +
        (" · captions.srt" if words else ""))
    for n in res["notes"]:
        say(f"note  {n}")


# ---------------------------------------------------------------- setup, gate, and the Claude maker/critic

def setup():
    """Once, after install.sh: what's missing gets installed, a test reel is drawn (and voiced, if it can be),
    and the last line says where things stand."""
    import tempfile
    ok = doctor(fix=True)
    if not ok:
        say("SETUP NOT READY: see the NO lines above")
        return False
    tmp = tempfile.mkdtemp(prefix="reel-setup-")
    try:
        new(os.path.join(tmp, "silent"), "papercraft", False)
        frames(os.path.join(tmp, "silent"))
    except BaseException as e:
        say(f"SETUP NOT READY: the test reel didn't draw ({type(e).__name__}: {e})")
        return False
    talking = all(_has(m) for m, _, _ in OPTIONAL)
    if talking:
        try:
            new(os.path.join(tmp, "talk"), "explainer", True)
            ensure_voice(os.path.join(tmp, "talk"), _plan(os.path.join(tmp, "talk")))
        except BaseException as e:
            say(f"note  the test voice failed ({type(e).__name__}: {e}); silent reels work")
            talking = False
    shutil.rmtree(tmp, ignore_errors=True)
    c_ok, c_why = claude_ready(quiet=True)
    say(f"Claude: {'found on this computer (it makes the reels only once the person has connected it)' if c_ok else 'not connected: you make the reels yourself with the kit'}")
    say("SETUP READY" + ("" if talking else " (silent reels only)"))
    return True


def gate(folder, size="preview"):
    """-> (passed, fail lines). Passed = the last render of that size was checked and every check passed."""
    out = os.path.join(folder, "out")
    rj, rep = os.path.join(out, f"render-{size}.json"), os.path.join(out, "report.json")
    if not (os.path.exists(os.path.join(out, f"{size}.mp4")) and os.path.exists(rj) and os.path.exists(rep)):
        say(f"GATE FAIL: no checked {size} yet (run `reel render {folder}`)")
        return False, []
    if os.path.getmtime(rep) < os.path.getmtime(rj):
        say("GATE FAIL: the last render wasn't checked (run `reel check` on it)")
        return False, []
    with open(rep) as f:
        r = json.load(f)
    fails = [f"{c['check']}: {c['detail']}" for c in r.get("checks", []) if c.get("status") == "FAIL"]
    passed = r.get("verdict") == "PASS" and not fails
    if passed and bool(r.get("final")) != (size == "final"):
        passed = False
    say("GATE PASS" if passed else "GATE FAIL")
    for x in fails:
        say(f"FAIL {x}")
    return passed, fails


def _claude_env():
    env = dict(os.environ)
    env["PATH"] = os.path.expanduser("~/.local/bin") + os.pathsep + env.get("PATH", "")
    return env


def claude_ready(quiet=False):
    exe = shutil.which("claude", path=_claude_env()["PATH"])
    if not exe:
        why = "Claude Code isn't installed here"
    elif os.environ.get("CLAUDE_CODE_OAUTH_TOKEN") and os.environ.get("ANTHROPIC_API_KEY"):
        why = "both CLAUDE_CODE_OAUTH_TOKEN and ANTHROPIC_API_KEY are set: keep one"
    else:
        try:
            r = subprocess.run([exe, "-p", "Reply with the single word: ready", "--output-format", "text"],
                               capture_output=True, text=True, timeout=120, env=_claude_env())
            if "ready" in r.stdout.lower():
                if not quiet:
                    say("CLAUDE READY")
                return True, ""
            why = "not signed in" if r.returncode else "it didn't answer"
        except Exception as e:
            why = f"it didn't start ({type(e).__name__})"
    if not quiet:
        say(f"CLAUDE OFF: {why}")
    return False, why


RULES = """
Rules:
- Use the reel-director skill ({skill}/SKILL.md). The kit command is {reel}.
- Don't ask questions; list your assumptions in out/notes.md.
- Never run `reel new` on a folder that has a reel.json.
- The last command you run is a plain `reel render .` (every check on).
- Never print environment variables or secrets.
- Stop at the preview unless this file says --final.
- At the end of out/notes.md write one line: PICTURE CHANGED: yes or no.
"""


def _budget():
    return ["--max-budget-usd", "8"] if os.environ.get("ANTHROPIC_API_KEY") else []


def make(folder, minutes=45):
    """Claude makes the reel from task.md (with the rules added), then the gate; one retry with the failures."""
    folder = os.path.abspath(folder)
    task = os.path.join(folder, "task.md")
    if not os.path.exists(task):
        say("MAKE FAIL: write task.md in the reel folder first (the job in plain words)")
        return False
    ok, why = claude_ready(quiet=True)
    if not ok:
        say(f"MAKE FAIL: Claude is off ({why}); make the reel yourself with the kit")
        return False
    reel = os.path.join(KIT, "bin", "reel")
    rules = RULES.format(skill=KIT, reel=reel)
    exe = shutil.which("claude", path=_claude_env()["PATH"])
    for attempt in (1, 2):
        start = time.time()
        prompt = "MODE: maker. Do what task.md in this folder says." + rules
        if attempt == 2:
            prompt += "\nThis is a second try. The last one ended with: " + "; ".join(last) + ". Fix that first."
        try:
            with open(os.path.join(folder, "maker.log"), "a") as log:
                subprocess.run([exe, "-p", prompt, "--allowedTools", "Read Write Edit Bash Glob Grep",
                                "--permission-mode", "acceptEdits", "--output-format", "text"] + _budget(),
                               cwd=folder, stdout=log, stderr=subprocess.STDOUT, timeout=minutes * 60, env=_claude_env())
            last = []
        except subprocess.TimeoutExpired:
            last = [f"the run hit the {minutes}-minute limit"]
        rj = os.path.join(folder, "out", "render-preview.json")
        if not os.path.exists(rj) or os.path.getmtime(rj) < start:
            last = last or ["no new preview was rendered"]
            continue
        passed, fails = gate(folder)
        if passed:
            say(f"MAKE PASS ({(time.time() - start) / 60:.0f} min)")
            return True
        last = fails or ["the checks failed"]
    say("MAKE FAIL: " + "; ".join(last))
    return False


def critic(folder):
    folder = os.path.abspath(folder)
    ok, why = claude_ready(quiet=True)
    if not ok:
        say(f"CRITIC OFF: Claude is off ({why}); score it yourself with references/critic.md and say so")
        return None
    cj = os.path.join(folder, "out", "critic.json")
    if os.path.exists(cj):
        os.remove(cj)
    exe = shutil.which("claude", path=_claude_env()["PATH"])
    prompt = (f"You are the critic. Read {KIT}/references/critic.md and score the reel in this folder exactly as it says. "
              "Read out/frame0.jpg, out/sheet.jpg, out/report.md, reel.json and brief.md. Write out/critic.json. "
              "Never print environment variables or secrets.")
    try:
        with open(os.path.join(folder, "critic.log"), "a") as log:
            subprocess.run([exe, "-p", prompt, "--tools", "Read,Write", "--allowedTools", "Read,Write",
                            "--permission-mode", "acceptEdits", "--output-format", "text"] +
                           (["--max-budget-usd", "2"] if os.environ.get("ANTHROPIC_API_KEY") else []),
                           cwd=folder, stdout=log, stderr=subprocess.STDOUT, timeout=30 * 60, env=_claude_env())
    except subprocess.TimeoutExpired:
        pass
    try:
        with open(cj) as f:
            c = json.load(f)
        say(f"CRITIC {c.get('total')}/20")
        for w in c.get("fixes", [])[:3]:
            say(f"fix   {w}")
        return c
    except Exception:
        say("CRITIC FAIL: no out/critic.json was written")
        return None


def main(argv=None):
    ap = argparse.ArgumentParser(prog="reel", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd")
    d = sub.add_parser("doctor"); d.add_argument("--fix", action="store_true")
    n = sub.add_parser("new"); n.add_argument("dir"); n.add_argument("--look", default="explainer"); n.add_argument("--talking", action="store_true"); n.add_argument("--force", action="store_true"); n.add_argument("--code", action="store_true")
    sub.add_parser("setup"); sub.add_parser("recipes"); sub.add_parser("claude")
    for name in ("gate", "critic"):
        sub.add_parser(name).add_argument("dir")
    mk = sub.add_parser("make"); mk.add_argument("dir"); mk.add_argument("--minutes", type=int, default=45)
    sub.add_parser("looks"); sub.add_parser("moods"); sub.add_parser("sounds")
    for name in ("lint", "voice", "frames", "pack"):
        p = sub.add_parser(name); p.add_argument("dir")
        if name == "voice":
            p.add_argument("--force", action="store_true")
    s = sub.add_parser("still"); s.add_argument("dir"); s.add_argument("t", type=float)
    r = sub.add_parser("render"); r.add_argument("dir"); r.add_argument("--final", action="store_true"); r.add_argument("--no-check", action="store_true"); r.add_argument("--no-ears", action="store_true")
    c = sub.add_parser("check"); c.add_argument("dir"); c.add_argument("--final", action="store_true"); c.add_argument("--no-ears", action="store_true")
    a = ap.parse_args(argv)
    if a.cmd == "doctor":
        sys.exit(0 if doctor(a.fix) else 1)
    if a.cmd == "new":
        return new(a.dir, a.look, a.talking, a.force, a.code)
    if a.cmd == "setup":
        sys.exit(0 if setup() else 1)
    if a.cmd == "recipes":
        from . import recipes
        for n_, d_ in recipes.listing():
            say(f"{n_:10s} {d_}")
        say("sets: " + ", ".join(f"{k_} ({v_})" for k_, v_ in recipes.SETS.items()))
        return
    if a.cmd == "gate":
        sys.exit(0 if gate(a.dir)[0] else 2)
    if a.cmd == "claude":
        sys.exit(0 if claude_ready()[0] else 1)
    if a.cmd == "make":
        sys.exit(0 if make(a.dir, a.minutes) else 2)
    if a.cmd == "critic":
        sys.exit(0 if critic(a.dir) is not None else 2)
    if a.cmd == "looks":
        from .looks import LOOKS
        for k, v in LOOKS.items():
            say(f"{k:11s} {v['about']} (music: {v['music']})")
        return
    if a.cmd == "moods":
        from .audio import MOODS
        from . import library
        lib = library.listing()
        for k, v in MOODS.items():
            beds = [s for s, (m, _, _) in lib.items() if m == k]
            say(f"{k:8s} real tracks: {', '.join(beds) or 'none'} · synth fallback: {v['about']}")
        for s, (m, about, d) in sorted(lib.items()):
            say(f"  bed {s:16s} {m:8s} {d or 0:5.0f} s · {about}")
        return
    if a.cmd == "sounds":
        from .audio import SFX, BEDS
        say("effects: " + ", ".join(sorted(SFX)))
        say("beds:    " + ", ".join(sorted(BEDS)))
        return
    if a.cmd == "lint":
        sys.exit(0 if lint_cmd(a.dir) else 1)
    if a.cmd == "voice":
        ensure_voice(a.dir, _plan(a.dir), force=a.force)
        return
    if a.cmd == "frames":
        return frames(a.dir)
    if a.cmd == "still":
        return still_cmd(a.dir, a.t)
    if a.cmd == "render":
        rep = render_cmd(a.dir, a.final, not a.no_check, ears=not a.no_ears)
        sys.exit(0 if (rep is None or rep["verdict"] == "PASS") else 2)
    if a.cmd == "check":
        rep = check_cmd(a.dir, a.final, ears=not a.no_ears)
        sys.exit(0 if rep["verdict"] == "PASS" else 2)
    if a.cmd == "pack":
        return pack_cmd(a.dir)
    ap.print_help()


if __name__ == "__main__":
    main()
