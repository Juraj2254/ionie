"""Where the apps put their own buttons on a 1080 x 1920 vertical video.

TikTok, Instagram Reels and YouTube Shorts cover the top bar, the right-hand
column of buttons and the bottom block (name, caption, music, progress bar).
SAFE is the union: anything the viewer must read or see goes inside it.
(Measured from the apps' current layouts, Nov 2026; the bottom block is the
largest on TikTok with a two-line caption, the right column on TikTok/Reels.)
"""
SAFE = {"left": 60, "right": 930, "top": 210, "bottom": 1500}
CAPTION_Y = 1255      # default caption centre line
HOOK_Y = 420          # default hook text top
UI_ZONES = [          # (x, y, w, h, name) the areas covered by the apps
    (0, 0, 1080, 210, "top bar"),
    (930, 560, 150, 1360, "right buttons"),
    (0, 1500, 1080, 420, "caption and name"),
]


def inside(x, y, w, h, margin=0):
    return (x >= SAFE["left"] - margin and y >= SAFE["top"] - margin and
            x + w <= SAFE["right"] + margin and y + h <= SAFE["bottom"] + margin)


def overlap(a, b):
    ax, ay, aw, ah = a
    bx, by, bw, bh = b
    ix = max(0, min(ax + aw, bx + bw) - max(ax, bx))
    iy = max(0, min(ay + ah, by + bh) - max(ay, by))
    return ix * iy
