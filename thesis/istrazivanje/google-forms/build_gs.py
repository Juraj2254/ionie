"""Builds ionie-anketa.gs (Google Apps Script) from ../anketa.md, so the form text has one source.

Usage: python3 -I build_gs.py   (writes ionie-anketa.gs next to this file)
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "anketa.md")


def parse_block(lines):
    """Parse one form (survey or signup) into title, intro, items."""
    title, intro, items = "", [], []
    mode = None
    cur = None
    pending_desc = None
    for raw in lines:
        line = raw.rstrip("\n")
        if line.startswith("## Naslov"):
            mode = "title"; continue
        if line.startswith("## Uvod"):
            mode = "intro"; continue
        if line.startswith("## Poruka nakon slanja"):
            mode = "confirm"; items.append({"type": "confirm", "text": []}); continue
        m = re.match(r"^## (\d+)\. (.+)$", line)
        if m:
            mode = "items"; items.append({"type": "page", "title": m.group(2)}); continue
        if mode == "title" and line.strip():
            title = line.strip(); continue
        if mode == "confirm":
            if line.strip():
                items[-1]["text"].append(line.strip())
            continue
        if mode == "intro" and not line.startswith("**") and cur is None:
            intro.append(line); continue
        d = re.match(r"^\*Opis prije .*?\(uz sliku ([^)]+)\):\*$", line)
        if d:
            pending_desc = {"type": "page", "title": "", "image": d.group(1), "desc": []}
            items.append(pending_desc); continue
        if pending_desc is not None and line.strip() and not line.startswith("**"):
            pending_desc["desc"].append(line.strip()); continue
        q = re.match(r"^\*\*([A-Z]\d+)\.\*\* (.+?)(?: \*\((.+)\)\*)?$", line)
        if q:
            pending_desc = None
            mode = "items"
            cur = {"id": q.group(1), "title": q.group(2).strip(), "hint": q.group(3) or "", "options": []}
            items.append(cur); continue
        if line.startswith("- ") and cur is not None:
            cur["options"].append(line[2:].strip())
    return title, "\n".join(intro).strip(), items


def to_spec(items):
    out = []
    for it in items:
        if it.get("type") == "page":
            desc = " ".join(it.get("desc", []))
            img = it.get("image", "")
            img_file = "screens.png" if "zaslon" in img else ("brand.png" if "identitet" in img else "")
            out.append({"k": "page", "title": it["title"] or ("Kako radi ionie" if img_file == "screens.png" else "Vizualni identitet"),
                        "desc": desc, "image": img_file})
            continue
        if it.get("type") == "confirm":
            continue
        h = it["hint"]
        opts = it["options"]
        other = bool(opts) and opts[-1] == "Ostalo"
        if other:
            opts = opts[:-1]
        if "1–7" in h:
            kind = "scale"
        elif "kvačica" in h:
            kind = "consent"
        elif "kratak odgovor" in h:
            kind = "text"
        elif "do tri" in h:
            kind = "checkbox3"
        elif "više odgovora" in h:
            kind = "checkbox"
        elif not opts:
            kind = "email" if "E-adresa" in it["title"] else "text"
        else:
            kind = "choice"
        required = not ("nije obavezno" in h)
        out.append({"k": kind, "id": it["id"], "title": it["title"], "options": opts, "other": other, "required": required})
    return out


def main():
    text = open(SRC, encoding="utf-8").read()
    survey_part, signup_part = text.split("# Prijava za testiranje (zasebna forma)")
    s_title, s_intro, s_items = parse_block(survey_part.splitlines())
    confirm = next(i for i in s_items if i.get("type") == "confirm")["text"]
    p_title, p_intro, p_items = parse_block(signup_part.splitlines())
    data = {
        "survey": {"title": s_title, "intro": s_intro, "items": to_spec(s_items), "confirm": "\n\n".join(confirm)},
        "signup": {"title": p_title, "intro": p_intro, "items": to_spec(p_items)},
    }
    tpl = open(os.path.join(HERE, "template.gs"), encoding="utf-8").read()
    gs = tpl.replace("/*__DATA__*/null", json.dumps(data, ensure_ascii=False, indent=1))
    open(os.path.join(HERE, "ionie-anketa.gs"), "w", encoding="utf-8").write(gs)
    n = sum(1 for i in data["survey"]["items"] if i["k"] != "page")
    print(f"survey: {n} questions, {sum(1 for i in data['survey']['items'] if i['k']=='page')} pages; signup: {len(data['signup']['items'])} items")


if __name__ == "__main__":
    main()
