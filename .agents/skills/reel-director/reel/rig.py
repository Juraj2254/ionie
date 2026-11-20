"""Characters: a jointed 2D puppet with planted feet, a real walk cycle, blinks,
emotions and a mouth that moves on the voiceover's words.

    info = k.person("ray", x=540, y=1500, h=520, pose="walk", phase=k.t * 0.9)
    info = k.walk("ray", x0=200, x1=760, y=1500, h=520)          # no foot sliding
    k.person({"top": "#C0392B", "hair": {"style": "bun"}}, 540, 1500, 480, pose="wave")

`who` is a cast id from reel.json "cast" or a spec dict. x is the centre of the
feet, y the ground line, h the height from feet to the top of the head.
Returns {"head": (x, y, r), "hand_front": (x, y), "hand_back": (x, y), "box": (x, y, w, h)}
so props can be put in a hand. Every character registers itself as a subject,
so the checks can tell when a story-critical character is too small.
"""
import math
import zlib

import skia

from .canvas import clamp, shade, hex_rgba, to_skcolor, noise1

BUILDS = {  # leg width, arm width, shoulder width, head radius (all x h), hip height
    "slim": (0.062, 0.052, 0.21, 0.105, 0.47),
    "average": (0.074, 0.06, 0.24, 0.105, 0.47),
    "broad": (0.09, 0.075, 0.29, 0.104, 0.46),
    "round": (0.085, 0.066, 0.3, 0.11, 0.42),
    "kid": (0.08, 0.064, 0.24, 0.15, 0.4),
    "elder": (0.07, 0.058, 0.23, 0.105, 0.46),
}

DEFAULT = {
    "build": "average", "skin": None, "hair": {"style": "short", "color": "#2B1D14"},
    "top": "#3E5C8A", "bottom": "#2A2F3A", "shoes": "#1A1A1F", "coat": None, "dress": None,
    "hat": None, "accessory": None, "sleeves": "long", "eyes": "#141414",
}

# side-view poses: hip/knee for front (F) and back (B) leg, shoulder/elbow for arms, lean, head tilt
POSES = {
    "stand": dict(hF=3, kF=3, hB=-3, kB=3, sF=6, eF=14, sB=-6, eB=12, lean=0, head=0),
    "idle": dict(hF=3, kF=3, hB=-3, kB=3, sF=6, eF=14, sB=-6, eB=12, lean=0, head=0),
    "point": dict(hF=4, kF=3, hB=-6, kB=4, sF=84, eF=4, sB=-8, eB=14, lean=3, head=-3),
    "reach": dict(hF=10, kF=6, hB=-10, kB=6, sF=62, eF=18, sB=-14, eB=18, lean=10, head=-4),
    "wave": dict(hF=3, kF=3, hB=-3, kB=3, sF=150, eF=30, sB=-6, eB=12, lean=-2, head=-4),
    "cheer": dict(hF=6, kF=4, hB=-6, kB=4, sF=165, eF=10, sB=160, eB=10, lean=-4, head=-10),
    "think": dict(hF=3, kF=3, hB=-3, kB=3, sF=30, eF=140, sB=-4, eB=40, lean=2, head=6),
    "hold": dict(hF=3, kF=3, hB=-3, kB=3, sF=45, eF=60, sB=38, eB=64, lean=0, head=8),
    "umbrella": dict(hF=3, kF=3, hB=-3, kB=3, sF=6, eF=14, sB=164, eB=10, lean=0, head=-3),  # the BACK arm holds it: the face stays clear
    "slump": dict(hF=4, kF=6, hB=-4, kB=6, sF=-2, eF=6, sB=-4, eB=6, lean=16, head=22),
    "look-up": dict(hF=3, kF=3, hB=-3, kB=3, sF=4, eF=12, sB=-6, eB=10, lean=-6, head=-24),
    "sit": dict(hF=88, kF=88, hB=84, kB=92, sF=28, eF=50, sB=18, eB=56, lean=4, head=0),
    "kneel": dict(hF=88, kF=90, hB=-8, kB=105, sF=20, eF=30, sB=-10, eB=20, lean=6, head=6),
    "crouch": dict(hF=60, kF=110, hB=40, kB=120, sF=40, eF=30, sB=10, eB=30, lean=24, head=-8),
    "jump": dict(hF=30, kF=60, hB=10, kB=70, sF=150, eF=20, sB=140, eB=20, lean=-4, head=-10),
    "fall": dict(hF=30, kF=10, hB=-20, kB=20, sF=120, eF=10, sB=100, eB=20, lean=-30, head=-20),
}

EMOTIONS = {"neutral", "happy", "sad", "surprised", "angry", "worried", "determined", "calm"}


def _spec(k, who):
    if isinstance(who, str):
        cast = k.cast or {}
        if who not in cast:
            raise KeyError(f"no '{who}' in reel.json cast ({', '.join(cast) or 'empty'})")
        who = cast[who]
    spec = dict(DEFAULT)
    spec.update(who or {})
    if isinstance(spec.get("hair"), str):
        spec["hair"] = {"style": spec["hair"], "color": "#2B1D14"}
    if spec.get("skin") is None:
        spec["skin"] = k.pal.get("skin", "#D9A27C")
    return spec


def _col(k, c):
    if isinstance(c, str) and not c.startswith("#"):
        v = k.pal.get(c, "#888888")
        return v[0] if isinstance(v, list) else v
    return c


def walk_cycle(phase, amp=26, run=False):
    """Joint angles for a walk (or run) at phase (cycles, any real number)."""
    a = 2 * math.pi * phase
    A = amp * (1.45 if run else 1.0)
    hF = A * math.sin(a)
    hB = A * math.sin(a + math.pi)
    # the knee bends while its leg swings forward (and a little at contact)
    kF = (62 if run else 40) * max(0.0, math.cos(a)) ** 1.3 + 4
    kB = (62 if run else 40) * max(0.0, math.cos(a + math.pi)) ** 1.3 + 4
    sF = -0.85 * A * math.sin(a) * (1.2 if run else 1.0)
    sB = -0.85 * A * math.sin(a + math.pi) * (1.2 if run else 1.0)
    return dict(hF=hF, kF=kF, hB=hB, kB=kB, sF=sF, eF=(70 if run else 16) + 8 * math.sin(a),
                sB=sB, eB=(70 if run else 16) - 8 * math.sin(a), lean=(14 if run else 3), head=0)


def _limb(origin, a1, l1, a2, l2):
    """Two segments from origin; angles in degrees from straight down, positive = forward (+x)."""
    x0, y0 = origin
    x1 = x0 + math.sin(math.radians(a1)) * l1
    y1 = y0 + math.cos(math.radians(a1)) * l1
    x2 = x1 + math.sin(math.radians(a2)) * l2
    y2 = y1 + math.cos(math.radians(a2)) * l2
    return (x1, y1), (x2, y2)


class _Parts:
    """Collects the figure's shapes, then draws them in passes (rim, outline, fill)."""

    def __init__(self):
        self.items = []

    def stroke(self, pts, width, color):
        pa = skia.Path()
        pa.moveTo(*pts[0])
        for p in pts[1:]:
            pa.lineTo(*p)
        self.items.append(("s", pa, width, color))

    def fill(self, path, color):
        self.items.append(("f", path, 0, color))

    def circle(self, x, y, r, color):
        pa = skia.Path()
        pa.addCircle(x, y, r)
        self.items.append(("f", pa, 0, color))

    def oval(self, x, y, rx, ry, color, rot=0):
        pa = skia.Path()
        pa.addOval(skia.Rect.MakeLTRB(x - rx, y - ry, x + rx, y + ry))
        if rot:
            pa.transform(skia.Matrix.RotateDeg(rot, skia.Point(x, y)))
        self.items.append(("f", pa, 0, color))

    def poly(self, pts, color, smooth=False):
        pa = skia.Path()
        pa.moveTo(*pts[0])
        for p in pts[1:]:
            pa.lineTo(*p)
        pa.close()
        self.items.append(("f", pa, 0, color))

    def draw(self, g, rim=None, rim_off=(0, 0), outline=0, ink="#000000", alpha=1.0, mono=None, chalk=False):
        def paint(color, width=0):
            p = skia.Paint(AntiAlias=True, Color=to_skcolor(hex_rgba(color, alpha) if isinstance(color, str) else (*color[:3], color[3] * alpha)))
            if width:
                p.setStyle(skia.Paint.kStroke_Style)
                p.setStrokeWidth(width)
                p.setStrokeCap(skia.Paint.kRound_Cap)
                p.setStrokeJoin(skia.Paint.kRound_Join)
            return p
        if rim:
            g.save()
            g.translate(*rim_off)
            for kind, pa, w, c in self.items:
                if c is None:
                    continue
                g.drawPath(pa, paint(rim, w if kind == "s" else 0))
            g.restore()
        if outline:
            for kind, pa, w, c in self.items:
                if c is None:
                    continue
                g.drawPath(pa, paint(ink, (w if kind == "s" else 0) + outline * 2) if kind == "s" else _outline_paint(paint(ink), outline * 2))
        for kind, pa, w, c in self.items:
            if c is None:
                continue
            col = mono or c
            g.drawPath(pa, paint(col, w if kind == "s" else 0))


def _outline_paint(p, width):
    p.setStyle(skia.Paint.kStrokeAndFill_Style)
    p.setStrokeWidth(width)
    p.setStrokeJoin(skia.Paint.kRound_Join)
    return p


def _mouth_open(k, speaking):
    """0..1 openness and a shape from the voiceover word under the playhead."""
    if not speaking:
        return 0.0, "rest"
    T = k.T
    for w in k.words:
        if w["start"] <= T <= w["end"]:
            word = "".join(ch for ch in w["w"].lower() if ch.isalpha()) or "a"
            frac = (T - w["start"]) / max(0.05, w["end"] - w["start"])
            ch = word[min(len(word) - 1, int(frac * len(word)))]
            if ch in "mbp":
                return 0.05, "closed"
            if ch in "fv":
                return 0.2, "teeth"
            if ch in "ou w":
                return 0.55, "round"
            if ch in "ei":
                return 0.45, "wide"
            if ch in "a":
                return 0.85, "open"
            return 0.35 + 0.25 * abs(math.sin(frac * math.pi * max(1, len(word) / 2))), "open"
    if not k.words:  # no timings: a believable chatter
        v = 0.5 + 0.5 * noise1(T * 7.0, 11)
        return clamp(v, 0, 1) * 0.8, "open"
    return 0.0, "rest"


def _blink(k, key):
    hk = zlib.crc32(key.encode())
    period = 3.1 + (hk % 100) / 60.0
    ph = (k.T + (hk % 997) / 331.0) % period
    return ph < 0.13



def _pose_now(k, track):
    name = track[0][0]
    for nm, t in track:
        if k.t >= t:
            name = nm
    return name


def _pose_track(k, track):
    """Blend between keyed poses: each change takes 0.4 s, eased with a little overshoot (anticipation and settle)."""
    track = sorted(([nm, float(t)] for nm, t in track), key=lambda x: x[1])
    cur = dict(POSES.get(track[0][0], POSES["stand"]))
    for nm, t in track[1:]:
        if k.t < t - 0.08:
            break
        q = clamp((k.t - (t - 0.08)) / 0.4)
        # anticipation: a small dip the other way, then overshoot and settle
        e = q * q * (3 - 2 * q)
        e += 0.12 * math.sin(math.pi * q) * (1 - q) * 2.0
        nxt = POSES.get(nm, POSES["stand"])
        cur = {j: cur.get(j, 0) + (nxt.get(j, 0) - cur.get(j, 0)) * e for j in set(cur) | set(nxt)}
    return cur


def _speech_energy(k):
    """0..1: how much the voice is pushing right now (mouth openness, smoothed over the last 0.25 s)."""
    if not k.words:
        return 0.0
    T0, acc = k.T, 0.0
    for i in range(4):
        k.T = T0 - i * 0.07
        acc += _mouth_open(k, True)[0]
    k.T = T0
    return clamp(acc / 4 / 0.6)


def _alive(k, A, pose, speaking):
    """Life on a held pose: breathing, a weight shift, the head looking around, and talking hands on the words."""
    A = dict(A)
    A["sF"] = A.get("sF", 0) + 4.0 * noise1(k.T * 0.7, 3)
    A["sB"] = A.get("sB", 0) + 4.0 * noise1(k.T * 0.7, 4)
    A["head"] = A.get("head", 0) + 4.0 * noise1(k.T * 0.45, 7)
    A["lean"] = A.get("lean", 0) + 2.2 * noise1(k.T * 0.3, 8)
    shift = 3.0 * noise1(k.T * 0.25, 9)          # weight from one leg to the other
    A["hF"] = A.get("hF", 0) + shift
    A["hB"] = A.get("hB", 0) + shift
    if pose == "wave":
        A["eF"] = 30 + 28 * math.sin(k.T * 9)
    if speaking and pose in ("stand", "idle", "think", "hold", "point"):  # not "umbrella": that hand is busy
        e = _speech_energy(k)
        if pose in ("stand", "idle"):
            A["sF"] += 34 * e + 10 * noise1(k.T * 1.3, 12) * e
            A["eF"] += 46 * e
        A["head"] += -5 * e + 3 * noise1(k.T * 2.0, 13) * e
        A["lean"] += 2.5 * e
    return A

def person(k, who, x, y, h, pose="stand", facing=1, view="side", phase=None, speaking=False,
           emotion="neutral", gaze=None, silhouette=None, rim=None, alpha=1.0, label=None, angles=None,
           scale_y=1.0):
    spec = _spec(k, who)
    look_rig = k.look.get("rig", {})
    legw, armw, shw, hr, hiph = BUILDS.get(spec.get("build", "average"), BUILDS["average"])
    if spec.get("build") == "kid":
        pass
    skin = _col(k, spec["skin"])
    top = _col(k, spec["top"])
    bottom = _col(k, spec["bottom"])
    shoes = _col(k, spec["shoes"])
    coat = _col(k, spec["coat"]["color"]) if isinstance(spec.get("coat"), dict) else (_col(k, spec["coat"]) if spec.get("coat") else None)
    dress = _col(k, spec["dress"]) if spec.get("dress") else None
    hair = spec.get("hair") or {"style": "bald"}
    hair_col = _col(k, hair.get("color", "#2B1D14"))
    shade_amt = look_rig.get("shade", 0.15)
    chalk = look_rig.get("chalk")
    spec["skin"] = skin
    spec["_emotion"] = emotion

    # angles
    if isinstance(pose, (list, tuple)):          # acting: [["stand", 0], ["point", 1.2], ...] (shot seconds)
        A = _pose_track(k, pose)
        pose = _pose_now(k, pose)
        A = _alive(k, A, pose, speaking)
    elif angles:
        A = dict(POSES["stand"]); A.update(angles)
    elif pose in ("walk", "run"):
        A = walk_cycle(phase if phase is not None else k.t * (1.1 if pose == "walk" else 1.8), run=pose == "run")
    else:
        A = _alive(k, dict(POSES.get(pose, POSES["stand"])), pose, speaking)
    H_ = h
    P = _Parts()
    s = facing

    # ---- legs (built at hip origin 0,0 then shifted so the lowest foot sits on the ground)
    thigh, shin = 0.235 * H_ * hiph / 0.47, 0.215 * H_ * hiph / 0.47
    footlen = 0.075 * H_
    kF1, aF = _limb((0, 0), A["hF"], thigh, A["hF"] - A["kF"], shin)
    kB1, aB = _limb((0, 0), A["hB"], thigh, A["hB"] - A["kB"], shin)
    foot_h = 0.028 * H_
    lowest = max(aF[1], aB[1]) + foot_h
    if pose in ("sit",):
        hip_y = y  # y is the seat
    else:
        hip_y = y - lowest
    breathe = 0.007 * H_ * math.sin(k.T * 2.2) if pose not in ("walk", "run") else 0
    hx = x
    def L(p):  # local side-view point -> frame (facing flips x)
        return (hx + s * p[0], hip_y + p[1] * scale_y)
    torso_len = 0.28 * H_ * (0.85 if spec.get("build") == "kid" else 1.0)
    lean = math.radians(A["lean"])
    sh_local = (math.sin(lean) * torso_len, -math.cos(lean) * torso_len + breathe)
    neck = 0.03 * H_
    r = hr * H_
    head_tilt = A.get("head", 0)
    head_local = (sh_local[0] + math.sin(lean) * (neck + r * 0.9), sh_local[1] - (neck + r * 0.92))

    back = shade(bottom, -shade_amt)
    backtop = shade(top, -shade_amt)
    backcoat = shade(coat, -shade_amt) if coat else None
    sleeve = top if spec.get("sleeves", "long") == "long" else skin
    if view == "front":
        spec["_speaking"], spec["_gaze"] = speaking, gaze
        _front(k, P, spec, A, x, y, H_, legw, armw, shw, r, skin, top, bottom, shoes, coat, dress, hair, hair_col,
               shade_amt, pose, phase)
        head_pt = (x, y - 0.885 * H_)
        hands = ((x + shw * H_ * 0.62, y - 0.47 * H_), (x - shw * H_ * 0.62, y - 0.47 * H_))
    else:
        # back arm, back leg first
        def arm(sa, ea, color, sl, handc):
            e, hnd = _limb(sh_local, sa + A["lean"], 0.17 * H_, sa + ea + A["lean"], 0.16 * H_)
            P.stroke([L(sh_local), L(e)], armw * H_, color)
            P.stroke([L(e), L(hnd)], armw * H_ * 0.92, sl)
            P.circle(*L(hnd), armw * H_ * 0.5, handc)
            return L(hnd)
        hand_back = arm(A["sB"], A["eB"], backcoat or backtop, shade(sleeve if sleeve != top else (coat or top), -shade_amt) if True else sleeve, shade(skin, -shade_amt))

        def leg(k1, a, color, shoe):
            legc = color if not dress else skin
            P.stroke([L((0, 0)), L(k1)], legw * H_, legc)
            P.stroke([L(k1), L(a)], legw * H_ * 0.9, legc)
            fx, fy = L(a)
            P.oval(fx + s * footlen * 0.35, fy + foot_h * 0.45, footlen * 0.62, foot_h * 0.9, shoe)
        leg(kB1, aB, shade(bottom, -shade_amt) if not dress else shade(skin, -shade_amt), shade(shoes, -shade_amt))
        # torso
        tw = shw * H_
        dep = tw * 0.62
        hipw = dep * 0.95
        tpts = [L((-hipw / 2, 0.02 * H_)), L((hipw / 2, 0.02 * H_)),
                L((sh_local[0] + dep / 2, sh_local[1] + 0.02 * H_)), L((sh_local[0] - dep / 2 * 0.9, sh_local[1] + 0.02 * H_))]
        if dress:
            sk = [L((-hipw * 0.8, -0.02 * H_)), L((hipw * 0.8, -0.02 * H_)), L((hipw * 1.5, 0.2 * H_)), L((-hipw * 1.4, 0.2 * H_))]
            P.poly(sk, dress)
        leg(kF1, aF, bottom, shoes)
        P.poly(tpts, top)
        # rounded shoulders and hips
        P.circle(*L((sh_local[0] - dep * 0.05, sh_local[1] + dep * 0.32)), dep * 0.48, top)
        P.circle(*L((0, 0.0)), hipw * 0.52, bottom if not dress else dress)
        if coat:
            long_ = spec["coat"].get("long", True) if isinstance(spec.get("coat"), dict) else True
            hem = (0.26 if long_ else 0.08) * H_
            cpts = [L((sh_local[0] - dep * 0.55, sh_local[1] + 0.01 * H_)), L((sh_local[0] + dep * 0.58, sh_local[1] + 0.01 * H_)),
                    L((hipw * 0.75 + math.sin(math.radians(A["hF"])) * hem * 0.4, hem)),
                    L((-hipw * 0.8 + math.sin(math.radians(A["hB"])) * hem * 0.4, hem))]
            P.poly(cpts, coat)
            P.circle(*L((sh_local[0], sh_local[1] + dep * 0.34)), dep * 0.52, coat)
            P.stroke([L((sh_local[0] + dep * 0.1, sh_local[1] + 0.04 * H_)), L((hipw * 0.35, hem * 0.9))], max(2, 0.006 * H_), shade(coat, -0.25))
        if spec.get("accessory") == "scarf":
            P.stroke([L((sh_local[0] - dep * 0.3, sh_local[1] - 0.005 * H_)), L((sh_local[0] + dep * 0.45, sh_local[1] - 0.005 * H_))], 0.05 * H_, _col(k, "accent"))
        if spec.get("accessory") == "tie":
            P.poly([L((sh_local[0] + dep * 0.42, sh_local[1] + 0.01 * H_)), L((sh_local[0] + dep * 0.5, sh_local[1] + 0.14 * H_)),
                    L((sh_local[0] + dep * 0.36, sh_local[1] + 0.14 * H_))], _col(k, "accent"))
        # neck
        P.stroke([L(sh_local), L((head_local[0], head_local[1] + r * 0.6))], armw * H_ * 0.8, shade(skin, -0.08))
        head_pt = L(head_local)
        _head_side(k, P, head_pt, r, s, head_tilt, skin, hair, hair_col, spec, emotion, speaking, gaze, chalk)
        arm_col = shade(coat, 0.08) if coat else top
        hand_front = arm(A["sF"], A["eF"], arm_col, arm_col if coat else sleeve, skin)
        if spec.get("accessory") == "bag":
            P.oval(hand_back[0], hand_back[1] + 0.05 * H_, 0.05 * H_, 0.06 * H_, _col(k, "accent"))
        hands = (hand_front, hand_back)

    # ---- draw
    rim_on = look_rig.get("rim") if rim is None else bool(rim)
    sil = silhouette if silhouette is not None else False
    mono = _col(k, "ink") if sil else None
    rim_col = _col(k, "rim") if rim_on else None
    lx = k.plan.get("light", {}).get("x", 1) if isinstance(k.plan.get("light"), dict) else 1
    rim_off = (max(2.5, 0.0075 * H_) * (1 if lx >= 0 else -1), -max(1.5, 0.004 * H_))
    if isinstance(rim, (tuple, list)):
        rim_off = (rim[0] * 0.01 * H_, rim[1] * 0.01 * H_)
    outline = look_rig.get("outline", 0) * (H_ / 600)
    P.draw(k.g, rim=rim_col, rim_off=rim_off, outline=outline, ink=_col(k, "ink"), alpha=alpha, mono=mono)
    box = (x - 0.2 * H_, y - H_, 0.4 * H_, H_)
    k.subject(*box, label=label or (who if isinstance(who, str) else "person"), person=True)
    return {"head": (head_pt[0], head_pt[1], r), "hand_front": hands[0], "hand_back": hands[1], "box": box}


def _head_side(k, P, c, r, s, tilt, skin, hair, hair_col, spec, emotion, speaking, gaze, chalk):
    x, y = c
    style = hair.get("style", "short")
    # hair behind the head
    if style in ("long", "ponytail", "afro", "bob"):
        if style == "long":
            P.poly([(x - s * r * 1.05, y - r * 0.4), (x + s * r * 0.2, y - r * 0.9), (x - s * r * 0.3, y + r * 2.0), (x - s * r * 1.15, y + r * 1.8)], hair_col)
        elif style == "ponytail":
            P.stroke([(x - s * r * 0.9, y - r * 0.2), (x - s * r * 1.5, y + r * 0.6), (x - s * r * 1.35, y + r * 1.25)], r * 0.42, hair_col)
        elif style == "afro":
            P.circle(x - s * r * 0.15, y - r * 0.25, r * 1.4, hair_col)
        elif style == "bob":
            P.poly([(x - s * r * 1.1, y - r * 0.6), (x + s * r * 0.5, y - r * 1.05), (x + s * r * 0.15, y + r * 0.95), (x - s * r * 1.1, y + r * 0.95)], hair_col)
    P.circle(x, y, r, skin)
    # nose and ear
    P.circle(x + s * r * 0.98, y + r * 0.08, r * 0.17, skin)
    P.circle(x - s * r * 0.42, y + r * 0.08, r * 0.15, shade(skin, -0.2))   # the ear, behind the cheek
    # hair on top
    if style in ("short", "curly", "bun", "ponytail", "long", "bob"):
        pts = [(x - s * r * 1.02, y + r * 0.25), (x - s * r * 1.05, y - r * 0.5), (x - s * r * 0.4, y - r * 1.08),
               (x + s * r * 0.55, y - r * 0.98), (x + s * r * 0.95, y - r * 0.45), (x + s * r * 0.45, y - r * 0.55),
               (x - s * r * 0.35, y - r * 0.3), (x - s * r * 0.55, y + r * 0.25)]
        P.poly(pts, hair_col)
        if style == "curly":
            for i in range(7):
                a = math.pi * (1.05 + i * 0.16)
                P.circle(x + math.cos(a) * r * 0.95 * s * -1, y + math.sin(a) * r * 0.95, r * 0.28, hair_col)
        if style == "bun":
            P.circle(x - s * r * 0.75, y - r * 0.85, r * 0.42, hair_col)
    elif style == "bald":
        pass
    _face(k, P, x, y, r, s, emotion, speaking, gaze, spec, side=True)
    _hat(k, P, x, y, r, s, spec)


def _face(k, P, x, y, r, s, emotion, speaking, gaze, spec, side):
    eye_col = spec.get("eyes", "#141414")
    blink = _blink(k, str(spec.get("top")) + str(spec.get("hair")))
    gx = gy = 0.0
    if gaze:
        dx, dy = gaze[0] - x, gaze[1] - y
        d = math.hypot(dx, dy) or 1
        gx, gy = dx / d * r * 0.06, dy / d * r * 0.06
    eyes = [(x + s * r * 0.5, y - r * 0.08)] if side else [(x - r * 0.36, y - r * 0.06), (x + r * 0.36, y - r * 0.06)]
    face_style = k.look.get("rig", {}).get("face", "dots")
    for ex, ey in eyes:
        if blink:
            P.stroke([(ex - r * 0.12, ey), (ex + r * 0.12, ey)], max(1.5, r * 0.06), eye_col)
        elif face_style == "ovals":
            P.oval(ex, ey, r * 0.12, r * 0.17, "#FFFFFF")
            P.circle(ex + gx + s * r * 0.03 * (1 if side else 0), ey + gy, r * 0.085, eye_col)
        else:
            P.circle(ex + gx, ey + gy, r * 0.105, eye_col)
    # brows
    bw = max(1.5, r * 0.07)
    brow_col = spec["hair"].get("color", "#2B1D14") if isinstance(spec.get("hair"), dict) else "#2B1D14"
    if isinstance(brow_col, str) and not brow_col.startswith("#"):
        brow_col = _col(k, brow_col)
    for i, (ex, ey) in enumerate(eyes):
        inner = s if side else (1 if i == 0 else -1)  # the end of the brow nearest the nose
        lift = {"surprised": 0.2, "happy": 0.06, "angry": -0.05, "determined": -0.03}.get(emotion, 0)
        tilt = {"angry": 0.11, "determined": 0.07, "sad": -0.11, "worried": -0.11}.get(emotion, 0)  # + = inner end lower
        y0 = ey - r * (0.3 + lift)
        P.stroke([(ex - inner * r * 0.16, y0 - r * tilt * 0.5), (ex + inner * r * 0.16, y0 + r * tilt)], bw, shade(brow_col, -0.1))
    # mouth
    mx = x + (s * r * 0.55 if side else 0)
    my = y + r * 0.45
    open_, shape = _mouth_open(k, speaking)
    mw = r * (0.32 if side else 0.42)
    lip = shade(spec.get("skin", "#C98B6B"), -0.45)
    if open_ > 0.08:
        oh = r * 0.3 * open_
        ow = mw * (0.55 if shape == "round" else 1.0 if shape in ("open", "wide") else 0.8)
        P.oval(mx, my, ow / 2, max(oh / 2, r * 0.04), "#3A1414")
    else:
        curve = {"happy": 0.13, "calm": 0.05, "sad": -0.1, "worried": -0.05, "angry": -0.06}.get(emotion, 0.0)
        if emotion == "surprised":
            P.oval(mx, my, mw * 0.22, r * 0.12, "#3A1414")
        else:
            P.stroke([(mx - mw / 2, my - r * curve * 0.4), (mx, my + r * curve), (mx + mw / 2, my - r * curve * 0.4)], max(1.5, r * 0.06), lip)


def _hat(k, P, x, y, r, s, spec):
    hat = spec.get("hat")
    if not hat:
        return
    hc = _col(k, spec.get("hat_color", "#1D1D22"))
    if hat == "fedora":
        P.oval(x, y - r * 0.62, r * 1.45, r * 0.2, hc)
        P.poly([(x - r * 0.85, y - r * 0.65), (x - r * 0.72, y - r * 1.3), (x + r * 0.72, y - r * 1.3), (x + r * 0.85, y - r * 0.65)], hc)
        P.stroke([(x - r * 0.84, y - r * 0.78), (x + r * 0.84, y - r * 0.78)], r * 0.16, shade(hc, 0.25))
    elif hat == "cap":
        P.poly([(x - r * 1.0, y - r * 0.35), (x - r * 0.85, y - r * 0.95), (x, y - r * 1.15), (x + r * 0.85, y - r * 0.95), (x + r * 1.0, y - r * 0.35)], hc)
        P.oval(x + s * r * 1.05, y - r * 0.38, r * 0.62, r * 0.13, hc)
    elif hat == "beanie":
        P.poly([(x - r * 1.03, y - r * 0.25), (x - r * 0.9, y - r * 1.0), (x, y - r * 1.2), (x + r * 0.9, y - r * 1.0), (x + r * 1.03, y - r * 0.25)], hc)
        P.stroke([(x - r * 1.02, y - r * 0.3), (x + r * 1.02, y - r * 0.3)], r * 0.22, shade(hc, 0.2))
    elif hat == "beret":
        P.oval(x - s * r * 0.15, y - r * 0.82, r * 1.1, r * 0.36, hc, rot=-8 * s)
    elif hat == "tophat":
        P.oval(x, y - r * 0.7, r * 1.3, r * 0.16, hc)
        P.poly([(x - r * 0.7, y - r * 0.7), (x - r * 0.7, y - r * 2.0), (x + r * 0.7, y - r * 2.0), (x + r * 0.7, y - r * 0.7)], hc)


def _front(k, P, spec, A, x, y, H_, legw, armw, shw, r, skin, top, bottom, shoes, coat, dress, hair, hair_col, shade_amt, pose, phase):
    hip_y = y - 0.47 * H_
    bob = 0.0
    lift_l = lift_r = 0.0
    if pose in ("walk", "run"):
        ph = phase if phase is not None else k.t * 1.1
        bob = -abs(math.sin(2 * math.pi * ph)) * 0.015 * H_
        lift_l = max(0, math.sin(2 * math.pi * ph)) * 0.04 * H_
        lift_r = max(0, -math.sin(2 * math.pi * ph)) * 0.04 * H_
    hip_y += bob
    hx = shw * H_ * 0.22
    legc = bottom if not dress else skin
    for side_, lift in ((-1, lift_l), (1, lift_r)):
        fx = x + side_ * hx
        P.stroke([(fx, hip_y), (fx, y - 0.03 * H_ - lift)], legw * H_, legc)
        P.oval(fx + side_ * 0.01 * H_, y - 0.014 * H_ - lift, 0.04 * H_, 0.022 * H_, shoes)
    sh_y = hip_y - 0.28 * H_
    tw = shw * H_
    if dress:
        P.poly([(x - tw * 0.35, hip_y - 0.02 * H_), (x + tw * 0.35, hip_y - 0.02 * H_), (x + tw * 0.6, hip_y + 0.2 * H_), (x - tw * 0.6, hip_y + 0.2 * H_)], dress)
    body = coat or top
    P.poly([(x - tw * 0.42, hip_y + 0.02 * H_), (x + tw * 0.42, hip_y + 0.02 * H_), (x + tw * 0.5, sh_y + 0.03 * H_), (x - tw * 0.5, sh_y + 0.03 * H_)], top)
    P.circle(x - tw * 0.42, sh_y + 0.05 * H_, 0.05 * H_, top)
    P.circle(x + tw * 0.42, sh_y + 0.05 * H_, 0.05 * H_, top)
    if coat:
        hem = hip_y + (0.26 * H_ if (not isinstance(spec.get("coat"), dict) or spec["coat"].get("long", True)) else 0.08 * H_)
        P.poly([(x - tw * 0.52, sh_y + 0.02 * H_), (x - tw * 0.1, sh_y + 0.02 * H_), (x - tw * 0.04, hem), (x - tw * 0.58, hem)], coat)
        P.poly([(x + tw * 0.52, sh_y + 0.02 * H_), (x + tw * 0.1, sh_y + 0.02 * H_), (x + tw * 0.04, hem), (x + tw * 0.58, hem)], coat)
    # arms: front-view shoulder angle from the side pose (raise for wave/cheer)
    sleeve = body if spec.get("sleeves", "long") == "long" else skin
    for side_, sa, ea in ((1, A["sF"], A["eF"]), (-1, A["sB"], A["eB"])):
        raise_ = clamp(abs(sa) / 170.0) if pose in ("wave", "cheer", "jump", "fall", "hold", "point", "reach", "umbrella") else 0.08
        ang = math.radians(8 + 165 * raise_)
        sx, sy = x + side_ * tw * 0.47, sh_y + 0.05 * H_
        ex = sx + side_ * math.sin(ang) * 0.17 * H_
        ey = sy + math.cos(ang) * 0.17 * H_
        ang2 = ang + math.radians(min(ea, 60) * 0.3) * (1 if raise_ > 0.5 else -0.4)
        hxp = ex + side_ * math.sin(ang2) * 0.16 * H_
        hyp = ey + math.cos(ang2) * 0.16 * H_
        P.stroke([(sx, sy), (ex, ey)], armw * H_, body)
        P.stroke([(ex, ey), (hxp, hyp)], armw * H_ * 0.92, sleeve)
        P.circle(hxp, hyp, armw * H_ * 0.62, skin)
    # neck, head
    hy = sh_y - 0.03 * H_ - r * 0.92
    P.stroke([(x, sh_y + 0.01 * H_), (x, hy + r * 0.6)], armw * H_ * 0.8, shade(skin, -0.08))
    style = hair.get("style", "short")
    if style == "long":
        P.poly([(x - r * 1.1, hy - r * 0.3), (x + r * 1.1, hy - r * 0.3), (x + r * 1.15, hy + r * 1.9), (x - r * 1.15, hy + r * 1.9)], hair_col)
    elif style == "afro":
        P.circle(x, hy - r * 0.3, r * 1.45, hair_col)
    elif style == "bob":
        P.poly([(x - r * 1.12, hy - r * 0.5), (x + r * 1.12, hy - r * 0.5), (x + r * 1.12, hy + r * 0.95), (x - r * 1.12, hy + r * 0.95)], hair_col)
    P.circle(x - r * 0.98, hy + r * 0.1, r * 0.18, shade(skin, -0.1))
    P.circle(x + r * 0.98, hy + r * 0.1, r * 0.18, shade(skin, -0.1))
    P.circle(x, hy, r, skin)
    if style in ("short", "curly", "bun", "ponytail", "long", "bob"):
        P.poly([(x - r * 1.04, hy + r * 0.05), (x - r * 0.95, hy - r * 0.62), (x - r * 0.35, hy - r * 1.05), (x + r * 0.45, hy - r * 1.02),
                (x + r * 0.98, hy - r * 0.6), (x + r * 1.04, hy + r * 0.0), (x + r * 0.7, hy - r * 0.42), (x - r * 0.2, hy - r * 0.55), (x - r * 0.75, hy - r * 0.35)], hair_col)
        if style == "bun":
            P.circle(x, hy - r * 1.15, r * 0.4, hair_col)
        if style == "curly":
            for i in range(9):
                a = math.pi * (1.0 + i / 8.0)
                P.circle(x + math.cos(a) * r * 0.98, hy + math.sin(a) * r * 0.98, r * 0.26, hair_col)
    if style == "ponytail":
        P.circle(x + r * 0.95, hy - r * 0.2, r * 0.32, hair_col)
        P.stroke([(x + r * 0.95, hy - r * 0.2), (x + r * 1.15, hy + r * 0.8)], r * 0.36, hair_col)
    _face(k, P, x, hy, r, 1, spec.get("_emotion", "neutral"), spec.get("_speaking", False), spec.get("_gaze"), spec, side=False)
    _hat(k, P, x, hy, r, 1, spec)


def walk(k, who, x0, x1, y, h, t0=0.0, t1=None, pose="walk", run=False, **kw):
    """Walk (or run) from x0 to x1 between shot times t0 and t1, feet planted: the stride sets the pace.
    Before t0 and after t1 the character stands."""
    t1 = k.dur if t1 is None else t1
    if k.t <= t0:
        x, moving = x0, False
    elif k.t >= t1:
        x, moving = x1, False
    else:
        x, moving = x0 + (x1 - x0) * (k.t - t0) / max(1e-6, t1 - t0), True
    facing = 1 if x1 >= x0 else -1
    stride = (1.3 if run else 0.86) * h  # distance per full cycle at this height
    phase = abs(x - x0) / stride
    kw.setdefault("facing", facing)
    if moving:
        return person(k, who, x, y, h, pose="run" if run else pose, phase=phase, **kw)
    return person(k, who, x, y, h, pose=kw.pop("end_pose", "stand"), **kw)
