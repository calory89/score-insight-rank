"""Score and price history of every home (4-dic-2026, Carlos idea 16).

Run after build_static.py in the daily data job. Adds today's grade (nota) and price of each home in
public/data/rh-static.json to public/data/nota-history.json, keeping a point only when one of them changed,
for the last 400 days. Format: {"days": ["2026-11-24", ...], "h": {slug: [[day_index, nota, price_eur], ...]}}.

  python3 scripts/nota_history.py                  # today's snapshot
  python3 scripts/nota_history.py --seed-git 60    # also replay the snapshots kept in the last 60 git commits
"""
import datetime, json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SNAP = os.path.join(ROOT, "public", "data", "rh-static.json")
OUT = os.path.join(ROOT, "public", "data", "nota-history.json")
KEEP = 400


def load():
    try:
        with open(OUT, encoding="utf8") as f:
            d = json.load(f)
            if isinstance(d.get("days"), list) and isinstance(d.get("h"), dict):
                return d
    except Exception:
        pass
    return {"days": [], "h": {}}


def add(hist, day, rows):
    if hist["days"] and day < hist["days"][-1]:
        return  # never rewrite the past
    if not hist["days"] or hist["days"][-1] != day:
        hist["days"].append(day)
    i = len(hist["days"]) - 1
    for r in rows:
        slug, nota, price = r.get("slug"), r.get("nota"), r.get("price_eur")
        if not slug or not isinstance(nota, (int, float)):
            continue
        p = round(price) if isinstance(price, (int, float)) else None
        pts = hist["h"].setdefault(slug, [])
        if pts and pts[-1][0] == i:
            pts[-1] = [i, int(round(nota)), p]
        elif not pts or pts[-1][1] != int(round(nota)) or pts[-1][2] != p:
            pts.append([i, int(round(nota)), p])


def trim(hist):
    if len(hist["days"]) <= KEEP:
        return
    cut = len(hist["days"]) - KEEP
    hist["days"] = hist["days"][cut:]
    for slug, pts in list(hist["h"].items()):
        before = [p for p in pts if p[0] < cut]
        keep = [[p[0] - cut, p[1], p[2]] for p in pts if p[0] >= cut]
        if before and (not keep or keep[0][0] > 0):
            keep.insert(0, [0, before[-1][1], before[-1][2]])
        hist["h"][slug] = keep


def rows_of(text):
    d = json.loads(text)
    return d.get("rows") or []


def main(argv):
    hist = load()
    if "--seed-git" in argv:
        n = argv[argv.index("--seed-git") + 1]
        log = subprocess.run(["git", "log", f"-{n}", "--format=%H %cs", "--", "public/data/rh-static.json"], cwd=ROOT, capture_output=True, text=True).stdout.split("\n")
        last_by_day = {}
        for line in log:
            if line.strip():
                h, day = line.split()
                last_by_day.setdefault(day, h)  # git log is newest first: the day's last snapshot
        for day in sorted(last_by_day):
            try:
                text = subprocess.run(["git", "show", f"{last_by_day[day]}:public/data/rh-static.json"], cwd=ROOT, capture_output=True, text=True, check=True).stdout
                add(hist, day, rows_of(text))
            except Exception as e:
                print("skip", day, e)
    with open(SNAP, encoding="utf8") as f:
        add(hist, datetime.date.today().isoformat(), rows_of(f.read()))
    trim(hist)
    with open(OUT, "w", encoding="utf8") as f:
        json.dump(hist, f, separators=(",", ":"))
    print(f"nota history: {len(hist['days'])} days, {len(hist['h'])} homes, {os.path.getsize(OUT) // 1024} KB")


if __name__ == "__main__":
    main(sys.argv[1:])
