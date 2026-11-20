"""Real music: a small library of human-made CC0 (public domain) tracks, fetched once and cached.

reel.json "music":
  {"mood": "noir"}               a real track for that mood (picked by the reel's seed, so reels vary)
  {"bed": "<slug>"}              that exact track (`reel moods` lists them)
  {"mood": "noir", "synth": true} the kit's own synthesized score instead (works offline)
  {"file": "assets/track.wav"}   the person's own licensed track
The library lives at REEL_MUSIC_URL (default: the kit's home on tobiadonadon.com), or a local folder in
REEL_MUSIC_DIR. Files are checked against their sha256 before use.
"""
import hashlib
import json
import os
import random
import urllib.request

CACHE = os.path.expanduser(os.environ.get("REEL_CACHE", "~/.cache/reel-director"))
BASE = os.environ.get("REEL_MUSIC_URL", "https://www.tobiadonadon.com/reel-bot/music/")
_INDEX = None


def _dir():
    return os.environ.get("REEL_MUSIC_DIR") or os.path.join(CACHE, "music")


def index():
    """The library's beds.json (fetched once). {} when there's no library and no internet."""
    global _INDEX
    if _INDEX is not None:
        return _INDEX
    d = _dir()
    p = os.path.join(d, "beds.json")
    if not os.environ.get("REEL_MUSIC_DIR"):
        os.makedirs(d, exist_ok=True)
        try:
            with urllib.request.urlopen(BASE + "beds.json", timeout=20) as r:
                data = r.read()
            json.loads(data)
            with open(p, "wb") as f:
                f.write(data)
        except Exception:
            pass  # offline: use the cached index if there is one
    try:
        with open(p) as f:
            _INDEX = json.load(f)
    except Exception:
        _INDEX = {}
    return _INDEX


def path(slug):
    """Local path of a bed, downloading and verifying it if needed. None when unavailable."""
    idx = index()
    if slug not in idx:
        return None
    meta = idx[slug]
    p = os.path.join(_dir(), meta["file"])
    def ok(fp):
        if not os.path.exists(fp):
            return False
        if not meta.get("sha256"):
            return True
        with open(fp, "rb") as f:
            return hashlib.sha256(f.read()).hexdigest() == meta["sha256"]
    if ok(p):
        return p
    if os.environ.get("REEL_MUSIC_DIR"):
        return None
    try:
        print(f"  fetching the music bed '{slug}' (once)…", flush=True)
        urllib.request.urlretrieve(BASE + meta["file"], p + ".part")
        os.replace(p + ".part", p)
    except Exception:
        return None
    return p if ok(p) else None


def pick(mood, seed, exclude=(), length=None):
    """A bed for a mood, varied by the reel's seed; tracks at least as long as the reel come first. None when the
    library has none."""
    idx = index()
    cands = sorted(k for k, v in idx.items() if v.get("mood") == mood and k not in exclude)
    if length:
        long_ = [k for k in cands if (idx[k].get("duration") or 0) >= length + 1 or idx[k].get("loops")]
        cands = long_ or cands
    if not cands:
        return None
    return random.Random(f"bed:{mood}:{seed}").choice(cands)


def listing():
    return {k: (v.get("mood"), v.get("about", ""), v.get("duration")) for k, v in index().items()}
