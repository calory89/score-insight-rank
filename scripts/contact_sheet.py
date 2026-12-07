"""Contact sheet of a home's photos for review by eye (list of 1,000, item 413).

  python3 scripts/contact_sheet.py <slug> [<slug> ...]       -> /tmp/sheets/<slug>.jpg, one grid per home
  python3 scripts/contact_sheet.py --urls <url> [<url> ...]  -> /tmp/sheets/urls.jpg (photos of a home not yet on the site)

Photos come from the live snapshot (realhunt.co/data/rh-static.json) or the addresses given; each tile carries its
number so a rejected photo can be named. Read-only: it downloads and draws, nothing else."""
import io, json, os, sys, urllib.request
from PIL import Image, ImageDraw

UA = {"user-agent": "Mozilla/5.0 (RealHunt contact sheet)"}
OUT = "/tmp/sheets"

def get(u: str) -> bytes:
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()

def sheet(name: str, urls: list[str], tile: int = 360, cols: int = 4) -> str:
    rows = (len(urls) + cols - 1) // cols or 1
    img = Image.new("RGB", (cols * tile, rows * tile), "white")
    d = ImageDraw.Draw(img)
    for i, u in enumerate(urls):
        x, y = (i % cols) * tile, (i // cols) * tile
        try:
            p = Image.open(io.BytesIO(get(u))).convert("RGB")
            p.thumbnail((tile - 6, tile - 6))
            img.paste(p, (x + 3, y + 3))
        except Exception as e:
            d.text((x + 10, y + tile // 2), f"failed: {str(e)[:40]}", fill="red")
        d.rectangle((x + 3, y + 3, x + 34, y + 24), fill="black")
        d.text((x + 8, y + 7), str(i), fill="white")
    os.makedirs(OUT, exist_ok=True)
    f = os.path.join(OUT, f"{name}.jpg")
    img.save(f, quality=82)
    return f

if __name__ == "__main__":
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    if a[0] == "--urls":
        print(sheet("urls", a[1:]))
        sys.exit()
    snap = json.loads(get("https://realhunt.co/data/rh-static.json"))
    rows = next(v for v in snap.values() if isinstance(v, list) and v and isinstance(v[0], dict) and "slug" in v[0])
    by = {r["slug"]: r for r in rows}
    for s in a:
        r = by.get(s)
        if not r: print(s, "not on the site"); continue
        urls = [u if u.startswith("http") else "https://realhunt.co" + u for u in r.get("image_urls") or []]
        print(sheet(s, urls))
