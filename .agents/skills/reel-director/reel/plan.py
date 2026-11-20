"""reel.json: load it, turn it into a timeline, and lint it before any rendering.

Two ways to time a reel:
  * talking: "script": [{"say": "...", "shots": ["a", "b"]}, ...] — shots cut on the voiceover's words.
  * silent:  "shots": [{"id": "a", "dur": 3.2}, ...] — every shot has a length (or start/end).
"""
import json
import os
import re

from . import looks as looks_mod
from .safe import SAFE

TRANSITIONS = {"cut": 0.0, "fade": 0.5, "dip": 0.6, "whip": 0.28, "match": 0.0, "flash": 0.25}


def load(folder):
    path = os.path.join(folder, "reel.json")
    if not os.path.exists(path):
        raise SystemExit(f"no reel.json in {folder}")
    with open(path) as f:
        try:
            plan = json.load(f)
        except json.JSONDecodeError as e:
            raise SystemExit(f"reel.json is not valid JSON: {e}")
    plan.setdefault("fps", 30)
    plan.setdefault("seed", 7)
    plan.setdefault("title", os.path.basename(os.path.abspath(folder)))
    plan.setdefault("cast", {})
    plan.setdefault("shots", [])
    plan.setdefault("outro", 1.2)
    return plan


def load_words(folder):
    p = os.path.join(folder, "audio", "words.json")
    if os.path.exists(p):
        with open(p) as f:
            return json.load(f)
    return []


def shot_defs(plan):
    """id -> shot dict (from plan['shots'], plus bare names used in the script)."""
    defs = {}
    for s in plan.get("shots", []):
        if "id" not in s:
            raise SystemExit(f"a shot has no id: {s}")
        defs[s["id"]] = dict(s)
    for line in plan.get("script", []):
        shots = line.get("shots", line.get("shot", []))
        for sid in ([shots] if isinstance(shots, str) else shots):
            defs.setdefault(sid, {"id": sid})
    return defs


def timeline(plan, words):
    """-> list of shots with absolute start/end (seconds), in order, and the total length."""
    defs = shot_defs(plan)
    out = []
    if plan.get("script"):
        if not words:
            raise SystemExit("this reel talks but there is no audio/words.json yet: run `reel voice` first")
        lines = plan["script"]
        by_line = {}
        for w in words:
            by_line.setdefault(w.get("line", 0), []).append(w)
        voice_end = max(w["end"] for w in words)
        total = voice_end + float(plan.get("outro", 1.2))
        line_starts = []
        for i in range(len(lines)):
            ws = by_line.get(i, [])
            line_starts.append(ws[0]["start"] if ws else None)
        # fill missing starts
        for i in range(len(lines)):
            if line_starts[i] is None:
                line_starts[i] = line_starts[i - 1] + 0.5 if i else 0.0
        line_starts[0] = 0.0
        for i, line in enumerate(lines):
            ls = line_starts[i]
            le = line_starts[i + 1] if i + 1 < len(lines) else total
            shots = line.get("shots", line.get("shot", []))
            shots = [shots] if isinstance(shots, str) else list(shots)
            if not shots:
                raise SystemExit(f"script line {i + 1} has no shots: {line.get('say', '')[:40]}")
            ws = by_line.get(i, [])
            cuts = [ls]
            if len(shots) > 1 and len(ws) >= len(shots):
                per = len(ws) / len(shots)
                for j in range(1, len(shots)):
                    cuts.append(ws[int(round(j * per))]["start"])
            elif len(shots) > 1:
                for j in range(1, len(shots)):
                    cuts.append(ls + (le - ls) * j / len(shots))
            cuts.append(le)
            for j, sid in enumerate(shots):
                s = dict(defs[sid])
                s["start"], s["end"] = cuts[j], cuts[j + 1]
                s["line"] = i
                out.append(s)
    else:
        t = 0.0
        for s in plan.get("shots", []):
            s = dict(s)
            if "start" in s and "end" in s:
                pass
            else:
                d = float(s.get("dur", 3.0))
                s["start"], s["end"] = t, t + d
            t = s["end"]
            out.append(s)
        total = out[-1]["end"] if out else 0.0
        if plan.get("duration"):
            total = float(plan["duration"])
            if out:
                out[-1]["end"] = max(out[-1]["end"], total)
    for i, s in enumerate(out):
        s.setdefault("scene", s["id"])
        s["index"] = i
        # unique ids for repeated shots
    seen = {}
    for s in out:
        n = seen.get(s["id"], 0)
        seen[s["id"]] = n + 1
        if n:
            s["uid"] = f"{s['id']}#{n + 1}"
        else:
            s["uid"] = s["id"]
    return out, total


# ---------------------------------------------------------------- lint

HOOK_WORDS_MAX = 9


def words_of(text):
    return re.findall(r"[\w'’-]+", text or "")


def lint(plan, scene_names=None, words=None, sfx_names=None, moods=None):
    """-> (errors, warnings). Errors stop the render; warnings are craft notes."""
    E, Wn = [], []
    try:
        look = looks_mod.resolve(plan.get("look"))
    except ValueError as e:
        E.append(str(e))
        look = looks_mod.resolve("explainer")
    fps = plan.get("fps", 30)
    if fps not in (24, 25, 30, 60):
        Wn.append(f"fps {fps}: use 24, 25 or 30")
    defs = shot_defs(plan)
    from . import recipes as recipes_mod
    for sid, s in defs.items():
        if s.get("recipe"):
            E.extend(recipes_mod.lint(s))
        elif scene_names is not None:
            sc = s.get("scene", sid)
            if sc not in scene_names:
                E.append(f"shot '{sid}' draws scene '{sc}': give it a \"recipe\" (`reel recipes`) or a function in scenes.py")
    for sid, s in defs.items():
        tr = s.get("transition", "cut")
        if tr not in TRANSITIONS:
            E.append(f"shot '{sid}': unknown transition '{tr}' ({', '.join(TRANSITIONS)})")
        mv = s.get("move", "still")
        mvn = mv if isinstance(mv, str) else mv.get("type", "still")
        from .canvas import MOVES
        if mvn not in MOVES:
            E.append(f"shot '{sid}': unknown move '{mvn}' ({', '.join(sorted(MOVES))})")
        for fx in s.get("sfx", []):
            if sfx_names is not None and fx.get("name") not in sfx_names:
                E.append(f"shot '{sid}': unknown sound '{fx.get('name')}'")
    for c, spec in plan.get("cast", {}).items():
        if not isinstance(spec, dict):
            E.append(f"cast '{c}' must be an object")
    # talking reel
    script = plan.get("script", [])
    if script:
        text = " ".join(l.get("say", "") for l in script)
        n = len(words_of(text))
        if words:
            dur = max(w["end"] for w in words)
            wps = n / max(0.1, dur)
            if wps > 3.2:
                Wn.append(f"the voice runs {wps:.1f} words a second: fast for a reel (2.2-2.8 reads well)")
        else:
            dur = n / 2.5
        if n > 190:
            E.append(f"the script is {n} words (about {n / 2.5:.0f} s): over 70 s, cut it")
        elif n < 25:
            Wn.append(f"the script is only {n} words")
        first = script[0].get("say", "")
        if len(words_of(first)) > 14:
            Wn.append("the first line is long: the hook should land in the first 1.5-2 s (under ~12 words)")
    # pace: average shot length
    if words or not script:
        try:
            tl, total = timeline(plan, words or [])
            if total > 75:
                E.append(f"the reel is {total:.1f} s long: keep it to 20-70 s")
            if total < 6:
                E.append(f"the reel is only {total:.1f} s long")
            if tl:
                avg = total / len(tl)
                slow_look = look.get("name", "").startswith("gouache")
                if avg > (5.0 if slow_look else 3.6):
                    Wn.append(f"one picture every {avg:.1f} s on average: cut more often (a new picture every 1.5-3 s keeps people watching)")
                first = tl[0]
                if first["end"] - first["start"] > 3.2:
                    Wn.append(f"the first shot holds {first['end'] - first['start']:.1f} s: change the picture by ~2.5 s")
                longest = max(tl, key=lambda s: s["end"] - s["start"])
                if longest["end"] - longest["start"] > 6.5 and not slow_look:
                    Wn.append(f"shot '{longest['id']}' holds {longest['end'] - longest['start']:.1f} s: split it or move the camera")
                scenes = [s["scene"] for s in tl]
                for i in range(1, len(scenes)):
                    if scenes[i] == scenes[i - 1] and tl[i].get("move") == tl[i - 1].get("move"):
                        Wn.append(f"shots {i} and {i + 1} use the same scene and move back to back: make each shot a distinct composition")
                sets_ = [(s.get("with") or {}).get("set") if s.get("recipe") else None for s in tl]
                for i in range(2, len(sets_)):
                    if sets_[i] and sets_[i] == sets_[i - 1] == sets_[i - 2]:
                        Wn.append(f"shots {i - 1}-{i + 1} are all in '{sets_[i]}': change the place, the time or the framing so the reel travels")
                        break
                twist = plan.get("beats", {}).get("twist")
                if twist is not None and total and not (0.4 <= twist / total <= 0.9):
                    Wn.append(f"the twist at {twist:.1f} s is {twist / total:.0%} into the reel: land it at 55-85%")
        except SystemExit as e:
            E.append(str(e))
    hook = plan.get("hook")
    if hook:
        hw = len(words_of(hook.get("text", "")))
        if hw > HOOK_WORDS_MAX:
            Wn.append(f"the hook text is {hw} words: keep it to {HOOK_WORDS_MAX} or fewer, people read it in 1.5 s")
        y = hook.get("y", 420)
        if not (SAFE["top"] <= y <= SAFE["bottom"] - 200):
            E.append(f"hook y={y} is outside the safe zone ({SAFE['top']}..{SAFE['bottom'] - 200})")
    elif not plan.get("no_hook_text"):
        E.append("no hook text: most viewers start with the sound off; put a 3-7 word line on frame 0 (\"hook\": {\"text\": …}), or set \"no_hook_text\": true if the first picture asks the question by itself")
    for tx in plan.get("texts", []):
        if tx.get("size", 88) < 72:
            E.append(f"text \"{tx.get('text', '')[:30]}\" is {tx.get('size')} px: 72 or more reads on a phone")
        if len(words_of(tx.get("text", ""))) > 9:
            Wn.append(f"text \"{tx.get('text', '')[:30]}…\" has {len(words_of(tx.get('text', '')))} words: 9 or fewer, people get about 2 s")
    mus = plan.get("music", {})
    if isinstance(mus, dict) and moods is not None and mus.get("mood") and mus["mood"] not in moods and not mus.get("file"):
        E.append(f"unknown music mood '{mus['mood']}' ({', '.join(moods)})")
    if isinstance(mus, dict) and mus.get("bed"):
        from . import library
        if library.index() and mus["bed"] not in library.index():
            E.append(f"unknown music bed '{mus['bed']}' (`reel moods` lists them)")
    if not plan.get("post"):
        Wn.append("no \"post\" block yet (caption, hashtags, title): `reel pack` needs it")
    return E, Wn
