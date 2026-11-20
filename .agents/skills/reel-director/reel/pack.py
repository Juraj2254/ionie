"""Hand-over: the 1080p master, a copy small enough for chat, the cover, captions (.srt) and the posting text."""
import json
import os
import re
import shutil
import subprocess

from . import captions as cap
from .qa import still


def srt(words, path):
    def ts(t):
        h, r = divmod(t, 3600)
        m, s = divmod(r, 60)
        return f"{int(h):02}:{int(m):02}:{int(s):02},{int(round((s % 1) * 1000)):03}"
    lines = []
    for i, c in enumerate(cap.chunks(words, max_words=5, max_chars=32), 1):
        lines += [str(i), f"{ts(c['start'])} --> {ts(c['end'])}", " ".join(w["w"] for w in c["words"]), ""]
    with open(path, "w") as f:
        f.write("\n".join(lines))
    return path


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:48] or "reel"


def post_text(plan, total):
    p = plan.get("post", {})
    title = plan.get("title", "")
    tags = p.get("hashtags", [])
    tags = [t if t.startswith("#") else "#" + t for t in tags]
    notes = []
    cap_ = p.get("caption", "")
    first = cap_.split("\n")[0]
    if len(first) > 125:
        notes.append(f"the caption's first line is {len(first)} characters: Instagram cuts it at about 125")
    if not (3 <= len(tags) <= 5):
        notes.append(f"{len(tags)} hashtags: 3-5 specific ones work best")
    yt = p.get("yt_title") or title
    if len(yt) > 100:
        notes.append("the YouTube title is over 100 characters")
    out = [f"# Posting pack: {title}", "", f"Length {total:.1f} s · 1080x1920 · post the same file everywhere.", ""]
    out += ["## Instagram Reels", "", cap_, "", " ".join(tags), "",
            f"- Cover: `cover.jpg` (pick it in Edit cover; the grid shows the middle 3:4)",
            f"- Alt text: {p.get('alt', '')}", f"- First comment: {p.get('pinned', '')}" if p.get("pinned") else "", ""]
    out += ["## TikTok", "", (p.get("tiktok") or cap_), "", " ".join(tags[:4]), "",
            "- Cover: choose the frame with the hook text.", ""]
    out += ["## YouTube Shorts", "", f"Title: {yt}", "", f"Description: {p.get('yt_description') or first}", "",
            " ".join(tags[:3]), ""]
    out += ["## Good to know", "",
            "- These pictures are drawn in code, not filmed and not realistic, so the apps' AI labels are optional. "
            "Turn \"AI-generated\" on if you'd rather say so (TikTok: More options; Instagram: Add AI label; YouTube: Altered content).",
            "- Captions are burned in. `captions.srt` is there for YouTube or for anyone who wants them as a file.", ""]
    if notes:
        out += ["## Fix before posting", ""] + [f"- {n}" for n in notes] + [""]
    return "\n".join(x for x in out if x is not None), notes


def pack(folder, plan, words, total):
    out = os.path.join(folder, "out")
    final = os.path.join(out, "final.mp4")
    if not os.path.exists(final):
        raise SystemExit("no out/final.mp4 yet: run `reel render --final` (after the person approves the preview)")
    name = slug(plan.get("title", "reel"))
    deliver = os.path.join(out, "deliver")
    os.makedirs(deliver, exist_ok=True)
    master = os.path.join(deliver, f"{name}.mp4")
    shutil.copy(final, master)
    size = os.path.getsize(master) / 1e6
    chat = os.path.join(deliver, f"{name}-chat.mp4")
    if size > 15:
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", master, "-c:v", "libx264", "-crf", "26", "-preset", "medium",
                        "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", chat], check=True)
    else:
        shutil.copy(master, chat)
    hook = plan.get("hook")
    cover_t = plan.get("cover", (min(1.2, hook.get("to", 2.0) - 0.3) if hook else 1.0))
    still(master, cover_t, os.path.join(deliver, "cover.jpg"))
    if words:
        srt(words, os.path.join(deliver, "captions.srt"))
    txt, notes = post_text(plan, total)
    with open(os.path.join(deliver, "post.md"), "w") as f:
        f.write(txt)
    return {"folder": deliver, "master": master, "master_mb": round(size, 1), "chat": chat,
            "chat_mb": round(os.path.getsize(chat) / 1e6, 1), "notes": notes}
