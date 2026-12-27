#!/usr/bin/env python3
"""Card thumbnails for realhunt.co (7-nov-2026).

Makes a 480 px wide WebP copy (target under 40 KB) of every home photo in the static snapshot, for the cards and
mini-cards (src/lib/thumbs.ts). The home page gallery keeps the full photos.

    python3 scripts/make_thumbs.py <rh-static.json> <local finds dir> <site root in webs-estaticas>

Writes <site root>/t/finds/<name>.webp and <site root>/t/sb/<name>.webp. Add-only: a thumbnail that already exists
is never rewritten and nothing is ever deleted (realhunt-media is built from this folder). Sources, in order: the
local repo copy (public/finds), the copy already in the deploy tree, then a download (Supabase bucket or
realhunt-media). Failures are counted and skipped; the site falls back to the original photo.

15-nov-2026: also a mid-size copy (800 px wide, target under 90 KB) of the MAIN photo of each home, for the top of
the home page on a phone, where the full photo (up to 1,440 px and 275 KB) is more than the screen can show. Written
to <site root>/t/m/finds/<name>.webp and t/m/sb/<name>.webp. Same rules: add-only, failures skipped.

21-nov-2026: the mid-size copy is made for EVERY main photo (a photo narrower than 800 px is re-encoded at its own
size; before, only photos wider than 1,000 px had one, so every run downloaded about 300 photos just to measure them
and MID_PHOTOS stayed off). After the run the script writes <site root>/t/index.txt, one line per copy that exists
(finds/<name>.webp, sb/<name>.webp, m/finds/<name>.webp, m/sb/<name>.webp). scripts/build_static.py reads it from
realhunt-media and marks each row of the snapshot (th, tm), and the app only asks for copies a row is marked with
(learnThumbs in src/lib/thumbs.ts). Exit code 1 when a photo of a published home is left without its copy (the
publish goes on: that home shows its original photo), with the list in the output.

28-nov-2026: the Pages project realhunt-media takes 20,000 files at most and the publish stops at 19,600
(.github/workflows/rh-auto-publish.yml, "Commit, check and push"). With 1,006 homes the new copies alone pushed the
deploy over that and the whole publish stopped. Now the script counts the room that is left (room_for_new_files)
and, when the new copies do not all fit, makes only the ones of the homes that fit whole (fit_to_budget), in the
order of the snapshot. The others are named in the output and made by a later run, once there is room; until then
those homes show their original photo (their row has th = 0), exactly as when a copy fails.

28-nov-2026 (later): the photos (finds/) and these copies (t/) are now published by their own Pages project,
realhunt-img, built from the same folder of webs-estaticas (_rhbuild/img.py there), and realhunt-media leaves them
out. Each project takes 20,000 files, so the room is now counted for realhunt-img alone: the files under finds/ and
t/ of the site folder. The addresses do not change: the worker of realhunt-media asks realhunt-img for them.

18-dic-2026: realhunt-img is full (19,444 of 20,000 files) and the homes added since 14 Dec had no room for their
copies: none of the 85 could have its whole set (794 files), so none had any and their cards loaded the full
photos (a price-band page went from 1.2 MB to 1.9 MB and the check after every publication failed). Now, when the
new copies do not all fit, the FIRST photo of each of those homes gets its two copies first (the 480 px one cards
show and the 800 px one of the home page: one or two files a home), and whole homes come after with the room that
is left. mark_rows() adds t1 = 1 to a row whose first photo has its 480 px copy, and the app asks for that copy
even when the home does not have the whole set (learnThumbs in src/lib/thumbs.ts). The guard goes from 19,600 to
19,750 files (the build of realhunt-img stops at 19,900). This only buys time: about 250 files are left under the
limit, so the photos still need a second image project or object storage.

18-dic-2026 (later the same day): the copies that do not fit in realhunt-img now stay in realhunt-media, which has
room for thousands of files (about 10,100 of 20,000) and whose worker looks in its own files first for /t/...
Their paths are listed in <site>/_rhbuild/here.txt: the build of realhunt-img skips them and the build of
realhunt-media keeps them (_rhbuild/img.py and _rhbuild/assets.py in webs-estaticas). Nothing else changes: same
addresses, same t/index.txt. That list takes HERE_MAX copies at most, and the last FIRSTS_FLOOR of them are kept for
first photos (the copy cards show), so whole sets stop first and cards keep their small photo for months longer.
Still not for ever: at about 20 new homes a day the photos will need object storage in the end.

27-dic-2026: 1,099 homes came in one night and both projects were nearly full, while 3,213 copies were of homes that are
no longer published (rejected, sold). Copies are no longer add-only: at the start of a publication (RH_PUBLISH=1)
prune_orphans() removes the copies under t/ whose photo no published home uses and no source file names. Only copies,
which can always be made again: the photos themselves (finds/, the Supabase bucket) are never touched.

Keep thumb_key() in sync with thumb() and mid() in src/lib/thumbs.ts.
"""
import io
import json
import os
import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

MEDIA = "https://realhunt-media.pages.dev"
FINDS = re.compile(r"^(?:https://realhunt-media\.pages\.dev|https://realhunt\.co)?/finds/([A-Za-z0-9][A-Za-z0-9._-]{0,180})\.(?:webp|jpe?g|png)$", re.I)
SUPA = re.compile(r"^https://oykcsmextclpdnugixqz\.supabase\.co/storage/v1/object/public/realhunt-finds/([A-Za-z0-9][A-Za-z0-9._-]{0,180})\.(?:webp|jpe?g|png)$", re.I)
WIDTH, MAX_H, TARGET = 480, 720, 40 * 1024
MID_WIDTH, MID_MAX_H, MID_TARGET = 800, 1200, 90 * 1024
# Photos written in the code and shown as small tiles (VIBE_FALLBACK in src/community/v6.tsx).
EXTRA = ["/finds/DdOGB56ABXI-0.webp", "/finds/lake-como-peglio-85000-0.webp", "/finds/lake-como-plesio-89000-0.webp", "/finds/DcAr2EbIAqx-1.webp",
         "/finds/Dc56aI-icMP-1.webp", "/finds/DdPBLT2CLlb-1.webp", "/finds/acquappesa-sea-view-39000.webp", "/finds/grotte-santo-stefano-13000.webp"]
UA = {"User-Agent": "realhunt-thumbs/1.0 (+https://realhunt.co)"}
# Keep in sync with the realhunt-img check in .github/workflows/rh-auto-publish.yml (guard 19,750 files under finds/
# and t/; _rhbuild/img.py in webs-estaticas stops the build of realhunt-img at 19,900). RESERVE is left free for the
# photos added by hand between two runs.
PAGES_GUARD, RESERVE = 19750, 100
# Copies kept in realhunt-media (see the note of 18-dic-2026 above). MEDIA_GUARD is the guard of that project in the
# workflow; MEDIA_RESERVE is left for the pages of new homes; MEDIA_ASSETS is what its build adds (shared assets).
HERE_FILE = "_rhbuild/here.txt"
HERE_MAX, FIRSTS_FLOOR = 8500, 1500 # _rhbuild/assets.py stops at 9,000
MEDIA_GUARD, MEDIA_RESERVE, MEDIA_ASSETS = 19600, 1500, 1300


def thumb_key(url):
    """'finds/<name>.webp' or 'sb/<name>.webp' for a photo URL, None when there is no thumbnail for it."""
    m = FINDS.match(url or "")
    if m:
        return f"finds/{m.group(1)}.webp"
    m = SUPA.match(url or "")
    if m:
        return f"sb/{m.group(1)}.webp"
    return None


def make(data, width=WIDTH, max_h=MAX_H, target=TARGET, qualities=(62, 52, 42), min_source=0):
    """WebP copy of a photo, `width` px wide at most. None when the photo is not wider than `min_source`."""
    from PIL import Image  # imported here so --selftest runs without Pillow
    im = Image.open(io.BytesIO(data))
    if min_source and im.size[0] <= min_source:
        return None
    im = im.convert("RGB")
    im.thumbnail((width, max_h), Image.LANCZOS)
    out = b""
    for q in qualities:
        b = io.BytesIO()
        im.save(b, "WEBP", quality=q, method=6)
        out = b.getvalue()
        if len(out) <= target:
            break
    return out


def make_mid(data):
    return make(data, MID_WIDTH, MID_MAX_H, MID_TARGET, (74, 66, 58))


def mid_key(url):
    """'m/finds/<name>.webp' or 'm/sb/<name>.webp': the mid-size copy of a main photo."""
    k = thumb_key(url)
    return "m/" + k if k else None


def source_bytes(url, local_dir, site_root):
    m = FINDS.match(url)
    if m:
        name = url.rsplit("/", 1)[1]
        for p in (os.path.join(local_dir, name), os.path.join(site_root, "finds", name)):
            if os.path.isfile(p):
                with open(p, "rb") as fh:
                    return fh.read()
        url = MEDIA + "/finds/" + name
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
        return r.read()


def read_here(site_root):
    """The copies kept in realhunt-media: paths like t/sb/name-0.webp from <site>/_rhbuild/here.txt that exist."""
    try:
        with open(os.path.join(site_root, HERE_FILE), encoding="utf-8") as fh:
            lines = {l.strip() for l in fh}
    except OSError:
        return set()
    return {l for l in lines if l.startswith("t/") and l.endswith(".webp") and os.path.isfile(os.path.join(site_root, l))}


def write_here(site_root, here):
    path = os.path.join(site_root, HERE_FILE)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path + ".tmp", "w", encoding="utf-8") as fh:
        fh.write("".join(l + "\n" for l in sorted(here)))
    os.replace(path + ".tmp", path)


def room_for_new_files(rows_path, site_root):
    """(room in realhunt-img, room in realhunt-media) for new copies, None when this is not the publish layout
    (<dist>/data/<snapshot> next to <dist>/assets, and the site folder present): then nothing is limited.
    realhunt-img publishes finds/ and t/ of the site folder except the copies listed in _rhbuild/here.txt;
    realhunt-media publishes the rest of the folder, those copies and the shared assets its build adds."""
    dist_assets = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(rows_path))), "assets")
    # 19-dic-2026: the publish workflow now makes the copies BEFORE the build, when there is no <dist> yet; it says so
    # with RH_PUBLISH=1 and the limits apply all the same.
    built = os.path.isdir(dist_assets)
    if not os.path.isdir(site_root) or not (built or os.environ.get("RH_PUBLISH") == "1"):
        return None
    here = len(read_here(site_root))
    photos = sum(len(files) for d in ("finds", "t") for _, _, files in os.walk(os.path.join(site_root, d)))
    everything = sum(len(files) for _, _, files in os.walk(site_root))
    img_room = max(0, PAGES_GUARD - (photos - here) - RESERVE)
    media_files = everything - photos + here + max(MEDIA_ASSETS, len(os.listdir(dist_assets)) if built else 0)
    media_room = max(0, min(HERE_MAX - here, MEDIA_GUARD - MEDIA_RESERVE - media_files))
    return img_room, media_room


def fit_to_budget(rows, todo, budget):
    """The copies of `todo` that fit in `budget` new files, whole homes only and in the order of the snapshot (a home
    with half its copies still shows its original photos, so half a home would be wasted files)."""
    want = {k: u for u, k in todo}
    kept, used = [], set()
    for r in rows:
        urls = r.get("image_urls") or []
        keys = [k for k in dict.fromkeys(thumb_key(u) for u in urls) if k and k in want and k not in used]
        mk = mid_key(next(iter(urls), None))
        if mk and mk in want and mk not in used:
            keys.append(mk)
        if not keys or len(kept) + len(keys) > budget:
            continue
        used.update(keys)
        kept += [(want[k], k) for k in keys]
    return kept


def first_photos(rows, todo, budget):
    """The copies cards need most, for when whole homes do not fit (18-dic-2026): the 480 px copy of the FIRST photo
    of each home and its mid-size copy. One or two files a home, both or none, in the order of the snapshot."""
    want = {k: u for u, k in todo}
    kept = []
    for r in rows:
        first = next(iter(r.get("image_urls") or []), None)
        keys = [k for k in dict.fromkeys((thumb_key(first), mid_key(first))) if k and k in want]
        if not keys or len(kept) + len(keys) > budget:
            continue
        kept += [(want.pop(k), k) for k in keys]
    return kept


PHOTO_NAME = re.compile(r"([A-Za-z0-9][A-Za-z0-9._-]{0,180})\.(?:webp|jpe?g|png)\b", re.I)


def names_in_source(repo_root, folders=("src", "seo", "public/data", "scripts")):
    """The photo names (without extension) written anywhere in the source and the data files."""
    out = set()
    for d in folders:
        for root, _, files in os.walk(os.path.join(repo_root, d)):
            for f in files:
                if f.endswith((".ts", ".tsx", ".js", ".mjs", ".json", ".py", ".html", ".md", ".css", ".txt")):
                    with open(os.path.join(root, f), encoding="utf-8", errors="ignore") as fh:
                        out.update(PHOTO_NAME.findall(fh.read()))
    return out


def prune_orphans(rows, site_root, repo_root, min_rows=2000, max_share=0.4):
    """Removes the copies under t/ of photos that no published home shows and no source file names (27-dic-2026).
    Does nothing when the snapshot looks short or when it would remove more than `max_share` of the copies."""
    if len(rows) < min_rows:
        print(f"prune: only {len(rows)} homes in the snapshot, nothing removed")
        return 0
    keep = {k for r in rows for k in (thumb_key(u) for u in (r.get("image_urls") or [])) if k}
    keep |= {k for k in (thumb_key(u) for u in EXTRA) if k}
    keep |= {"m/" + k for k in keep}
    named = names_in_source(repo_root)
    have, gone = 0, []
    for sub in ("finds", "sb", "m/finds", "m/sb"):
        d = os.path.join(site_root, "t", sub)
        for f in (os.listdir(d) if os.path.isdir(d) else []):
            if f.endswith(".webp"):
                have += 1
                if f"{sub}/{f}" not in keep and f[:-5] not in named:
                    gone.append(os.path.join(d, f))
    if len(gone) > have * max_share:
        print(f"prune: {len(gone)} of {have} copies look unused, too many: nothing removed")
        return 0
    for p in gone:
        os.remove(p)
    if gone:
        write_here(site_root, read_here(site_root))
    print(f"prune: {len(gone)} of {have} copies removed (photos no published home shows)")
    return len(gone)


def main(rows_path, local_dir, site_root):
    with open(rows_path) as fh:
        snap = json.load(fh)
    rows = snap.get("rows", snap) if isinstance(snap, dict) else snap
    if os.environ.get("RH_PUBLISH") == "1":
        prune_orphans(rows, site_root, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    urls = [u for r in rows for u in (r.get("image_urls") or [])] + EXTRA
    todo, seen = [], set()
    for u in urls:
        k = thumb_key(u)
        if not k or k in seen:
            continue
        seen.add(k)
        if not os.path.exists(os.path.join(site_root, "t", k)):
            todo.append((u, k))
    # mid-size copies: the first photo of each home
    mids = []
    for r in rows:
        first = next(iter(r.get("image_urls") or []), None)
        k = mid_key(first)
        if not k or k in seen:
            continue
        seen.add(k)
        if not os.path.exists(os.path.join(site_root, "t", k)):
            mids.append((first, k))
    todo += mids
    rooms = room_for_new_files(rows_path, site_root)
    left_out = 0
    img_room = None
    if rooms is not None:
        img_room, media_room = rooms
        room = img_room + media_room                                 # first photos may use all of it
        room_sets = img_room + max(0, media_room - FIRSTS_FLOOR)     # whole sets leave the floor for first photos
        if len(todo) > room_sets:
            firsts = first_photos(rows, todo, room)
            taken = {k for _, k in firsts}
            fits = fit_to_budget(rows, [t for t in todo if t[1] not in taken], max(0, room_sets - len(firsts)))
            left_out = len(todo) - len(firsts) - len(fits)
            print(f"thumbnails: {left_out} of {len(todo)} new copies not made: room for {img_room} more files in realhunt-img and {media_room} in realhunt-media "
                  f"(20,000 files each; the last {FIRSTS_FLOOR} are kept for first photos); "
                  f"{len(firsts)} copies of first photos and {len(fits)} of whole homes fit, the other photos of those homes show the original")
            todo = firsts + fits
    stats = {"made": 0, "failed": 0, "bytes": 0, "mid": 0}

    def one(item):
        u, k = item
        try:
            data = source_bytes(u, local_dir, site_root)
            out = make_mid(data) if k.startswith("m/") else make(data)
            dst = os.path.join(site_root, "t", k)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            tmp = dst + ".tmp"
            with open(tmp, "wb") as fh:
                fh.write(out)
            os.replace(tmp, dst)
            return len(out)
        except Exception as e:  # noqa: BLE001 - one bad photo must not stop the rest
            print(f"thumb failed {u}: {e}", file=sys.stderr)
            return -1

    made_keys = []
    with ThreadPoolExecutor(max_workers=max(2, (os.cpu_count() or 2) * 2)) as ex:
        for (_, k), n in zip(todo, ex.map(one, todo)):
            if n < 0:
                stats["failed"] += 1
            elif n > 0:
                stats["made"] += 1
                stats["bytes"] += n
                made_keys.append(k)
    # the copies made beyond the room of realhunt-img stay in realhunt-media (listed in _rhbuild/here.txt)
    if img_room is not None and len(made_keys) > img_room:
        here = read_here(site_root) | {"t/" + k for k in made_keys[img_room:]}
        write_here(site_root, here)
        print(f"thumbnails: {len(made_keys) - img_room} of the new copies stay in realhunt-media ({len(here)} listed in {HERE_FILE}, at most {HERE_MAX})")
    avg = stats["bytes"] / stats["made"] / 1024 if stats["made"] else 0
    have = write_index(site_root)
    missing = sorted(k for k in seen if k not in have)
    line = f"thumbnails: {len(seen)} copies wanted ({len(mids)} mid-size to make), {len(seen) - len(todo) - left_out} already there, {left_out} left for a later run (no room), {stats['made']} made (avg {avg:.0f} KB), {stats['failed']} failed; t/index.txt lists {len(have)}; {len(missing)} still missing"
    print(line)
    for k in missing[:50]:
        print("  missing:", k)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as fh:
            fh.write(line + "\n")
    return 1 if missing else 0


def write_index(site_root):
    """Writes <site root>/t/index.txt: every copy under t/ (finds, sb, m/finds, m/sb), sorted. Returns the set."""
    base = os.path.join(site_root, "t")
    have = set()
    for sub in ("finds", "sb", "m/finds", "m/sb"):
        d = os.path.join(base, sub)
        if os.path.isdir(d):
            have.update(f"{sub}/{f}" for f in os.listdir(d) if f.endswith(".webp") and os.path.getsize(os.path.join(d, f)) > 0)
    os.makedirs(base, exist_ok=True)
    tmp = os.path.join(base, "index.txt.tmp")
    with open(tmp, "w") as fh:
        fh.write("".join(k + "\n" for k in sorted(have)))
    os.replace(tmp, os.path.join(base, "index.txt"))
    return have


def mark_rows(rows, have):
    """th / tm / t1 on each row (see src/lib/thumbs.ts learnThumbs): th = 1 when every photo with a copy rule has its
    480 px copy, tm = 1 when the main photo has its 800 px copy, t1 = 1 when the main photo has its 480 px copy.
    Used by scripts/build_static.py."""
    for r in rows:
        keys = [k for k in (thumb_key(u) for u in (r.get("image_urls") or [])) if k]
        r["th"] = 1 if keys and all(k in have for k in keys) else 0
        first = next(iter(r.get("image_urls") or []), None)
        mk = mid_key(first)
        r["tm"] = 1 if mk and mk in have else 0
        # 18-dic-2026: the first photo has its 480 px copy even if the home does not have the whole set (see the top)
        fk = thumb_key(first)
        r["t1"] = 1 if fk and fk in have else 0
    return rows


def mark_files(site_root, paths):
    """Marks th / tm / t1 again, from the copies that exist in the site folder (the lines of its t/index.txt), on every
    home of the given data files that already carries those marks, and writes the files back.
    19-dic-2026: the publish workflow runs this BEFORE the build, right after making the copies of the new homes, so
    the pages of that same publication already use them. Before, pages were built first: after each import of homes
    the new ones showed full photos until the next publication, and that publication failed its weight check
    (18-dic 21:40: a home page 2,825 KB, a country page 2,163 KB, a price page 2,318 KB)."""
    with open(os.path.join(site_root, "t", "index.txt"), encoding="utf-8") as fh:
        have = set(fh.read().split())
    if len(have) < 100:
        print(f"mark: only {len(have)} copies listed in {site_root}/t/index.txt, data files left as they are")
        return 1

    def homes(node, out):
        if isinstance(node, dict):
            if isinstance(node.get("image_urls"), list) and "th" in node:
                out.append(node)
            for v in node.values():
                homes(v, out)
        elif isinstance(node, list):
            for v in node:
                homes(v, out)
        return out

    for path in paths:
        try:
            with open(path, encoding="utf-8") as fh:
                data = json.load(fh)
        except (OSError, ValueError) as e:
            print(f"mark: {path} skipped ({e})")
            continue
        rows = homes(data, [])
        if not rows:
            continue
        was = [(r.get("th", 0), r.get("tm", 0), r.get("t1", 0)) for r in rows]
        mark_rows(rows, have)
        changed = sum(1 for r, w in zip(rows, was) if (r["th"], r["tm"], r["t1"]) != w)
        if changed:
            with open(path + ".tmp", "w", encoding="utf-8") as fh:
                json.dump(data, fh, separators=(",", ":"), ensure_ascii=False)
            os.replace(path + ".tmp", path)
        print(f"mark: {path}: {len(rows)} homes, {changed} changed; every small copy {sum(w[0] for w in was)} -> {sum(r['th'] for r in rows)}, first one {sum(w[2] for w in was)} -> {sum(r['t1'] for r in rows)}")
    return 0


def selftest():
    assert thumb_key("/finds/a-b_c.1.webp") == "finds/a-b_c.1.webp"
    assert thumb_key(MEDIA + "/finds/x-0.jpg") == "finds/x-0.webp"
    assert thumb_key("https://oykcsmextclpdnugixqz.supabase.co/storage/v1/object/public/realhunt-finds/us-0.webp") == "sb/us-0.webp"
    assert thumb_key("https://cdn.example.com/x.jpg") is None
    import tempfile
    with tempfile.TemporaryDirectory() as d:  # 27-dic-2026: unused copies go, used and named ones stay
        site, repo = os.path.join(d, "site"), os.path.join(d, "repo")
        os.makedirs(os.path.join(repo, "src")); open(os.path.join(repo, "src", "a.ts"), "w").write('x = "/finds/named-0.webp"')
        for k in ("finds/used-0", "finds/used-1", "m/finds/used-0", "finds/old-0", "finds/named-0"):
            os.makedirs(os.path.dirname(os.path.join(site, "t", k)), exist_ok=True); open(os.path.join(site, "t", k + ".webp"), "w").write("x")
        write_here(site, {"t/finds/old-0.webp", "t/finds/used-1.webp"})
        r_ = [{"image_urls": ["/finds/used-0.webp", "/finds/used-1.webp"]}]
        assert prune_orphans(r_, site, repo) == 0 and prune_orphans(r_, site, repo, 1, 0.1) == 0
        assert prune_orphans(r_, site, repo, 1) == 1 and not os.path.exists(os.path.join(site, "t/finds/old-0.webp"))
        assert read_here(site) == {"t/finds/used-1.webp"} and "old" not in open(os.path.join(site, HERE_FILE)).read()
    assert thumb_key("/finds/../x.webp") is None
    assert thumb_key("/top/x.webp") is None
    assert mid_key("/finds/a-0.webp") == "m/finds/a-0.webp"
    assert mid_key(MEDIA + "/finds/x-0.jpg") == "m/finds/x-0.webp"
    assert mid_key("https://cdn.example.com/x.jpg") is None
    # 18-dic-2026: first photos before whole homes, and the t1 mark
    rows_ = [{"image_urls": ["/finds/a-0.webp", "/finds/a-1.webp", "/finds/a-2.webp"]}, {"image_urls": ["/finds/b-0.webp", "/finds/b-1.webp"]},
             {"image_urls": ["https://cdn.example.com/c-0.jpg"]}, {"image_urls": ["/finds/a-0.webp", "/finds/d-1.webp"]}]
    todo_ = [(u, thumb_key(u)) for r in rows_ for u in r["image_urls"] if thumb_key(u)]
    todo_ = list(dict.fromkeys(todo_)) + [("/finds/a-0.webp", "m/finds/a-0.webp"), ("/finds/b-0.webp", "m/finds/b-0.webp")]
    f_ = first_photos(rows_, todo_, 3)
    assert [k for _, k in f_] == ["finds/a-0.webp", "m/finds/a-0.webp"], f_          # b needs two files and only one is left: none of b
    f_ = first_photos(rows_, todo_, 4)
    assert [k for _, k in f_] == ["finds/a-0.webp", "m/finds/a-0.webp", "finds/b-0.webp", "m/finds/b-0.webp"], f_
    rest_ = [t for t in todo_ if t[1] not in {k for _, k in f_}]
    assert [k for _, k in fit_to_budget(rows_, rest_, 2)] == ["finds/a-1.webp", "finds/a-2.webp"]
    assert [k for _, k in fit_to_budget(rows_, rest_, 1)] == ["finds/b-1.webp"]
    m_ = mark_rows([dict(r) for r in rows_], {"finds/a-0.webp", "m/finds/a-0.webp", "finds/b-0.webp", "finds/b-1.webp"})
    assert [(r["th"], r["tm"], r["t1"]) for r in m_] == [(0, 1, 1), (1, 0, 1), (0, 0, 0), (0, 1, 1)], m_
    try:
        from PIL import Image
    except ImportError:
        print("selftest ok (Pillow not installed: sizes not checked)")
        return
    def photo(w, h):
        b = io.BytesIO()
        Image.new("RGB", (w, h), (120, 90, 60)).save(b, "JPEG")
        return b.getvalue()
    assert Image.open(io.BytesIO(make(photo(1440, 960)))).size == (480, 320)
    assert Image.open(io.BytesIO(make_mid(photo(1440, 960)))).size == (800, 533)
    assert Image.open(io.BytesIO(make_mid(photo(600, 400)))).size == (600, 400)  # a small photo keeps its size
    rows = mark_rows([{"image_urls": ["/finds/a-0.webp", "/finds/a-1.webp"]}, {"image_urls": ["/finds/b-0.webp", "https://x.com/y.jpg"]}, {"image_urls": []}],
                     {"finds/a-0.webp", "finds/a-1.webp", "m/finds/a-0.webp", "finds/b-0.webp"})
    assert [(r["th"], r["tm"]) for r in rows] == [(1, 1), (1, 0), (0, 0)], rows
    rows2 = [{"image_urls": ["/finds/a-0.webp", "/finds/a-1.webp"]}, {"image_urls": ["/finds/b-0.webp"]}, {"image_urls": ["/finds/c-0.webp", "/finds/c-1.webp"]}]
    todo2 = [(u, thumb_key(u)) for r in rows2 for u in r["image_urls"]] + [(r["image_urls"][0], mid_key(r["image_urls"][0])) for r in rows2]
    assert [k for _, k in fit_to_budget(rows2, todo2, 5)] == ["finds/a-0.webp", "finds/a-1.webp", "m/finds/a-0.webp", "finds/b-0.webp", "m/finds/b-0.webp"]
    assert [k for _, k in fit_to_budget(rows2, todo2, 2)] == ["finds/b-0.webp", "m/finds/b-0.webp"]  # the first home does not fit, the second does
    assert fit_to_budget(rows2, todo2, 0) == [] and len(fit_to_budget(rows2, todo2, 99)) == len(todo2)
    assert room_for_new_files("/nonexistent/data/x.json", "/nonexistent/site") is None
    import tempfile
    with tempfile.TemporaryDirectory() as d:  # only finds/ and t/ count (realhunt-img); pages and data do not
        site = os.path.join(d, "site"); snap = os.path.join(d, "dist", "data", "x.json")
        for sub in ("finds", os.path.join("t", "finds"), "homes"):
            os.makedirs(os.path.join(site, sub))
        os.makedirs(os.path.join(d, "dist", "assets")); os.makedirs(os.path.dirname(snap))
        for f in (os.path.join("finds", "a.webp"), os.path.join("t", "finds", "a.webp"), os.path.join("t", "index.txt"), os.path.join("homes", "x.html")):
            open(os.path.join(site, f), "wb").write(b"x")
        # realhunt-img: 3 files; realhunt-media: 1 page + the shared assets its build adds
        assert room_for_new_files(snap, site) == (PAGES_GUARD - RESERVE - 3, min(HERE_MAX, MEDIA_GUARD - MEDIA_RESERVE - 1 - MEDIA_ASSETS))
        # a copy listed in _rhbuild/here.txt counts for realhunt-media, not for realhunt-img; lines that are not an
        # existing copy under t/ (a missing file, the list of copies, a photo) are ignored
        write_here(site, {"t/finds/a.webp", "t/finds/gone.webp", "t/index.txt", "finds/a.webp"})
        assert read_here(site) == {"t/finds/a.webp"}
        assert room_for_new_files(snap, site) == (PAGES_GUARD - RESERVE - 2, min(HERE_MAX - 1, MEDIA_GUARD - MEDIA_RESERVE - 1 - 1 - MEDIA_ASSETS - 1))
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(os.path.join(d, "t", "m", "sb"))
        open(os.path.join(d, "t", "m", "sb", "c-0.webp"), "wb").write(b"x")
        assert write_index(d) == {"m/sb/c-0.webp"}
        assert open(os.path.join(d, "t", "index.txt")).read() == "m/sb/c-0.webp\n"
    # a whole publish in a folder: realhunt-img has room for 3 more files, the rest of the copies stay in realhunt-media
    # (listed in _rhbuild/here.txt); whole sets stop FIRSTS_FLOOR files before the list is full, first photos do not
    g = globals(); saved = {k: g[k] for k in ("EXTRA", "PAGES_GUARD", "RESERVE", "HERE_MAX", "FIRSTS_FLOOR")}
    try:
        with tempfile.TemporaryDirectory() as d:
            site = os.path.join(d, "site"); local = os.path.join(d, "public", "finds"); snap = os.path.join(d, "dist", "data", "x.json")
            for sub in (os.path.join(site, "finds"), os.path.join(site, "t"), local, os.path.join(d, "dist", "assets"), os.path.dirname(snap)):
                os.makedirs(sub)
            homes = [{"image_urls": [f"/finds/{h}-{i}.jpg" for i in range(3)]} for h in "abc"]
            for r in homes:
                for u in r["image_urls"]:
                    open(os.path.join(local, u.rsplit("/", 1)[1]), "wb").write(photo(1440, 960))
            json.dump({"rows": homes}, open(snap, "w"))
            # 12 copies wanted (9 small + 3 mid-size). Room: 3 in realhunt-img, 6 in the list, the last 4 of them for first photos
            g.update(EXTRA=[], PAGES_GUARD=3, RESERVE=0, HERE_MAX=6, FIRSTS_FLOOR=4)
            assert room_for_new_files(snap, site) == (3, 6)
            main(snap, local, site)
            made = write_index(site)
            # first photos of the three homes (6 files) fit in 3 + 6; whole sets have 3 + (6 - 4) = 5 files, 6 are taken: none
            assert made == {f"finds/{h}-0.webp" for h in "abc"} | {f"m/finds/{h}-0.webp" for h in "abc"}, sorted(made)
            here = read_here(site)
            assert len(here) == 3 and all(os.path.isfile(os.path.join(site, k)) for k in here), here
            assert room_for_new_files(snap, site) == (0, 3)
            assert [(r["th"], r["tm"], r["t1"]) for r in mark_rows([dict(r) for r in homes], made)] == [(0, 1, 1)] * 3
            # a second run with more room finishes the homes and keeps the list
            g.update(PAGES_GUARD=3, HERE_MAX=20, FIRSTS_FLOOR=0)
            main(snap, local, site)
            assert len(write_index(site)) == 12 and len(read_here(site)) == 9 and room_for_new_files(snap, site) == (0, 11)
            # and when everything fits in realhunt-img the list is not written at all
            site2 = os.path.join(d, "site2"); os.makedirs(os.path.join(site2, "t"))
            g.update(PAGES_GUARD=saved["PAGES_GUARD"], RESERVE=saved["RESERVE"], HERE_MAX=saved["HERE_MAX"], FIRSTS_FLOOR=saved["FIRSTS_FLOOR"])
            main(snap, local, site2)
            assert len(write_index(site2)) == 12 and not os.path.exists(os.path.join(site2, HERE_FILE))
    finally:
        g.update(saved)
    # marking the data files again from the copies of the site folder (what the publish workflow does before the build)
    with tempfile.TemporaryDirectory() as d:
        site = os.path.join(d, "site"); os.makedirs(os.path.join(site, "t"))
        u = [f"{MEDIA}/finds/h-{i}.jpg" for i in range(3)]
        keys = [thumb_key(x) for x in u]
        snap = os.path.join(d, "rh-static.json"); lists = os.path.join(d, "top-lists.json"); other = os.path.join(d, "other.json")
        json.dump({"v": 1, "thumbs": 1, "rows": [{"slug": "a", "image_urls": u, "th": 0, "tm": 0, "t1": 0}, {"slug": "b", "image_urls": [], "th": 0, "tm": 0, "t1": 0}]}, open(snap, "w"))
        json.dump({"cheap": {"rows": [{"slug": "a", "image_urls": u, "th": 0, "tm": 0, "t1": 0}]}, "n": 3}, open(lists, "w"))
        json.dump({"rows": [{"slug": "a", "image_urls": u}]}, open(other, "w"))        # no marks: not a file to mark
        before_other = open(other).read()
        # too few copies listed: nothing is touched
        open(os.path.join(site, "t", "index.txt"), "w").write(keys[0] + "\n")
        assert mark_files(site, [snap]) == 1 and json.load(open(snap))["rows"][0]["t1"] == 0
        filler = [f"finds/x-{i}.webp" for i in range(120)]
        open(os.path.join(site, "t", "index.txt"), "w").write("\n".join(filler + [keys[0], mid_key(u[0])]) + "\n")
        assert mark_files(site, [snap, lists, other, os.path.join(d, "missing.json")]) == 0
        a = json.load(open(snap))["rows"][0]
        assert (a["th"], a["tm"], a["t1"]) == (0, 1, 1), a
        assert json.load(open(snap))["rows"][1]["t1"] == 0 and json.load(open(snap))["thumbs"] == 1
        assert json.load(open(lists))["cheap"]["rows"][0]["t1"] == 1 and json.load(open(lists))["n"] == 3
        assert open(other).read() == before_other
        open(os.path.join(site, "t", "index.txt"), "w").write("\n".join(filler + keys + [mid_key(u[0])]) + "\n")
        assert mark_files(site, [snap]) == 0 and json.load(open(snap))["rows"][0]["th"] == 1
        # RH_PUBLISH=1: the limits apply before the build too (no <dist>/assets yet)
        os.makedirs(os.path.join(site, "finds")); rows_path = os.path.join(d, "public", "data", "x.json"); os.makedirs(os.path.dirname(rows_path))
        old_env = os.environ.pop("RH_PUBLISH", None)
        try:
            assert room_for_new_files(rows_path, site) is None
            os.environ["RH_PUBLISH"] = "1"
            assert room_for_new_files(rows_path, site) == (PAGES_GUARD - RESERVE - 1, min(HERE_MAX, MEDIA_GUARD - MEDIA_RESERVE - MEDIA_ASSETS))
        finally:
            os.environ.pop("RH_PUBLISH", None)
            if old_env is not None:
                os.environ["RH_PUBLISH"] = old_env
    print("selftest ok")


if __name__ == "__main__":
    if sys.argv[1:] == ["--selftest"]:
        selftest()
    elif len(sys.argv) >= 4 and sys.argv[1] == "--mark":
        sys.exit(mark_files(sys.argv[2], sys.argv[3:]))
    elif len(sys.argv) == 4:
        sys.exit(main(*sys.argv[1:]))
    else:
        print(__doc__)
        sys.exit(2)
