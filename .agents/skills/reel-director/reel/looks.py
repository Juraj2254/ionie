"""Looks: tested settings for the whole picture and sound of a reel.

A look sets the palette, the fonts, the caption style, the finishing (grain,
vignette, bloom, grade), how the characters are drawn and the default music.
reel.json picks one ("look": "noir") and may override any key:
"look": {"base": "noir", "palette": {"accent": "#E05A47"}, "grain": 0.04}.
"""
import copy

LOOKS = {
    "noir": {
        "about": "Flat painted noir, Art Deco shapes, one warm light per shot, rain and grain.",
        "palette": {
            "bg": "#0B1020", "sky": ["#0B1020", "#1A2440", "#2C3A5C"], "far": "#18213A", "mid": "#111830",
            "near": "#090D18", "ground": "#0D1222", "ink": "#05070D", "paper": "#E9E3D2",
            "accent": "#F2B33D", "accent2": "#7FB6C9", "light": "#FFD48A", "rim": "#F6C66B",
            "skin": "#C9A27E", "text": "#F4EEDC",
        },
        "fonts": {"hook": "BebasNeue-Regular.ttf", "title": "PoiretOne-Regular.ttf", "caption": "BebasNeue-Regular.ttf", "label": "Inter.ttf"},
        "captions": {"style": "plain", "size": 92, "fill": "#F4EEDC", "highlight": "#F2B33D", "stroke": "#05070D", "case": "upper"},
        "rig": {"outline": 0, "shade": 0.18, "rim": True, "face": "dots"},
        "post": {"grain": 0.07, "vignette": 0.55, "bloom": 0.55, "saturation": 0.9, "contrast": 1.08, "tint": "#1A2440", "tint_amt": 0.06},
        "twos": False, "boil": 0.0, "paper": 0.0, "shadow": 0.0,
        "music": "noir",
    },
    "papercraft": {
        "about": "Cut paper layers with soft drop shadows, animated on twos like stop motion, warm and handmade.",
        "palette": {
            "bg": "#F3E6CF", "sky": ["#FBD9A8", "#F6B98A", "#EE9A7C"], "far": "#E7B48F", "mid": "#C98E6B",
            "near": "#8C5A43", "ground": "#6E8B5A", "ink": "#3A2A22", "paper": "#FFF6E6",
            "accent": "#D9412B", "accent2": "#3E7CB1", "light": "#FFF1C9", "rim": "#FFF6E6",
            "skin": "#E2B48C", "text": "#3A2A22", "water": "#5C93B8",
        },
        "fonts": {"hook": "ArchivoBlack-Regular.ttf", "title": "PatrickHand-Regular.ttf", "caption": "ArchivoBlack-Regular.ttf", "label": "PatrickHand-Regular.ttf"},
        "captions": {"style": "box", "size": 74, "fill": "#3A2A22", "highlight": "#D9412B", "box": "#FFF6E6", "stroke": None, "case": "none"},
        "rig": {"outline": 0, "shade": 0.12, "rim": False, "face": "dots"},
        "post": {"grain": 0.025, "vignette": 0.25, "bloom": 0.0, "saturation": 1.0, "contrast": 1.0, "tint": "#F3E6CF", "tint_amt": 0.0},
        "twos": True, "boil": 0.6, "paper": 0.35, "shadow": 0.55,
        "music": "warm",
    },
    "explainer": {
        "about": "Clean flat 2D explainer: bold shapes, big numbers, labels and icons, smooth motion, no grain.",
        "palette": {
            "bg": "#141A3C", "sky": ["#0E1330", "#1C2456", "#2E3A7A"], "far": "#26306B", "mid": "#323E86",
            "near": "#0E1330", "ground": "#1C2456", "ink": "#0A0D24", "paper": "#F5F3EE",
            "accent": "#FF7A45", "accent2": "#4FD1C5", "accent3": "#FFD25A", "light": "#FFE6A8", "rim": "#FFFFFF",
            "skin": "#F0B58C", "text": "#F5F3EE", "mars": "#D8643A", "earth": "#3D8BD9", "land": "#57B36A",
        },
        "fonts": {"hook": "ArchivoBlack-Regular.ttf", "title": "ArchivoBlack-Regular.ttf", "caption": "ArchivoBlack-Regular.ttf", "label": "Inter.ttf"},
        "captions": {"style": "plain", "size": 76, "fill": "#F5F3EE", "highlight": "#FFD25A", "stroke": "#0A0D24", "case": "none"},
        "rig": {"outline": 0, "shade": 0.15, "rim": False, "face": "ovals"},
        "post": {"grain": 0.0, "vignette": 0.18, "bloom": 0.25, "saturation": 1.0, "contrast": 1.0, "tint": "#141A3C", "tint_amt": 0.0},
        "twos": False, "boil": 0.0, "paper": 0.0, "shadow": 0.0,
        "music": "bright",
    },
    "gouache": {
        "about": "Painted landscapes: soft gouache colour, paper texture, slow camera, calm and wide.",
        "palette": {
            "bg": "#EADFC8", "sky": ["#9CC3D5", "#C9DCD6", "#F1E2C4"], "far": "#9DB4B8", "mid": "#6F9480",
            "near": "#3F5E4C", "ground": "#55744F", "ink": "#24312B", "paper": "#F6EEDC",
            "accent": "#E07A4F", "accent2": "#F2C46D", "light": "#FFF2D0", "rim": "#FFF2D0",
            "skin": "#D9A27C", "text": "#24312B", "water": "#6E9FB5",
        },
        "fonts": {"hook": "ArchivoBlack-Regular.ttf", "title": "PatrickHand-Regular.ttf", "caption": "ArchivoBlack-Regular.ttf", "label": "Inter.ttf"},
        "captions": {"style": "box", "size": 70, "fill": "#24312B", "highlight": "#E07A4F", "box": "#F6EEDC", "stroke": None, "case": "none"},
        "rig": {"outline": 0, "shade": 0.12, "rim": False, "face": "dots"},
        "post": {"grain": 0.03, "vignette": 0.3, "bloom": 0.15, "saturation": 0.95, "contrast": 0.98, "tint": "#F1E2C4", "tint_amt": 0.05},
        "twos": False, "boil": 0.25, "paper": 0.5, "shadow": 0.0,
        "music": "wonder",
    },
    "chalk": {
        "about": "Chalk on a slate board: hand-drawn rough lines, handwritten type, for explainers and lessons.",
        "palette": {
            "bg": "#23302B", "sky": ["#23302B", "#26342E", "#2A3832"], "far": "#2E3D36", "mid": "#33433B",
            "near": "#1C2622", "ground": "#2A3832", "ink": "#151D1A", "paper": "#ECEBE4",
            "accent": "#F2C14E", "accent2": "#7FC8E8", "accent3": "#F28C8C", "light": "#FFFFFF", "rim": "#ECEBE4",
            "skin": "#ECEBE4", "text": "#ECEBE4",
        },
        "fonts": {"hook": "PatrickHand-Regular.ttf", "title": "PatrickHand-Regular.ttf", "caption": "PatrickHand-Regular.ttf", "label": "PatrickHand-Regular.ttf"},
        "captions": {"style": "plain", "size": 86, "fill": "#ECEBE4", "highlight": "#F2C14E", "stroke": "#151D1A", "case": "none"},
        "rig": {"outline": 7, "shade": 0.0, "rim": False, "face": "dots", "chalk": True},
        "post": {"grain": 0.05, "vignette": 0.35, "bloom": 0.0, "saturation": 1.0, "contrast": 1.0, "tint": "#23302B", "tint_amt": 0.0},
        "twos": True, "boil": 0.8, "paper": 0.3, "shadow": 0.0,
        "music": "lofi",
    },
    "pop": {
        "about": "Bold social look: saturated flat colour, thick outlines, big kinetic type. For lists, hooks and fast tips.",
        "palette": {
            "bg": "#FFD23F", "sky": ["#3BCEAC", "#2EB5A0", "#239A88"], "far": "#EE4266", "mid": "#540D6E",
            "near": "#1B1B1E", "ground": "#540D6E", "ink": "#1B1B1E", "paper": "#FFFFFF",
            "accent": "#EE4266", "accent2": "#3BCEAC", "accent3": "#540D6E", "light": "#FFFFFF", "rim": "#FFFFFF",
            "skin": "#F2B48B", "text": "#1B1B1E",
        },
        "fonts": {"hook": "Anton-Regular.ttf", "title": "Anton-Regular.ttf", "caption": "Anton-Regular.ttf", "label": "ArchivoBlack-Regular.ttf"},
        "captions": {"style": "box", "size": 88, "fill": "#1B1B1E", "highlight": "#EE4266", "box": "#FFFFFF", "stroke": None, "case": "upper"},
        "rig": {"outline": 8, "shade": 0.0, "rim": False, "face": "ovals"},
        "post": {"grain": 0.0, "vignette": 0.0, "bloom": 0.0, "saturation": 1.05, "contrast": 1.0, "tint": "#FFD23F", "tint_amt": 0.0},
        "twos": False, "boil": 0.0, "paper": 0.0, "shadow": 0.0,
        "music": "bright",
    },
    "lowpoly": {
        "about": "Low-poly 3D like a 1990s console: flat-shaded meshes, fog, low resolution, dithered and chunky.",
        "palette": {
            "bg": "#1D1630", "sky": ["#2A1B3D", "#5B3A6E", "#C76B6B"], "far": "#3B2A55", "mid": "#4F6D5A",
            "near": "#2C3E33", "ground": "#557A4F", "ink": "#120D1E", "paper": "#F0E6D2",
            "accent": "#F0A35E", "accent2": "#7EC8C8", "light": "#FFD9A0", "rim": "#FFD9A0",
            "skin": "#D49A72", "text": "#F0E6D2", "fog": "#7A5A80", "water": "#3E6E8E",
        },
        "fonts": {"hook": "BebasNeue-Regular.ttf", "title": "BebasNeue-Regular.ttf", "caption": "BebasNeue-Regular.ttf", "label": "Inter.ttf"},
        "captions": {"style": "plain", "size": 90, "fill": "#F0E6D2", "highlight": "#F0A35E", "stroke": "#120D1E", "case": "upper"},
        "rig": {"outline": 0, "shade": 0.2, "rim": True, "face": "dots"},
        "post": {"grain": 0.0, "vignette": 0.3, "bloom": 0.1, "saturation": 1.0, "contrast": 1.05, "tint": "#2A1B3D", "tint_amt": 0.0, "pixel": 3, "dither": 0.5},
        "twos": False, "boil": 0.0, "paper": 0.0, "shadow": 0.0,
        "music": "wonder",
    },
}


def _merge(a, b):
    out = copy.deepcopy(a)
    for k, v in (b or {}).items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = _merge(out[k], v)
        else:
            out[k] = copy.deepcopy(v)
    return out


def resolve(spec):
    """'noir' or {"base": "noir", ...overrides} -> a full look dict."""
    if spec is None:
        spec = "explainer"
    if isinstance(spec, str):
        if spec not in LOOKS:
            raise ValueError(f"unknown look '{spec}'. Looks: {', '.join(LOOKS)}")
        look = copy.deepcopy(LOOKS[spec])
        look["name"] = spec
        return look
    base = spec.get("base", "explainer")
    if base not in LOOKS:
        raise ValueError(f"unknown base look '{base}'. Looks: {', '.join(LOOKS)}")
    look = _merge(LOOKS[base], {k: v for k, v in spec.items() if k != "base"})
    look["name"] = base + "+"
    return look
