#!/usr/bin/env python3
"""RealHunt share cards + static SEO data.

For every published home: a 1200x630 JPG card (public/og/deal/<slug>.jpg) that WhatsApp, X, Facebook
and LinkedIn show when someone shares the link, plus src/data/deal-meta.json (read at build time by
the prerender step in seo/prerender.ts). Runs in GitHub Actions every day.
"""
import io, json, os, sys, urllib.request, datetime
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUPA = "https://nylmhdtlshhtjkuvfbms.supabase.co"
KEY = os.environ.get("RH_ANON_KEY") or open(os.path.join(ROOT, "scripts", "anon.key")).read().strip()
SITE = "https://realhunt.co"
FONT = os.path.join(ROOT, "scripts", "fonts")
W, H = 1200, 630
# 21-nov-2026 (list 2 idea 23): the design version of the cards. When it goes up, the next daily run redraws every
# existing card once (the old ones lack the score badge) and writes it to public/og/deal/.version; after that only new
# homes get a card, as before. The share URLs carry ?v=<version>, so WhatsApp, X and Facebook fetch the new image.
CARD_VERSION = 3
VERSION_FILE = os.path.join(ROOT, "public", "og", "deal", ".version")

def cards_outdated():
    try: return int(open(VERSION_FILE).read().strip() or 0) < CARD_VERSION
    except (OSError, ValueError): return True

def rpc(fn, args):
    req = urllib.request.Request(f"{SUPA}/rest/v1/rpc/{fn}", data=json.dumps(args).encode(),
        headers={"apikey": KEY, "Authorization": f"Bearer {KEY}", "Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req, timeout=60))

def all_rows():
    # STATIC MODE (17-oct-2026): the database stays paused to save Lovable Cloud credits, so read the
    # snapshot of published homes committed in public/data/rh-static.json.
    _snap = os.path.join(ROOT, "public", "data", "rh-static.json")
    if os.path.exists(_snap):
        return [r for r in json.load(open(_snap, encoding="utf8"))["rows"]]
    rows, off = [], 0
    while True:
        # "ref" is an Insider's invite code: homes still in their 48h Insider window get their share
        # card and preview too, so a link an Insider shares never shows up as a blank preview.
        d = rpc("community_feed", {"p": {"scope": "all", "limit": 100, "offset": off, "ref": os.environ.get("RH_PREVIEW_REF", "a6616356")}})
        rows += d["rows"]; off += 100
        if off >= d["total"] or not d["rows"]: return rows

def money(n): return "€" + f"{int(n):,}"

def nice_title(d):
    import re
    t = re.sub(r"^\s*€\s?[\d.,]+\s*(k\b)?\s*[·\-–:|]\s*", "", d.get("title") or "", flags=re.I).strip()
    if not t or re.match(r"^property\s*[-–]?\s*\w*$", t, re.I):
        t = f"{str(d['sqm']) + ' m² home' if d.get('sqm') else 'Home'} in {d.get('location_name') or d.get('country') or 'Europe'}"
    return t

def fetch_img(path):
    local = os.path.join(ROOT, "public", path.lstrip("/")) if path.startswith("/") else None
    if local and os.path.exists(local): return Image.open(local).convert("RGB")
    url = path if path.startswith("http") else SITE + path
    raw = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "RealHunt-cards/1.0"}), timeout=60).read()
    return Image.open(io.BytesIO(raw)).convert("RGB")

def cover(img, w, h):
    r = max(w / img.width, h / img.height)
    img = img.resize((int(img.width * r) + 1, int(img.height * r) + 1), Image.LANCZOS)
    x, y = (img.width - w) // 2, (img.height - h) // 2
    return img.crop((x, y, x + w, y + h))

def wrap(draw, text, font, maxw, lines=2):
    words, out, cur = text.split(), [], ""
    for wd in words:
        test = (cur + " " + wd).strip()
        if draw.textlength(test, font=font) <= maxw: cur = test
        else:
            out.append(cur); cur = wd
            if len(out) == lines: break
    if len(out) < lines and cur: out.append(cur)
    if len(out) == lines and " ".join(out) != text:
        while draw.textlength(out[-1] + "…", font=font) > maxw and " " in out[-1]: out[-1] = out[-1].rsplit(" ", 1)[0]
        out[-1] += "…"
    return out

BRAND = (212, 66, 12)  # RealHunt orange, strong shade (#D4420C)
_LOGO = {}
def logo(size):
    if size not in _LOGO:
        _LOGO[size] = Image.open(os.path.join(ROOT, "scripts", "logo-mark-128.png")).convert("RGBA").resize((size, size), Image.LANCZOS)
    return _LOGO[size]

def score_badge(dr, nota, fs, fr):
    try: n = int(round(float(nota)))
    except (TypeError, ValueError): return
    if n <= 0: return
    num, lab = str(n), "score"
    green = (15, 107, 52) if n >= 90 else (27, 125, 67) if n >= 80 else (61, 126, 63)
    nw, lw = dr.textlength(num, font=fs), dr.textlength(lab, font=fr)
    x1 = W - 48; x0 = x1 - (nw + lw + 60)
    dr.rounded_rectangle((x0, 44, x1, 108), radius=32, fill=green)
    dr.text((x0 + 24, 55), num, font=fs, fill=(255, 255, 255))
    dr.text((x0 + 36 + nw, 60), lab, font=fr, fill=(255, 255, 255))

def card(d, dest):
    img = fetch_img(d["image_urls"][0])
    base = cover(img, W, H)
    shade = Image.new("L", (1, H))
    for y in range(H):
        shade.putpixel((0, y), int(max(0, (y - 220) / (H - 220)) ** 1.3 * 235))
    shade = shade.resize((W, H))
    base = Image.composite(Image.new("RGB", (W, H), (12, 13, 15)), base, shade)
    dr = ImageDraw.Draw(base)
    fb = ImageFont.truetype(os.path.join(FONT, "Poppins-Bold.ttf"), 92)
    fm = ImageFont.truetype(os.path.join(FONT, "Poppins-Medium.ttf"), 40)
    fr = ImageFont.truetype(os.path.join(FONT, "Poppins-Regular.ttf"), 28)
    fs = ImageFont.truetype(os.path.join(FONT, "Poppins-Bold.ttf"), 30)
    # brand pill (1-oct-2026 design: orange house-and-arrow mark, white pill)
    dr.rounded_rectangle((48, 44, 296, 108), radius=32, fill=(255, 255, 255))
    base.paste(logo(44), (58, 54), logo(44))
    dr.text((114, 55), "RealHunt", font=fs, fill=(17, 18, 20))
    # 21-nov-2026 (list 2, idea 23): the RealHunt score, top right, as the home page shows it (green, white text)
    score_badge(dr, d.get("nota"), fs, fr)
    y = H - 60
    loc = (d.get("location_name") or d.get("country") or "")
    meta = loc + (f"  ·  {d['sqm']} m²" if d.get("sqm") else "")
    dr.text((56, y - 34), meta, font=fr, fill=(236, 237, 238))
    import re
    title = re.sub(r"\s+for\s+€[\d,.]+$", "", nice_title(d))
    lines = wrap(dr, title, fm, W - 112, 2)
    y2 = y - 44 - 52 * len(lines)
    for i, ln in enumerate(lines): dr.text((56, y2 + i * 52), ln, font=fm, fill=(255, 255, 255))
    price = money(d["price_eur"])
    pw = dr.textlength(price, font=fb)
    dr.rounded_rectangle((44, y2 - 132, 44 + pw + 40, y2 - 14), radius=22, fill=BRAND)
    dr.text((64, y2 - 128), price, font=fb, fill=(255, 255, 255))
    base.save(dest, "JPEG", quality=78, optimize=True, progressive=True)

def default_card(rows):
    top = rows[:3]
    base = Image.new("RGB", (W, H), (255, 255, 255))
    for i, d in enumerate(top):
        try: base.paste(cover(fetch_img(d["image_urls"][0]), 392, 352), (8 + i * 397, 270))
        except Exception: pass
    dr = ImageDraw.Draw(base)
    fb = ImageFont.truetype(os.path.join(FONT, "Poppins-Bold.ttf"), 60)
    fm = ImageFont.truetype(os.path.join(FONT, "Poppins-Medium.ttf"), 30)
    base.paste(logo(52), (56, 46), logo(52))
    dr.text((122, 52), "RealHunt", font=fm, fill=(17, 18, 20))
    dr.text((56, 114), "The best homes, ranked by score.", font=fb, fill=(17, 18, 20))
    dr.text((56, 196), "Every home in any country scored 0–100 on price, place and risks.", font=fm, fill=(64, 68, 76))
    dr.rectangle((0, H - 8, W, H), fill=BRAND)
    base.save(os.path.join(ROOT, "public", "og-home.jpg"), "JPEG", quality=82, optimize=True)

def prune_cards(slugs, folder):
    """27-dic-2026: removes the cards of homes no longer published (their pages answer 404). The Pages project built from
    public/ (realhunt-top) takes 20,000 files at most: at 20,728 it stopped deploying and new homes had no share card."""
    old = [f for f in os.listdir(folder) if f.endswith(".jpg") and f[:-4] not in slugs]
    if len(slugs) >= 2000 and len(old) <= len(slugs) * 0.4:
        for f in old: os.remove(os.path.join(folder, f))
        print(f"share cards: {len(old)} of homes no longer published removed")
    n = sum(len(files) for _, _, files in os.walk(os.path.join(ROOT, "public")))
    print(f"public/ has {n} files (limit 20,000)")
    if n > 19500: print(f"::warning::public/ has {n} files and Cloudflare Pages takes 20,000: move photos of unpublished homes to archive/finds")


def main():
    rows = [r for r in all_rows() if r.get("image_urls") and r.get("price_eur")]
    outdir = os.path.join(ROOT, "public", "og", "deal"); os.makedirs(outdir, exist_ok=True)
    if "--default" in sys.argv or not os.path.exists(os.path.join(ROOT, "public", "og-home.jpg")): default_card(rows)
    made, failed = 0, 0
    redraw = "--force" in sys.argv or cards_outdated()
    if redraw: print(f"share cards: redrawing all {len(rows)} cards once (design version {CARD_VERSION})")
    for d in rows:
        dest = os.path.join(outdir, f"{d['slug']}.jpg")
        if os.path.exists(dest) and not redraw: continue
        try: card(d, dest); made += 1
        except Exception as e: print("card failed", d["slug"], e); failed += 1
    # the redraw counts as done unless most cards failed (a network outage), so it is not repeated every day
    if redraw and made and failed < made: open(VERSION_FILE, "w").write(f"{CARD_VERSION}\n")
    meta = []
    for d in rows:
        t = nice_title(d); p = money(d["price_eur"]); loc = d.get("location_name") or d.get("country") or ""
        title = f"{p} · {t}" if p not in t else t
        desc = f"{t}{'' if p in t else ' for ' + p}. {loc}. Scored and ranked on RealHunt: the best homes in every country."
        img = f"{SITE}/og/deal/{d['slug']}.jpg?v={CARD_VERSION}" if os.path.exists(os.path.join(outdir, f"{d['slug']}.jpg")) else (SITE + d["image_urls"][0] if d["image_urls"][0].startswith("/") else d["image_urls"][0])
        meta.append({"slug": d["slug"], "title": title, "desc": desc, "image": img, "country": d.get("country")})
    os.makedirs(os.path.join(ROOT, "src", "data"), exist_ok=True)
    json.dump(meta, open(os.path.join(ROOT, "src", "data", "deal-meta.json"), "w"), ensure_ascii=False, indent=0)
    # The sitemap is built from the prerendered pages at build time (seo/prerender.ts), so it only lists pages that exist.
    prune_cards({d["slug"] for d in rows}, outdir)
    print(f"{len(rows)} homes, {made} new cards")

if __name__ == "__main__":
    main()
