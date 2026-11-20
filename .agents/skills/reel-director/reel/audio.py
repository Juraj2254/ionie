"""Sound: music written for the reel's own arc, a sound-effects library, the mix and the master.

Everything is synthesized here (nothing to license). The music follows the
reel: a hit on the first frame, a build, a drop-out just before the twist and a
lift after it, a resolving chord at the end. Under a voice it ducks itself.
The master is measured, not guessed: -16 LUFS integrated, true peak checked
again after the AAC encode.
"""
import json
import math
import os
import random
import re
import shutil
import subprocess

import numpy as np
from scipy import signal

SR = 44100


# ---------------------------------------------------------------- basics

def n2f(note):
    """'A4' / 'C#3' / 'Bb2' -> Hz."""
    m = re.match(r"([A-G])([#b]?)(-?\d)", note)
    if not m:
        raise ValueError(note)
    base = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[m.group(1)]
    base += {"#": 1, "b": -1, "": 0}[m.group(2)]
    midi = 12 * (int(m.group(3)) + 1) + base
    return 440.0 * 2 ** ((midi - 69) / 12)


def t_(dur):
    return np.arange(int(dur * SR)) / SR


def env_adsr(n, a=0.01, d=0.1, s=0.7, r=0.2, sr=SR):
    a_, d_, r_ = int(a * sr), int(d * sr), int(r * sr)
    s_ = max(0, n - a_ - d_ - r_)
    e = np.concatenate([np.linspace(0, 1, max(1, a_), endpoint=False), np.linspace(1, s, max(1, d_), endpoint=False),
                        np.full(s_, s), np.linspace(s, 0, max(1, r_))])
    return e[:n] if len(e) >= n else np.pad(e, (0, n - len(e)))


def lp(x, hz, order=2):
    hz = min(hz, SR / 2 - 100)
    return signal.sosfilt(signal.butter(order, hz, "low", fs=SR, output="sos"), x)


def hp(x, hz, order=2):
    return signal.sosfilt(signal.butter(order, hz, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, min(hi, SR / 2 - 100)], "band", fs=SR, output="sos"), x)


def noise(n, seed=0):
    return np.random.default_rng(seed).standard_normal(n)


def saw(f, t, detune=0.0):
    ph = (f * (1 + detune) * t) % 1.0
    return 2 * ph - 1


def stereo(x, pan=0.0):
    l = math.cos((pan + 1) * math.pi / 4)
    r = math.sin((pan + 1) * math.pi / 4)
    return np.stack([x * l, x * r], axis=1) * 1.414


def place(buf, x, at, gain=1.0):
    """Add x (mono or stereo) into stereo buf starting at `at` seconds."""
    if x.ndim == 1:
        x = stereo(x)
    i = int(at * SR)
    if i >= len(buf) or i + len(x) <= 0:
        return
    if i < 0:
        x = x[-i:]
        i = 0
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i] * gain


def db(x):
    return 10 ** (x / 20)


def reverb(x, seconds=1.8, mix=0.25, seed=1, damp=5000):
    """Stereo reverb from a synthetic decaying-noise impulse."""
    n = int(seconds * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    irs = []
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-t * 6.9 / seconds)
        ir = lp(ir, damp)
        ir[: int(0.012 * SR)] = 0
        irs.append(ir / np.sqrt(np.sum(ir ** 2)))
    if x.ndim == 1:
        x = stereo(x)
    wet = np.stack([signal.fftconvolve(x[:, c], irs[c])[: len(x)] for c in range(2)], axis=1)
    return x * (1 - mix) + wet * mix * 1.6


# ---------------------------------------------------------------- instruments (mono)

def ep(f, dur, vel=0.8):
    """Electric piano: bell-ish partials with a soft tremolo."""
    t = t_(dur + 0.6)
    x = (np.sin(2 * np.pi * f * t) * np.exp(-t * 1.6) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3.0)
         + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 5) + 0.06 * np.sin(2 * np.pi * 7.1 * f * t) * np.exp(-t * 14))
    x *= 1 + 0.12 * np.sin(2 * np.pi * 4.6 * t)
    x *= env_adsr(len(t), 0.004, 0.2, 0.75, 0.5)
    return x * vel * 0.5


def pad(freqs, dur, cutoff=1400, vel=0.6, attack=0.6):
    t = t_(dur + 0.8)
    x = np.zeros(len(t))
    for f in freqs:
        for d in (-0.006, 0.0, 0.0065):
            x += saw(f, t, d) * 0.33
    x = lp(x, cutoff, 2)
    x *= env_adsr(len(t), attack, 0.4, 0.85, 0.8)
    return x * vel * 0.18 / max(1, len(freqs) ** 0.5)


def pluck(f, dur=0.6, vel=0.8, ratio=1.0, index=3.0, decay=6.0):
    """FM pluck: kalimba, marimba, synth pluck by ratio and decay."""
    t = t_(dur + 0.3)
    I = index * np.exp(-t * 18)
    x = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * ratio * t)) * np.exp(-t * decay)
    x *= env_adsr(len(t), 0.002, 0.05, 1.0, 0.2)
    return x * vel * 0.45


def bell(f, dur=2.0, vel=0.7):
    t = t_(dur + 1.0)
    I = 2.2 * np.exp(-t * 2.5)
    x = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * 3.5 * t)) * np.exp(-t * 1.4)
    return x * env_adsr(len(t), 0.002, 0.1, 1.0, 0.6) * vel * 0.35


def piano(f, dur=1.2, vel=0.8):
    t = t_(dur + 0.8)
    x = np.zeros(len(t))
    for h, a, d in ((1, 1.0, 1.2), (2, 0.5, 2.0), (3, 0.25, 3.0), (4, 0.12, 4.5), (5, 0.06, 6)):
        x += a * np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * t) * np.exp(-t * d)
    x *= env_adsr(len(t), 0.003, 0.3, 0.8, 0.4)
    return lp(x, 4500) * vel * 0.32


def bass(f, dur=0.5, vel=0.8, pluck_=True):
    t = t_(dur + 0.1)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * saw(f, t)
    x = lp(x, 700)
    e = np.exp(-t * (4.5 if pluck_ else 0.8))
    return x * e * env_adsr(len(t), 0.005, 0.05, 1, 0.08) * vel * 0.5


def kick(vel=0.9):
    t = t_(0.45)
    f = 45 + 85 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 7.5)
    x[:60] += noise(60, 3) * 0.3
    return x * vel


def snare(vel=0.7, seed=1):
    t = t_(0.3)
    x = bp(noise(len(t), seed), 1200, 8000) * np.exp(-t * 18) * 0.7 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.5
    return x * vel * 0.7


def brush(vel=0.5, seed=2):
    t = t_(0.35)
    e = np.minimum(1, t / 0.06) * np.exp(-np.maximum(0, t - 0.06) * 12)
    return lp(noise(len(t), seed), 3500) * e * vel * 0.25


def hat(vel=0.4, seed=4, open_=False):
    t = t_(0.25 if open_ else 0.08)
    return hp(noise(len(t), seed), 7000) * np.exp(-t * (14 if open_ else 60)) * vel * 0.35


def shaker(vel=0.3, seed=5):
    t = t_(0.1)
    e = np.minimum(1, t / 0.02) * np.exp(-t * 40)
    return bp(noise(len(t), seed), 4000, 11000) * e * vel * 0.3


def clap(vel=0.6, seed=6):
    t = t_(0.25)
    x = np.zeros(len(t))
    for o in (0, 0.011, 0.023):
        i = int(o * SR)
        b = bp(noise(len(t) - i, seed + i), 900, 6000) * np.exp(-np.arange(len(t) - i) / SR * 30)
        x[i:] += b
    return x * vel * 0.4


# ---------------------------------------------------------------- moods

MOODS = {
    "noir": dict(bpm=72, swing=0.12, chords=[["D3", "F3", "A3", "C4", "E4"], ["Bb2", "D3", "F3", "A3"], ["G2", "Bb2", "D3", "F3", "A3"], ["A2", "C#3", "G3", "Bb3"]],
                 bass=["D2", "Bb1", "G1", "A1"], keys="ep", lead="bell", drums="brush", scale=["D4", "F4", "G4", "A4", "C5", "D5"], cutoff=1100,
                 about="late-night jazz: electric piano, upright bass, brushes"),
    "warm": dict(bpm=92, swing=0.0, chords=[["C3", "E3", "G3"], ["B2", "D3", "G3"], ["A2", "C3", "E3", "G3"], ["F2", "A2", "C3", "E3"]],
                 bass=["C2", "B1", "A1", "F1"], keys="kalimba", lead="kalimba", drums="shaker", scale=["C5", "D5", "E5", "G5", "A5"], cutoff=1600,
                 about="handmade and warm: kalimba, soft pad, shaker"),
    "bright": dict(bpm=104, swing=0.0, chords=[["F3", "A3", "C4"], ["C3", "E3", "G3"], ["D3", "F3", "A3", "C4"], ["Bb2", "D3", "F3"]],
                   bass=["F1", "C2", "D2", "Bb1"], keys="pluck", lead="pluck", drums="pop", scale=["F4", "G4", "A4", "C5", "D5"], cutoff=2200,
                   about="curious and upbeat: synth plucks, kick, claps"),
    "wonder": dict(bpm=64, swing=0.0, chords=[["E3", "G#3", "B3", "D#4"], ["C#3", "E3", "G#3", "B3"], ["A2", "C#3", "E3", "G#3"], ["B2", "D#3", "F#3", "G#3"]],
                   bass=["E2", "C#2", "A1", "B1"], keys="bell", lead="bell", drums=None, scale=["E5", "F#5", "G#5", "B5", "C#6"], cutoff=1800,
                   about="wide and wondering: bells and a long pad, no drums"),
    "tension": dict(bpm=84, swing=0.0, chords=[["A2", "C3", "E3"], ["F2", "A2", "C3"], ["D3", "F3", "A3"], ["E2", "G#2", "B2"]],
                    bass=["A1", "F1", "D2", "E1"], keys="pulse", lead="bell", drums="tick", scale=["A4", "C5", "D5", "E5"], cutoff=900,
                    about="suspense: pulsing bass, ticking, dark pad"),
    "hopeful": dict(bpm=96, swing=0.0, chords=[["G2", "B2", "D3"], ["D3", "F#3", "A3"], ["E3", "G3", "B3"], ["C3", "E3", "G3"]],
                    bass=["G1", "D2", "E2", "C2"], keys="piano", lead="piano", drums="soft", scale=["G4", "A4", "B4", "D5", "E5"], cutoff=2000,
                    about="hopeful: piano, pad, a soft kick"),
    "lofi": dict(bpm=80, swing=0.18, chords=[["F2", "A2", "C3", "E3"], ["E2", "G2", "B2", "D3"], ["D2", "F2", "A2", "C3"], ["C3", "E3", "G3", "B3"]],
                 bass=["F1", "E1", "D1", "C2"], keys="ep", lead="ep", drums="boombap", scale=["F4", "G4", "A4", "C5", "D5"], cutoff=1300,
                 about="lo-fi study beat: electric piano, boom-bap, vinyl crackle"),
}


def music(total, mood="warm", beats=None, voiced=True, seed=7, energy=1.0):
    """A stereo music track `total` seconds long, shaped to the reel's beats {"hook": s, "twist": s}."""
    M = MOODS[mood]
    rng = random.Random(f"music:{mood}:{seed}")
    bpm = M["bpm"]
    beat = 60.0 / bpm
    bar = beat * 4
    beats = beats or {}
    hook_end = beats.get("hook", min(2.0, total * 0.1))
    twist = beats.get("twist")
    end = total
    n = int((total + 3) * SR)
    keys_buf = np.zeros((n, 2))
    pad_buf = np.zeros((n, 2))
    bass_buf = np.zeros((n, 2))
    drum_buf = np.zeros((n, 2))
    lead_buf = np.zeros((n, 2))

    def energy_at(t):
        e = 0.55 if t < hook_end else min(1.0, 0.7 + 0.3 * (t - hook_end) / max(1, (twist or end) - hook_end))
        if twist is not None:
            if twist - 0.55 <= t < twist:
                return 0.0  # the drop-out before the twist
            if t >= twist:
                e = 1.0
        if t > end - 1.6:
            e *= 0.6
        return e * energy

    nbars = int(math.ceil(total / bar)) + 1
    ci = 0
    for b in range(nbars):
        t0 = b * bar
        if t0 >= total:
            break
        chord = M["chords"][b % len(M["chords"])]
        freqs = [n2f(x) for x in chord]
        is_last = t0 + bar >= end - 0.01
        if is_last:  # resolve on the tonic
            chord = M["chords"][0]
            freqs = [n2f(x) for x in chord]
        # pad (the bed), always
        place(pad_buf, stereo(pad(freqs, bar if not is_last else max(1.0, end - t0), M["cutoff"], 0.8)), t0)
        # keys pattern
        for step in range(8):
            ts = t0 + step * beat / 2 + (M["swing"] * beat / 2 if step % 2 else 0)
            if ts >= end - 0.3:
                break
            e = energy_at(ts)
            if e <= 0.05:
                continue
            kind = M["keys"]
            if kind == "ep":
                if step in (0, 3, 6) or (step == 5 and rng.random() < 0.4):
                    for j, f in enumerate(freqs[1:] if len(freqs) > 3 else freqs):
                        place(keys_buf, stereo(ep(f, beat * 1.4, 0.45 * e), (j - 1.5) * 0.25), ts + j * 0.012)
            elif kind == "kalimba":
                f = freqs[[0, 2, 1, 2, 0, 1, 2, 1][step] % len(freqs)] * 2
                place(keys_buf, stereo(pluck(f, 0.5, 0.55 * e, ratio=2.0, index=1.6, decay=7), rng.uniform(-0.4, 0.4)), ts)
            elif kind == "pluck":
                if step in (0, 2, 3, 5, 6) :
                    f = freqs[[0, 1, 2, 1, 2, 0, 1, 2][step] % len(freqs)] * 2
                    place(keys_buf, stereo(pluck(f, 0.35, 0.5 * e, ratio=1.0, index=4, decay=11), rng.uniform(-0.3, 0.3)), ts)
            elif kind == "bell":
                if step in (0, 3, 5):
                    f = freqs[[0, 1, 2, 3][step % 4] % len(freqs)] * 2
                    place(keys_buf, stereo(bell(f, 1.6, 0.4 * e), rng.uniform(-0.5, 0.5)), ts)
            elif kind == "piano":
                if step in (0, 2, 4, 6):
                    f = freqs[[0, 2, 1, 2][step // 2] % len(freqs)] * (2 if step else 1)
                    place(keys_buf, stereo(piano(f, beat * 1.2, 0.55 * e), 0.1), ts)
            elif kind == "pulse":
                place(keys_buf, stereo(bass(n2f(M["bass"][b % 4]) * 2, beat / 2.2, 0.35 * e)), ts)
        # bass
        root = n2f(M["bass"][b % len(M["bass"])]) if not is_last else n2f(M["bass"][0])
        for step, mul in ((0, 1.0), (2, 1.5 if mood == "noir" else 1.0), (3, 1.0)):
            ts = t0 + step * beat
            if ts >= end - 0.3:
                break
            e = energy_at(ts)
            if e > 0.3 and (step == 0 or e > 0.6):
                place(bass_buf, bass(root * mul, beat * 0.9, 0.75 * e), ts)
        # drums
        dk = M["drums"]
        if dk:
            for step in range(16):
                ts = t0 + step * beat / 4 + (M["swing"] * beat / 4 if step % 2 else 0)
                if ts >= end - 0.5:
                    break
                e = energy_at(ts)
                if e < 0.62:
                    continue
                if dk == "brush":
                    if step in (4, 12):
                        place(drum_buf, stereo(brush(0.8 * e, step), 0.2), ts)
                    if step % 4 == 2:
                        place(drum_buf, stereo(hat(0.25 * e, step), -0.3), ts)
                elif dk == "shaker":
                    if step % 2 == 0:
                        place(drum_buf, stereo(shaker((0.5 if step % 4 else 0.8) * e, step), 0.3), ts)
                elif dk == "pop":
                    if step in (0, 8, 10):
                        place(drum_buf, kick(0.8 * e), ts)
                    if step in (4, 12):
                        place(drum_buf, stereo(clap(0.7 * e, step), 0.0), ts)
                    if step % 2 == 0:
                        place(drum_buf, stereo(hat(0.3 * e, step), 0.35), ts)
                elif dk == "tick":
                    if step % 2 == 0:
                        place(drum_buf, stereo(hat(0.35 * e, step), 0.4), ts)
                    if step == 0:
                        place(drum_buf, kick(0.5 * e), ts)
                elif dk == "soft":
                    if step in (0, 8):
                        place(drum_buf, kick(0.55 * e), ts)
                    if step % 4 == 2:
                        place(drum_buf, stereo(shaker(0.35 * e, step), 0.3), ts)
                elif dk == "boombap":
                    if step in (0, 7, 10):
                        place(drum_buf, kick(0.75 * e), ts)
                    if step in (4, 12):
                        place(drum_buf, stereo(snare(0.6 * e, step), 0.05), ts)
                    if step % 2 == 0:
                        place(drum_buf, stereo(hat(0.25 * e, step), -0.35), ts)
        # lead motif: only when energy is high, every other bar, sparse
        if b % 2 == 1 or (twist is not None and t0 >= twist):
            sc = [n2f(x) for x in M["scale"]]
            for step in (0, 3, 6) if rng.random() < 0.7 else (0, 4):
                ts = t0 + step * beat / 2
                e = energy_at(ts)
                if e < 0.8 or ts >= end - 1.0:
                    continue
                f = sc[rng.randrange(len(sc))]
                inst = M["lead"]
                x = {"bell": lambda: bell(f, 1.4, 0.32), "kalimba": lambda: pluck(f, 0.6, 0.4, 2.0, 1.6, 6),
                     "pluck": lambda: pluck(f, 0.4, 0.35, 1.0, 3, 9), "piano": lambda: piano(f, 1.0, 0.4),
                     "ep": lambda: ep(f, 0.8, 0.4)}[inst]()
                place(lead_buf, stereo(x, rng.uniform(-0.3, 0.3)), ts)
    # the first-frame hit and the twist lift
    place(drum_buf, stereo(kick(0.8)), 0.0)
    place(pad_buf, stereo(pad([n2f(x) for x in M["chords"][0]], 1.2, M["cutoff"] * 1.4, 1.0, attack=0.005)), 0.0)
    if twist is not None:
        place(drum_buf, stereo(kick(1.0)), twist)
        place(pad_buf, stereo(pad([n2f(x) * 2 for x in M["chords"][0][:3]], 1.6, 2400, 0.9, attack=0.01)), twist)
    mix_ = keys_buf * 0.9 + pad_buf * 0.8 + bass_buf * 0.85 + drum_buf * 0.7 + lead_buf * 0.6
    mix_ = reverb(mix_, 2.4 if mood in ("wonder", "noir") else 1.6, 0.3 if mood in ("wonder", "noir") else 0.2, seed=seed)
    mix_ = mix_[: int(total * SR)]
    # tail: fade the last 0.7 s
    f = int(0.7 * SR)
    mix_[-f:] *= np.linspace(1, 0, f)[:, None]
    peak = np.max(np.abs(mix_)) or 1
    return mix_ / peak * 0.7


# ---------------------------------------------------------------- sound effects

def _sfx(name, dur=None, seed=0, mood="warm"):
    r = np.random.default_rng(seed)
    if name in ("whoosh", "whip"):
        d = dur or (0.35 if name == "whip" else 0.7)
        t = t_(d)
        e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
        x = noise(len(t), seed)
        lo = 400 + 3000 * (t / d)
        x = bp(x, 300, 6000) * e
        x = lp(x, 2500 if name == "whoosh" else 5000)
        L = x * np.linspace(1, 0.2, len(t))
        R = x * np.linspace(0.2, 1, len(t))
        return np.stack([L, R], 1) * (0.9 if name == "whip" else 0.6)
    if name == "pop":
        t = t_(0.12)
        f = 600 * np.exp(-t * 25) + 300
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 35) * 0.6
    if name == "click":
        t = t_(0.03)
        return hp(noise(len(t), seed), 2000) * np.exp(-t * 300) * 0.5
    if name == "tick":
        t = t_(0.05)
        return (np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 120)) * 0.35
    if name in ("chime", "ding", "sparkle"):
        notes = {"chime": [1046.5, 1318.5, 1568], "ding": [1568], "sparkle": [2093, 2637, 3136, 4186]}[name]
        x = np.zeros(int(2.0 * SR))
        for i, f in enumerate(notes):
            b = bell(f, 1.2, 0.5)
            off = int(i * 0.07 * SR)
            x[off: off + len(b)] += b[: len(x) - off]
        return x
    if name == "bell":
        return bell(523.25, 3.0, 0.9)
    if name == "thunder":
        d = dur or 3.0
        t = t_(d)
        x = lp(noise(len(t), seed), 260, 4) * 3
        e = np.exp(-t * 1.1) * (0.6 + 0.4 * np.abs(np.sin(t * 7)))
        e[: int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))
        crack = hp(noise(int(0.25 * SR), seed + 1), 900) * np.exp(-t_(0.25) * 14)
        x = x * e
        x[: len(crack)] += crack * 0.6
        return x * 0.9
    if name == "impact":
        t = t_(1.4)
        f = 40 + 70 * np.exp(-t * 14)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
        x += lp(noise(len(t), seed), 900) * np.exp(-t * 9) * 0.5
        return x * 0.9
    if name == "boom":
        t = t_(2.2)
        f = 32 + 40 * np.exp(-t * 6)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) * 0.9
    if name == "riser":
        d = dur or 2.0
        t = t_(d)
        x = bp(noise(len(t), seed), 500, 9000)
        f = 200 * 2 ** (3 * t / d)
        tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3
        e = (t / d) ** 2
        return lp(x * 0.5 + tone, 1500 + 7000 * float(1)) * e * 0.7
    if name == "swell":
        d = dur or 1.6
        M = MOODS.get(mood, MOODS["warm"])
        x = pad([n2f(n) for n in M["chords"][0]], d, 2200, 1.4, attack=d * 0.8)
        return x * 1.8
    if name == "sting":
        M = MOODS.get(mood, MOODS["warm"])
        x = np.zeros(int(2.5 * SR))
        for f in [n2f(n) * 2 for n in M["chords"][0][:4]]:
            b = piano(f, 1.6, 0.7) if mood != "noir" else ep(f, 1.6, 0.7)
            x[: len(b)] += b
        k_ = kick(0.7)
        x[: len(k_)] += k_
        return x
    if name == "heartbeat":
        x = np.zeros(int(1.0 * SR))
        for o, v in ((0, 1.0), (0.22, 0.7)):
            k_ = lp(kick(v), 150)
            i = int(o * SR)
            x[i: i + len(k_)] += k_[: len(x) - i]
        return x * 0.9
    if name == "paper":
        t = t_(dur or 0.5)
        x = bp(noise(len(t), seed), 1500, 9000) * (0.5 + 0.5 * np.abs(signal.sosfilt(signal.butter(1, 30, fs=SR, output="sos"), noise(len(t), seed + 2))))
        return x * env_adsr(len(t), 0.02, 0.1, 0.8, 0.15) * 0.4
    if name == "switch":
        t = t_(1.2)
        clunk = lp(noise(int(0.06 * SR), seed), 1200) * np.exp(-t_(0.06) * 60)
        hum = (np.sin(2 * np.pi * 120 * t) * 0.15 + np.sin(2 * np.pi * 240 * t) * 0.06) * np.minimum(1, t / 0.1) * np.exp(-t * 1.2)
        x = hum.copy()
        x[: len(clunk)] += clunk * 1.2
        return x
    if name == "buzz":
        t = t_(dur or 2.0)
        x = (np.sign(np.sin(2 * np.pi * 120 * t)) * 0.05 + np.sin(2 * np.pi * 60 * t) * 0.1)
        return lp(x, 1500) * (0.8 + 0.2 * np.sin(t * 13))
    if name == "type":
        x = np.zeros(int((dur or 1.0) * SR))
        i = 0
        while i < len(x) - 3000:
            k_ = hp(noise(1200, seed + i), 1500) * np.exp(-np.arange(1200) / SR * 300) * 0.5
            x[i: i + 1200] += k_
            i += int(r.uniform(0.07, 0.16) * SR)
        return x
    if name == "shutter":
        x = np.zeros(int(0.25 * SR))
        for o in (0, 0.07):
            i = int(o * SR)
            x[i: i + 900] += hp(noise(900, seed + i), 1800) * np.exp(-np.arange(900) / SR * 200)
        return x * 0.7
    if name == "splash":
        t = t_(0.9)
        return bp(noise(len(t), seed), 600, 7000) * np.exp(-t * 5) * np.minimum(1, t / 0.01) * 0.6
    if name == "flap":
        x = np.zeros(int((dur or 0.8) * SR))
        for o in np.arange(0, len(x) / SR - 0.1, 0.11):
            i = int(o * SR)
            b = lp(noise(2500, seed + i), 900) * np.sin(np.linspace(0, np.pi, 2500))
            x[i: i + 2500] += b[: len(x) - i]
        return x * 0.5
    if name == "glitch":
        t = t_(0.35)
        x = np.sign(np.sin(2 * np.pi * r.uniform(200, 900) * t)) * 0.2 * (np.floor(t * 40) % 2)
        return x + hp(noise(len(t), seed), 3000) * 0.1
    if name == "drip":
        t = t_(0.2)
        f = 900 + 1400 * t / 0.2
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * 0.4
    if name == "footstep":
        t = t_(0.18)
        return lp(noise(len(t), seed), 700) * np.exp(-t * 38) * 0.7 + hp(noise(len(t), seed + 1), 3000) * np.exp(-t * 90) * 0.15
    raise KeyError(name)


BEDS = {"rain", "wind", "waves", "city", "birds", "room", "crickets", "fire", "crackle", "footsteps", "night"}
SFX = {"whoosh", "whip", "pop", "click", "tick", "chime", "ding", "sparkle", "bell", "thunder", "impact", "boom", "riser",
       "swell", "sting", "heartbeat", "paper", "switch", "buzz", "type", "shutter", "splash", "flap", "glitch", "drip", "footstep"}


def bed(name, dur, seed=0, rate=1.8):
    """A looping ambience: rain, wind, waves, city, birds, room, crickets, fire, crackle, footsteps, night."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    if name == "rain":
        x = bp(noise(n, seed), 800, 9000) * 0.35
        drops = np.zeros(n)
        rng = np.random.default_rng(seed)
        for i in rng.integers(0, n - 400, int(dur * 60)):
            drops[i: i + 400] += rng.uniform(0.1, 0.4) * np.exp(-np.arange(400) / 40)
        x += hp(drops * noise(n, seed + 1), 2000) * 0.6
        return np.stack([x, np.roll(x, 1300)], 1)
    if name == "wind":
        mod = 0.5 + 0.5 * np.sin(2 * np.pi * 0.13 * t) * np.sin(2 * np.pi * 0.07 * t + 1)
        x = bp(noise(n, seed), 200, 1200) * (0.3 + 0.7 * mod)
        return np.stack([x, np.roll(x, 2000)], 1) * 0.6
    if name == "waves":
        mod = (0.5 + 0.5 * np.sin(2 * np.pi * t / 5.5)) ** 2
        x = lp(noise(n, seed), 1400) * mod
        return np.stack([x, np.roll(x, 5000)], 1) * 0.7
    if name in ("city", "night"):
        x = lp(noise(n, seed), 300, 4) * 1.4 + bp(noise(n, seed + 1), 300, 2000) * 0.05
        if name == "night":
            x *= 0.6
        return np.stack([x, np.roll(x, 900)], 1) * 0.6
    if name == "room":
        x = lp(noise(n, seed), 220, 4) * 0.8
        return np.stack([x, x], 1) * 0.5
    if name in ("birds", "crickets"):
        x = np.zeros(n)
        rng = np.random.default_rng(seed)
        events = int(dur * (2.5 if name == "birds" else 8))
        for _ in range(events):
            i = int(rng.integers(0, max(1, n - SR)))
            if name == "birds":
                d = rng.uniform(0.08, 0.2)
                tt = t_(d)
                f0 = rng.uniform(2500, 4500)
                f = f0 + rng.uniform(-1500, 1500) * tt / d
                ch = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) * rng.uniform(0.1, 0.3)
            else:
                tt = t_(0.06)
                ch = np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 60 * tt) > 0) * np.sin(np.pi * tt / 0.06) * 0.1
            x[i: i + len(ch)] += ch
        return np.stack([x, np.roll(x, 700)], 1)
    if name in ("fire", "crackle"):
        x = lp(noise(n, seed), 500) * (0.4 if name == "fire" else 0.0)
        rng = np.random.default_rng(seed)
        for i in rng.integers(0, n - 300, int(dur * (25 if name == "fire" else 12))):
            x[i: i + 300] += hp(noise(300, int(i)), 2500) * np.exp(-np.arange(300) / 30) * rng.uniform(0.1, 0.5)
        return np.stack([x, x], 1) * (0.5 if name == "fire" else 0.25)
    if name == "footsteps":
        x = np.zeros(n)
        k_ = 0
        for o in np.arange(0.0, dur - 0.2, 1.0 / rate):
            s = _sfx("footstep", seed=seed + k_)
            i = int(o * SR)
            x[i: i + len(s)] += s[: n - i] * (0.8 if k_ % 2 else 1.0)
            k_ += 1
        return np.stack([x, x], 1) * 0.8
    raise KeyError(name)


def sfx(name, dur=None, seed=0, mood="warm"):
    x = _sfx(name, dur, seed, mood)
    if x.ndim == 1:
        x = stereo(x)
    return x


# ---------------------------------------------------------------- the mix

def _env(x, attack=0.03, release=0.3):
    """A smooth loudness envelope of a mono signal (0..1)."""
    a = np.abs(x)
    # peak follower via one-pole filters on a downsampled signal
    hop = 220
    m = a[: len(a) // hop * hop].reshape(-1, hop).max(axis=1)
    out = np.zeros_like(m)
    ca, cr = math.exp(-hop / (attack * SR)), math.exp(-hop / (release * SR))
    v = 0.0
    for i, s in enumerate(m):
        c = ca if s > v else cr
        v = c * v + (1 - c) * s
        out[i] = v
    e = np.repeat(out, hop)
    e = np.pad(e, (0, max(0, len(x) - len(e))), mode="edge")[: len(x)]
    return e / (e.max() or 1)


def read_wav(path):
    """Any audio file -> float stereo at SR. WAV/FLAC/OGG directly; m4a, mp3, aac and the rest through ffmpeg."""
    import soundfile as sf
    try:
        x, sr = sf.read(path, always_2d=True)
    except Exception:
        if not os.path.exists(path):
            raise
        import tempfile
        fd, tmp = tempfile.mkstemp(suffix=".wav")
        os.close(fd)
        try:
            r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-ar", str(SR), "-ac", "2", tmp],
                               capture_output=True, text=True)
            if r.returncode:
                raise SystemExit(f"can't read {path}: {r.stderr.strip()[-300:] or 'ffmpeg failed'}")
            x, sr = sf.read(tmp, always_2d=True)
        finally:
            os.remove(tmp)
    if sr != SR:
        n = int(len(x) * SR / sr)
        x = signal.resample(x, n)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    return x[:, :2]


def write_wav(path, x):
    import soundfile as sf
    sf.write(path, np.clip(x, -1, 1), SR, subtype="FLOAT")


def fit_track(x, n, beats, total):
    """Fit a real track to the reel: start on sound, loop with a crossfade if short, dip before the twist and
    lift on it, a natural 1.5 s fade at the end."""
    mono = np.abs(x).mean(axis=1)
    thr = 0.05 * (mono.max() or 1)
    on = np.where(mono > thr)[0]
    start = max(0, int(on[0]) - int(0.02 * SR)) if len(on) else 0
    x = x[start:]
    xf = int(1.0 * SR)
    while len(x) < n and len(x) > 2 * xf:
        a, b = x, x[int(0.5 * SR):]
        ramp_ = np.linspace(0, 1, xf)[:, None]
        x = np.concatenate([a[:-xf], a[-xf:] * (1 - ramp_) + b[:xf] * ramp_, b[xf:]])
    m = np.pad(x, ((0, max(0, n - len(x))), (0, 0)))[:n].copy()
    m[: int(0.03 * SR)] *= np.linspace(0, 1, int(0.03 * SR))[:, None]
    tw = beats.get("twist")
    if tw is not None and 0.6 < tw < total - 1:
        g = np.ones(n)
        a0, a1, b1 = int((tw - 0.6) * SR), int((tw - 0.1) * SR), int((tw + 0.05) * SR)
        g[a0:a1] = np.linspace(1, db(-16), a1 - a0)
        g[a1:b1] = db(-16)
        lift = int((tw + 0.05) * SR)
        g[lift:] = db(1.0)
        g[lift: lift + int(0.15 * SR)] = np.linspace(db(-16), db(1.0), len(g[lift: lift + int(0.15 * SR)]))
        m *= g[:, None]
    f = int(min(1.5, total / 6) * SR)
    m[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
    return m / (np.max(np.abs(m)) or 1) * 0.7


def build(folder, plan, shots, total, out_dir=None):
    """Mix voice, music, beds and effects for the timeline. Writes audio/mix.wav and a report."""
    out_dir = out_dir or os.path.join(folder, "audio")
    os.makedirs(out_dir, exist_ok=True)
    n = int(round(total * SR))
    snd = plan.get("sound", {})
    mus = plan.get("music", {})
    if isinstance(mus, str):
        mus = {"mood": mus}
    from .looks import resolve
    look = resolve(plan.get("look"))
    mood = mus.get("mood") or look.get("music", "warm")
    voice_path = os.path.join(out_dir, "voice.wav")
    voiced = bool(plan.get("script")) and os.path.exists(voice_path)
    events = []
    # voice
    voice = np.zeros((n, 2))
    if voiced:
        v = read_wav(voice_path)
        place(voice, v, float(plan.get("voice_offset", 0.0)))
    # music
    beats = dict(plan.get("beats", {}))
    if plan.get("hook"):
        beats.setdefault("hook", plan["hook"].get("to", 2.0))
    music_source = None
    bed_path = None
    if mus.get("file"):
        bed_path = os.path.join(folder, mus["file"])
        music_source = mus["file"]
    elif mood != "none" and not mus.get("synth"):
        from . import library
        slug = mus.get("bed") or library.pick(mood, int(plan.get("seed", 7)), length=total)
        if slug:
            bed_path = library.path(slug)
            if bed_path:
                meta = library.index().get(slug, {})
                music_source = f"{slug}: {meta.get('source', '')} ({meta.get('licence', '')})"
    if bed_path:
        m = fit_track(read_wav(bed_path), n, beats, total)
    elif mood == "none":
        m = np.zeros((n, 2))
    else:
        m = music(total, mood, beats, voiced, int(plan.get("seed", 7)), mus.get("energy", 1.0))
        m = np.pad(m, ((0, max(0, n - len(m))), (0, 0)))[:n]
        music_source = f"synthesized ({mood})"
    # beds
    beds = np.zeros((n, 2))
    for b in snd.get("beds", []):
        a, z = float(b.get("from", 0)), float(b.get("to", total))
        x = bed(b["name"], max(0.1, z - a), seed=len(events), rate=b.get("rate", 1.8))
        fade = int(min(0.4, (z - a) / 3) * SR)
        x[:fade] *= np.linspace(0, 1, fade)[:, None]
        x[-fade:] *= np.linspace(1, 0, fade)[:, None]
        x /= (np.max(np.abs(x)) or 1)
        place(beds, x, a, db(b.get("gain", -14)))
        events.append({"t": a, "name": b["name"], "kind": "bed", "to": z})
    # effects: plan-wide, per shot, and automatic ones
    fxbuf = np.zeros((n, 2))
    fx_list = list(snd.get("sfx", []))
    for s in shots:
        for fx in s.get("sfx", []):
            fx = dict(fx)
            fx["t"] = s["start"] + float(fx.get("t", 0))
            fx_list.append(fx)
        tr = s.get("transition", "cut")
        if s["index"] > 0 and snd.get("auto", True):
            if tr == "whip":
                fx_list.append({"t": s["start"] - 0.17, "name": "whip", "gain": -4, "auto": True})
            elif tr == "flash":
                fx_list.append({"t": s["start"] - 0.05, "name": "impact", "gain": -6, "auto": True})
            elif tr in ("dip", "fade"):
                fx_list.append({"t": s["start"] - 0.4, "name": "whoosh", "gain": -14, "auto": True})
    if snd.get("auto", True) and not any(f.get("t", 1) < 0.05 for f in fx_list):
        fx_list.append({"t": 0.0, "name": "sting" if mood not in ("none",) else "impact", "gain": -8, "auto": True})
    for i, fx in enumerate(fx_list):
        x = sfx(fx["name"], fx.get("dur"), seed=i + 11, mood=mood)
        x = x / (np.max(np.abs(x)) or 1)
        place(fxbuf, x, float(fx["t"]), db(fx.get("gain", -6)))
        events.append({"t": float(fx["t"]), "name": fx["name"], "kind": "sfx", "auto": fx.get("auto", False), "gain": fx.get("gain", -6)})
    # duck the music and beds under the voice
    if voiced:
        e = _env(voice[:, 0], 0.04, 0.35)
        duck_db = float(mus.get("duck", -11))
        g = db(duck_db * np.clip(e * 1.6, 0, 1))
        m *= g[:, None]
        beds *= (db(-5 * np.clip(e * 1.6, 0, 1)))[:, None]
    music_gain = db(mus.get("gain", -15 if voiced else (-6 if bed_path else -3)))
    mix = voice * db(plan.get("voice", {}).get("gain", 0) if isinstance(plan.get("voice"), dict) else 0) \
        + m * music_gain + beds + fxbuf * (0.8 if voiced else 1.0)
    # the last 0.7 s fades with the picture
    f = int(0.7 * SR)
    if plan.get("end_fade", True):
        mix[-f:] *= np.linspace(1, 0, f)[:, None]
    # gentle safety limiter before the loudness pass
    pk = np.max(np.abs(mix)) or 1
    mix = mix / pk * 0.89
    raw = os.path.join(out_dir, "mix-raw.wav")
    write_wav(raw, mix)
    write_wav(os.path.join(out_dir, "music.wav"), m * music_gain)
    # stems for the audibility check: the effects, and everything else, on the same scale as mix-raw
    fx_stem = fxbuf * (0.8 if voiced else 1.0) / pk * 0.89
    write_wav(os.path.join(out_dir, "sfx.wav"), fx_stem)
    write_wav(os.path.join(out_dir, "rest.wav"), mix - fx_stem)
    final = os.path.join(out_dir, "mix.wav")
    meas = loudnorm(raw, final, target=-16.0, tp=-1.5)
    with open(os.path.join(out_dir, "sound.json"), "w") as fp:
        json.dump({"mood": mood, "music": music_source, "events": events, "voiced": voiced, "loudness": meas, "total": total}, fp, indent=1)
    return final, events


# ---------------------------------------------------------------- loudness

def _ff():
    exe = shutil.which("ffmpeg")
    if not exe:
        raise SystemExit("ffmpeg not found")
    return exe


def loudnorm(src, dst, target=-16.0, tp=-1.5, lra=11.0):
    """Two-pass EBU R128 loudness normalisation with ffmpeg. Returns the first pass's measurement."""
    p = subprocess.run([_ff(), "-hide_banner", "-nostats", "-i", src, "-af",
                        f"loudnorm=I={target}:TP={tp}:LRA={lra}:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    txt = p.stderr
    j = json.loads(txt[txt.rindex("{"): txt.rindex("}") + 1])
    af = (f"loudnorm=I={target}:TP={tp}:LRA={lra}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
          f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.run([_ff(), "-y", "-loglevel", "error", "-i", src, "-af", af, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_f32le", dst], check=True)
    return j


def measure(path):
    """Integrated loudness (LUFS) and true peak (dBTP) of a file's audio, measured by ffmpeg's ebur128."""
    p = subprocess.run([_ff(), "-hide_banner", "-nostats", "-i", path, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True)
    txt = p.stderr
    I = re.findall(r"I:\s+(-?[\d.]+|-inf) LUFS", txt)
    P = re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", txt)
    LRA = re.findall(r"LRA:\s+(-?[\d.]+) LU", txt)
    return {"lufs": float(I[-1]) if I else None, "true_peak": float(P[-1]) if P else None, "lra": float(LRA[-1]) if LRA else None}
