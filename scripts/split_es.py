#!/usr/bin/env python3
"""Writes the two files visitors actually download, next to public/data/rh-static.json (9-nov-2026):

  rh-static-lite.json  the snapshot without the Spanish texts, flag "es":"split"  (about a quarter lighter)
  rh-static-es.json    { slug: [title_es, why_great_es, why_cheap_es] }            (Spanish visitors only)
  rh-static-why.json   { slug: full English why_great }  (7-dic-2026, list of 1,000 item 1)

7-dic-2026: the long "why great" texts were 39% of the lite file every page downloads. In the lite file each one is
now cut to its lead (whole sentences, up to about 240 characters) with the flag "why":"split"; the full texts are in
rh-static-why.json, which src/lib/snapshotRaw.ts loads on home pages, on any page that is not a list, before any
filter or search that reads the texts, and after the visitor's first tap or key press.

rh-static.json itself is unchanged: other scripts read it. realhunt.co's worker serves the lite file at
/data/rh-static.json and src/lib/static-db.ts joins the Spanish texts back before any home is shown.
Run by scripts/build_static.py after every snapshot; safe to run by hand.
"""
import json, os, sys

import re

def lead(t: str, most: int = 240) -> str:
    """The first whole sentences of t, up to about `most` characters (at least one sentence)."""
    t = (t or "").strip()
    if len(t) <= most: return t
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9\u00c0-\u024f\"'(])", t)
    out = ""
    for p in parts:
        if out and len(out) + 1 + len(p) > most: break
        out = (out + " " + p).strip()
    return out if out and len(out) < len(t) else t

def split(folder: str) -> int:
    snap = json.load(open(os.path.join(folder, "rh-static.json"), encoding="utf8"))
    es = {}
    for r in snap.get("rows", []):
        t = [r.pop("title_es", None), r.pop("why_great_es", None), r.pop("why_cheap_es", None)]
        if r.get("slug") and any(t): es[r["slug"]] = t
    snap["es"] = "split"
    why = {}
    for r in snap.get("rows", []):
        t = r.get("why_great")
        if r.get("slug") and isinstance(t, str):
            l = lead(t)
            if len(l) < len(t): why[r["slug"]] = t; r["why_great"] = l
    snap["why"] = "split"
    for name, data in (("rh-static-lite.json", snap), ("rh-static-es.json", es), ("rh-static-why.json", why)):
        tmp = os.path.join(folder, name + ".tmp")
        json.dump(data, open(tmp, "w", encoding="utf8"), separators=(",", ":"), ensure_ascii=False)
        os.replace(tmp, os.path.join(folder, name))
    return len(es)

if __name__ == "__main__":
    d = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "data")
    print(f"split_es: {split(d)} homes with Spanish texts")
