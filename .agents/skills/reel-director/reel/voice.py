"""The voiceover and its word timings (audio/voice.wav + audio/words.json).

Engines, picked by reel.json "voice": {"engine": ...}:
  elevenlabs  ElevenLabs text-to-speech with character timestamps (key in ELEVENLABS_API_KEY,
              never printed). The best voices; needs an account.
  kokoro      Kokoro-82M on this computer: free, no account, good English and a few other languages.
  file        the person's own recording ("file": "assets/voice.m4a"); the words are timed by
              listening to it.
  none        a silent reel (music and effects only).

Every engine ends the same way: words.json = [{"w", "start", "end", "line"}], one entry per
script word, so captions, cuts and mouths land on the words.
The "ears" (Whisper, on this computer) also check the finished mix: they transcribe it and
compare it with the script, which is how the kit knows the voice survived the mix.
"""
import base64
import difflib
import json
import os
import re
import subprocess
import urllib.request

import numpy as np

from .audio import SR, read_wav, write_wav

CACHE = os.path.expanduser(os.environ.get("REEL_CACHE", "~/.cache/reel-director"))
KOKORO_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
KOKORO_VOICES = {
    "warm-man": "bm_george", "british-man": "bm_george", "narrator": "bm_george", "american-man": "am_michael",
    "deep-man": "am_onyx", "young-man": "am_puck", "british-woman": "bf_emma", "american-woman": "af_heart",
    "warm-woman": "af_heart", "bright-woman": "af_bella", "calm-woman": "af_sarah", "kid": "af_nicole",
}
ELEVEN_VOICES = {  # ElevenLabs premade voices (ids are public); any voice id from their library works too
    "narrator": "JBFqnCBsd6RMkjVDRZzb",    # George: warm British storyteller
    "warm-man": "JBFqnCBsd6RMkjVDRZzb",
    "deep-man": "nPczCjzI2devNBz1zQrb",    # Brian: deep, resonant
    "american-man": "TX3LPaxmHKxFdv7VOQHJ",  # Liam
    "young-man": "TX3LPaxmHKxFdv7VOQHJ",
    "warm-woman": "XrExE9yKIg1WjnnlVkGX",  # Matilda
    "american-woman": "EXAVITQu4vr4xnSDxMaL",  # Sarah
    "british-woman": "Xb7hH8MSUJpSbSDYk0k2",  # Alice
    "bright-woman": "cgSgspJ2msm6clMCkdW9",  # Jessica
    "calm-woman": "XrExE9yKIg1WjnnlVkGX",
}


def script_lines(plan):
    return [l.get("say", "").strip() for l in plan.get("script", [])]


def norm(w):
    return re.sub(r"[^\w']", "", w.lower().replace("’", "'"))


def script_words(plan):
    out = []
    for li, line in enumerate(script_lines(plan)):
        for w in line.split():
            if norm(w):
                out.append({"w": w, "line": li})
    return out


# ---------------------------------------------------------------- ElevenLabs

def elevenlabs(plan, folder):
    key = os.environ.get("ELEVENLABS_API_KEY") or os.environ.get("XI_API_KEY")
    if not key:
        raise SystemExit("no ELEVENLABS_API_KEY in the environment (set it as a secret; never paste it in chat). "
                         "Or use \"engine\": \"kokoro\" (free, on this computer).")
    v = plan.get("voice", {})
    vid = v.get("id", "narrator")
    vid = ELEVEN_VOICES.get(vid, vid)
    model = v.get("model", "eleven_multilingual_v2")
    pause = float(v.get("pause", 0.35))
    lines = script_lines(plan)
    # line breaks become short pauses (SSML break tags, supported by the v2 models)
    text = f' <break time="{pause:.2f}s" /> '.join(lines)
    body = {"text": text, "model_id": model,
            "voice_settings": {"stability": v.get("stability", 0.45), "similarity_boost": v.get("similarity", 0.8),
                               "style": v.get("style", 0.25), "use_speaker_boost": True, "speed": v.get("speed", 1.0)}}
    if v.get("language"):
        body["language_code"] = v["language"]
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            j = json.loads(r.read())
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors="replace")[:300]
        raise SystemExit(f"ElevenLabs said {e.code}: {msg}")
    audio_dir = os.path.join(folder, "audio")
    mp3 = os.path.join(audio_dir, "voice-eleven.mp3")
    with open(mp3, "wb") as f:
        f.write(base64.b64decode(j["audio_base64"]))
    wav = os.path.join(audio_dir, "voice.wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-ar", str(SR), "-ac", "1", wav], check=True)
    al = j.get("normalized_alignment") or j.get("alignment")
    chars, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    # characters -> words (skip the SSML tag text if echoed)
    words, cur, cs = [], "", None
    for ch, s, e in zip(chars, st, en):
        if ch.isspace():
            if cur:
                words.append((cur, cs, pe))
            cur, cs = "", None
        else:
            if cs is None:
                cs = s
            cur += ch
            pe = e
    if cur:
        words.append((cur, cs, pe))
    words = [w for w in words if not re.match(r'^(<break|time=|/>)', w[0])]
    return wav, _align_to_script(plan, [{"w": w, "start": s, "end": e} for w, s, e in words])


# ---------------------------------------------------------------- Kokoro (local)

def _kokoro_files():
    cands = [(os.path.join(CACHE, "kokoro", "kokoro-v1.0.onnx"), os.path.join(CACHE, "kokoro", "voices-v1.0.bin")),
             (os.path.expanduser("~/.cache/hyperframes/tts/models/kokoro-v1.0.onnx"), os.path.expanduser("~/.cache/hyperframes/tts/voices/voices-v1.0.bin")),
             (os.path.expanduser("~/.cache/shorts-animator/kokoro/kokoro-v1.0.onnx"), os.path.expanduser("~/.cache/shorts-animator/kokoro/voices-v1.0.bin"))]
    for m, v in cands:
        if os.path.exists(m) and os.path.exists(v):
            return m, v
    d = os.path.join(CACHE, "kokoro")
    os.makedirs(d, exist_ok=True)
    for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
        p = os.path.join(d, f)
        if not os.path.exists(p):
            print(f"  downloading the local voice model ({f}, once)…", flush=True)
            urllib.request.urlretrieve(f"{KOKORO_URL}/{f}", p + ".part")
            os.replace(p + ".part", p)
    return os.path.join(d, "kokoro-v1.0.onnx"), os.path.join(d, "voices-v1.0.bin")


def kokoro(plan, folder):
    try:
        from kokoro_onnx import Kokoro
    except ImportError:
        raise SystemExit("the local voice needs kokoro-onnx: run `reel doctor --fix`")
    import soundfile as sf
    v = plan.get("voice", {})
    vid = KOKORO_VOICES.get(v.get("id", "narrator"), v.get("id", "bm_george"))
    speed = float(v.get("speed", 1.0))
    pause = float(v.get("pause", 0.35))
    lang = v.get("lang") or {"a": "en-us", "b": "en-gb", "e": "es", "f": "fr-fr", "h": "hi", "i": "it", "j": "ja", "p": "pt-br", "z": "cmn"}.get(vid[0], "en-us")
    model, voices = _kokoro_files()
    k = Kokoro(model, voices)
    parts, offsets, t = [], [], 0.0
    for li, line in enumerate(script_lines(plan)):
        samples, rate = k.create(line, voice=vid, speed=speed, lang=lang)
        x = np.asarray(samples, dtype=np.float64)
        if rate != SR:
            from scipy import signal
            x = signal.resample(x, int(len(x) * SR / rate))
        # trim silence at both ends so pauses are ours
        thr = 0.01 * (np.max(np.abs(x)) or 1)
        nz = np.where(np.abs(x) > thr)[0]
        if len(nz):
            x = x[max(0, nz[0] - 400): nz[-1] + 1200]
        offsets.append(t)
        parts.append(x)
        t += len(x) / SR + pause
    total = np.zeros(int(t * SR) + SR)
    for off, x in zip(offsets, parts):
        i = int(off * SR)
        total[i: i + len(x)] += x
    total = total[: int((t - pause + 0.1) * SR)]
    wav = os.path.join(folder, "audio", "voice.wav")
    sf.write(wav, total / (np.max(np.abs(total)) or 1) * 0.9, SR)
    heard = listen(wav, plan.get("voice", {}).get("language"))
    return wav, _align_to_script(plan, heard, line_bounds=offsets)


# ---------------------------------------------------------------- their own recording

def from_file(plan, folder):
    v = plan.get("voice", {})
    src = os.path.join(folder, v["file"])
    if not os.path.exists(src):
        raise SystemExit(f"no recording at {src}")
    wav = os.path.join(folder, "audio", "voice.wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-ar", str(SR), "-ac", "1", wav], check=True)
    heard = listen(wav, v.get("language"))
    if not plan.get("script"):
        return wav, [dict(w, line=0) for w in heard]
    return wav, _align_to_script(plan, heard)


# ---------------------------------------------------------------- the ears

_WHISPER = {}


def listen(path, language=None, model="base"):
    """Transcribe a file with word timings (Whisper on this computer). -> [{"w", "start", "end"}]"""
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        raise SystemExit("the ears need faster-whisper: run `reel doctor --fix`")
    if model not in _WHISPER:
        _WHISPER[model] = WhisperModel(model, device="cpu", compute_type="int8", download_root=os.path.join(CACHE, "whisper"))
    # decode with ffmpeg ourselves (16 kHz mono float): no dependency on PyAV's changing API
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    samples = np.frombuffer(pcm, dtype=np.float32)
    segs, _ = _WHISPER[model].transcribe(samples, language=language, word_timestamps=True, vad_filter=False, beam_size=5)
    out = []
    for s in segs:
        for w in s.words or []:
            out.append({"w": w.word.strip(), "start": float(w.start), "end": float(w.end)})
    return out


def _align_to_script(plan, heard, line_bounds=None):
    """Give every script word a time, from the words heard (or spoken) in the audio."""
    sw = script_words(plan)
    if not sw:
        return heard
    a = [norm(w["w"]) for w in sw]
    b = [norm(w["w"]) for w in heard]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    times = [None] * len(sw)
    for blk in sm.get_matching_blocks():
        for j in range(blk.size):
            h = heard[blk.b + j]
            times[blk.a + j] = (h["start"], h["end"])
    # fill unmatched words by interpolating between neighbours (by character length)
    i = 0
    n = len(sw)
    while i < n:
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < n and times[j] is None:
            j += 1
        t0 = times[i - 1][1] if i > 0 else (line_bounds[sw[i]["line"]] if line_bounds else 0.0)
        t1 = times[j][0] if j < n else (t0 + 0.35 * (j - i))
        span = [len(sw[x]["w"]) + 1 for x in range(i, j)]
        tot = sum(span) or 1
        acc = t0
        for x, s in zip(range(i, j), span):
            d = (t1 - t0) * s / tot
            times[x] = (acc, acc + d)
            acc += d
        i = j
    out = []
    for w, (s, e) in zip(sw, times):
        out.append({"w": w["w"], "start": round(float(s), 3), "end": round(float(max(e, s + 0.05)), 3), "line": w["line"]})
    # keep times monotonic
    for i in range(1, len(out)):
        if out[i]["start"] < out[i - 1]["start"]:
            out[i]["start"] = out[i - 1]["start"]
        out[i]["end"] = max(out[i]["end"], out[i]["start"] + 0.05)
    out_matched = sum(1 for blk in sm.get_matching_blocks() for _ in range(blk.size))
    out[0]["_matched"] = round(out_matched / len(sw), 3)
    return out


def make(plan, folder):
    """Create audio/voice.wav and audio/words.json for the plan's script."""
    os.makedirs(os.path.join(folder, "audio"), exist_ok=True)
    v = plan.get("voice", {})
    if isinstance(v, str):
        v = {"engine": v}
        plan["voice"] = v
    engine = v.get("engine", "kokoro" if not os.environ.get("ELEVENLABS_API_KEY") else "elevenlabs")
    if engine == "none" or not plan.get("script"):
        return None, [], None
    if engine == "elevenlabs":
        wav, words = elevenlabs(plan, folder)
    elif engine == "kokoro":
        wav, words = kokoro(plan, folder)
    elif engine == "file":
        wav, words = from_file(plan, folder)
    else:
        raise SystemExit(f"unknown voice engine '{engine}' (elevenlabs, kokoro, file, none)")
    matched = words[0].pop("_matched", None) if words else None
    with open(os.path.join(folder, "audio", "words.json"), "w") as f:
        json.dump(words, f, indent=0)
    return wav, words, matched


def wer(ref_words, hyp_words):
    """Word error rate between two word lists (normalised)."""
    a = [norm(w) for w in ref_words if norm(w)]
    b = [norm(w) for w in hyp_words if norm(w)]
    if not a:
        return 0.0
    # Levenshtein on words
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prev, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (x != y))
            prev, d[j] = d[j], cur
    return d[len(b)] / len(a)
