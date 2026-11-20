"""Reel Director kit: draw animated vertical reels in code, voice them, score them, check them.

Scenes are plain functions `def shot(k): ...` in a reel's scenes.py. `k` is a
canvas.K with the helpers below bound to it (k.sky, k.person, k.title, ...).
"""
from . import canvas, explain, rig, sets
from .canvas import K

__version__ = "2.0.0"

for _mod, _names in (
    (sets, ["sky", "clouds", "ridges", "hills", "ground", "water", "building", "skyline", "lamp", "tree", "rain", "snow",
            "motes", "fog", "rays", "boat", "bird", "house", "car", "planet", "window_frame", "phone"]),
    (rig, ["person", "walk"]),
    (explain, ["title", "counter", "label", "arrow", "bars", "icon", "clock", "ring", "card", "strike"]),
):
    for _n in _names:
        setattr(K, _n, getattr(_mod, _n))

from . import recipes as _recipes  # noqa: E402
K.place = lambda self, name="plain", **kw: _recipes.set_(self, name, **kw)   # a recipe's place, from your own scene
K.prop = _recipes.prop                                                      # a built-in prop, an icon, or fn:<yours>
K.ramp = staticmethod(canvas.ramp)
K.ease = staticmethod(canvas.ease)
K.lerp = staticmethod(canvas.lerp)
K.mix = staticmethod(canvas.mix)
K.shade = staticmethod(canvas.shade)
K.noise = staticmethod(canvas.noise1)
