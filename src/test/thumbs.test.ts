import { describe, expect, it } from "vitest";
import { thumb, isThumb, onThumbError, THUMB_PREFIX, slidePhoto, photosAhead } from "@/lib/thumbs";
import { MEDIA } from "@/lib/media";

const SB = "https://oykcsmextclpdnugixqz.supabase.co/storage/v1/object/public/realhunt-finds/us-hollywood-140-501-290k-0.webp";

describe("card thumbnails", () => {
  it("maps repo photos (site path or media host) to the 480 px copy", () => {
    expect(thumb("/finds/lake-como-peglio-85000-0.webp")).toBe(`${MEDIA}/t/finds/lake-como-peglio-85000-0.webp`);
    expect(thumb(`${MEDIA}/finds/C-lmL-0xtAx-0.webp`)).toBe(`${MEDIA}/t/finds/C-lmL-0xtAx-0.webp`);
    expect(thumb("https://realhunt.co/finds/x_1.jpg")).toBe(`${MEDIA}/t/finds/x_1.webp`);
  });
  it("maps Supabase bucket photos and always outputs webp", () => {
    expect(thumb(SB)).toBe(`${MEDIA}/t/sb/us-hollywood-140-501-290k-0.webp`);
    expect(thumb(SB.replace(".webp", ".jpg"))).toBe(`${MEDIA}/t/sb/us-hollywood-140-501-290k-0.webp`);
  });
  it("leaves every other URL alone", () => {
    for (const u of ["https://cdn.thinkwebcontent.com/property/1/x.jpg", "/top/a.webp", "/finds/../x.webp", "/finds/a/b.webp", "/favicon.png", ""]) expect(thumb(u)).toBe(u);
    expect(thumb(undefined)).toBe("");
    expect(thumb(`${SB}?width=10`)).toBe(`${SB}?width=10`);
  });
  it("falls back to the original once when the thumbnail fails", () => {
    const img = document.createElement("img");
    img.src = thumb("/finds/a.webp");
    expect(isThumb(img.src)).toBe(true);
    expect(onThumbError(img, "/finds/a.webp")).toBe(true);
    expect(img.src).toContain("/finds/a.webp");
    expect(img.src.startsWith(THUMB_PREFIX)).toBe(false);
    expect(onThumbError(img, "/finds/a.webp")).toBe(false);
  });
});

import { isThumb as isThumb2 } from "@/lib/thumbs";
import { describe as d2, it as i2, expect as e2 } from "vitest";
d2("isThumb after the media fallback", () => {
  i2("treats a realhunt.co thumbnail as a thumbnail so the card falls back to the original photo", () => {
    e2(isThumb2("https://realhunt.co/t/sb/us-tampa-8105-325k-0.webp")).toBe(true);
    e2(isThumb2("https://realhunt.co/finds/x.webp")).toBe(false);
  });
});

import { learnThumbs, resetThumbs, hasMid, midSrcSet, cardSrcSet, thumb as thumb3 } from "@/lib/thumbs";
import { dealShell } from "../../seo/dealShell";
import { afterEach, describe as d3, expect as e3, it as i3 } from "vitest";
d3("only copies the snapshot names are asked for (21 Nov 2026)", () => {
  afterEach(() => resetThumbs());
  const rows = [
    { slug: "a", image_urls: ["/finds/a-0.webp", "/finds/a-1.webp"], th: 1, tm: 1 },
    { slug: "b", image_urls: ["/finds/b-0.webp"], th: 0, tm: 0 },
  ];
  i3("asks for every copy before a marked snapshot is seen (as before)", () => {
    learnThumbs({ rows: rows.map(({ th, tm, ...r }) => r) });
    e3(thumb3("/finds/b-0.webp")).toBe(`${MEDIA}/t/finds/b-0.webp`);
    e3(midSrcSet("/finds/a-0.webp")).toBeUndefined();
  });
  i3("after a marked snapshot, a home without copies shows its own photo", () => {
    learnThumbs({ thumbs: 1, rows });
    e3(thumb3("/finds/a-1.webp")).toBe(`${MEDIA}/t/finds/a-1.webp`);
    e3(thumb3("/finds/b-0.webp")).toBe("/finds/b-0.webp");
    e3(thumb3("/finds/new-home-0.webp")).toBe("/finds/new-home-0.webp");
    e3(thumb3("/finds/lake-como-peglio-85000-0.webp")).toBe(`${MEDIA}/t/finds/lake-como-peglio-85000-0.webp`); // written in the code
    e3(hasMid("/finds/a-0.webp")).toBe(true);
    e3(hasMid("/finds/b-0.webp")).toBe(false);
    e3(midSrcSet(MEDIA + "/finds/a-0.webp")).toBe(`${MEDIA}/t/m/finds/a-0.webp 800w, ${MEDIA}/finds/a-0.webp 1600w`);
    e3(cardSrcSet("/finds/a-0.webp")).toBe(`${MEDIA}/t/finds/a-0.webp 480w, ${MEDIA}/t/m/finds/a-0.webp 800w`);
    e3(cardSrcSet("/finds/b-0.webp")).toBeUndefined();
  });
  i3("learns from the row embedded in a home page", () => {
    learnThumbs(null, [{ image_urls: ["/finds/c-0.webp"], th: 0, tm: 1 }]);
    e3(thumb3("/finds/c-0.webp")).toBe("/finds/c-0.webp");
    e3(hasMid("/finds/c-0.webp")).toBe(true);
  });
  i3("the home page shell offers the copy it knows and the next photo when the main one fails", () => {
    learnThumbs({ thumbs: 1, rows });
    const photos = rows[0].image_urls.map((u) => MEDIA + u);
    const html = dealShell({ row: { ...rows[0], title: "House", price_eur: 1 }, photos, crumbs: [] });
    e3(html).toContain(`srcset="${MEDIA}/t/m/finds/a-0.webp 800w`);
    e3(html).toContain(`data-next="${MEDIA}/finds/a-1.webp"`);
    const b = dealShell({ row: { ...rows[1], title: "House", price_eur: 1 }, photos: [MEDIA + "/finds/b-0.webp"], crumbs: [] });
    e3(b).not.toContain("srcset");
    e3(b).not.toContain("onerror");
  });
});

import { learnThumbs as learn4, resetThumbs as reset4, thumb as thumb4, hasMid as hasMid4, cardSrcSet as cardSrcSet4 } from "@/lib/thumbs";
import { afterEach as after4, describe as d4, expect as e4, it as i4 } from "vitest";
d4("a home with only its first photo copied (t1, 18 Dec 2026: realhunt-img is full)", () => {
  after4(() => reset4());
  const rows = [
    { slug: "whole", image_urls: ["/finds/w-0.webp", "/finds/w-1.webp"], th: 1, tm: 1, t1: 1 },
    { slug: "first", image_urls: ["/finds/f-0.webp", "/finds/f-1.webp", "/finds/f-2.webp"], th: 0, tm: 1, t1: 1 },
    { slug: "none", image_urls: ["/finds/n-0.webp", "/finds/n-1.webp"], th: 0, tm: 0, t1: 0 },
  ];
  i4("asks for the copy of the first photo and for the original of the others", () => {
    learn4({ thumbs: 1, rows });
    e4(thumb4("/finds/f-0.webp")).toBe(`${MEDIA}/t/finds/f-0.webp`);
    e4(thumb4("/finds/f-1.webp")).toBe("/finds/f-1.webp");
    e4(thumb4("/finds/f-2.webp")).toBe("/finds/f-2.webp");
    e4(hasMid4("/finds/f-0.webp")).toBe(true);
    e4(cardSrcSet4("/finds/f-0.webp")).toBe(`${MEDIA}/t/finds/f-0.webp 480w, ${MEDIA}/t/m/finds/f-0.webp 800w`);
  });
  i4("changes nothing for a home with the whole set or with none", () => {
    learn4({ thumbs: 1, rows });
    e4(thumb4("/finds/w-1.webp")).toBe(`${MEDIA}/t/finds/w-1.webp`);
    e4(thumb4("/finds/n-0.webp")).toBe("/finds/n-0.webp");
    e4(cardSrcSet4("/finds/n-0.webp")).toBeUndefined();
  });
  i4("old snapshots without t1 behave as before", () => {
    learn4({ thumbs: 1, rows: rows.map(({ t1, ...r }) => r) });
    e4(thumb4("/finds/f-0.webp")).toBe("/finds/f-0.webp");
    e4(thumb4("/finds/w-0.webp")).toBe(`${MEDIA}/t/finds/w-0.webp`);
  });
});

describe("photos of the phone carousel of a home", () => {
  const A = SB.replace("-0.webp", "-1.jpg"), B = SB.replace("-0.webp", "-2.jpg");
  it("shows the small copy of a photo that has not been reached yet, and the full photo once it has", () => {
    resetThumbs();
    expect(slidePhoto(A, 1, 0)).toBe(`${MEDIA}/t/sb/us-hollywood-140-501-290k-1.webp`);
    expect(slidePhoto(B, 2, 0)).toBe(`${MEDIA}/t/sb/us-hollywood-140-501-290k-2.webp`);
    expect(slidePhoto(A, 1, 1)).toBe(A);
    expect(slidePhoto(B, 2, 1)).toBe(`${MEDIA}/t/sb/us-hollywood-140-501-290k-2.webp`);
    expect(slidePhoto(B, 2, 3)).toBe(B);
  });
  it("always shows the first photo full size and never asks for a copy that does not exist", () => {
    resetThumbs();
    expect(slidePhoto(SB, 0, 0)).toBe(SB);
    expect(slidePhoto("https://cdn.thinkwebcontent.com/property/1/x.jpg", 3, 0)).toBe("https://cdn.thinkwebcontent.com/property/1/x.jpg");
    // a home whose copies are not all there (no th): its other photos stay as they are
    learnThumbs({ thumbs: 1 }, [{ image_urls: [SB, A, B], th: 0, t1: 1 }]);
    expect(slidePhoto(A, 1, 0)).toBe(A);
    learnThumbs({ thumbs: 1 }, [{ image_urls: [SB, A, B], th: 1 }]);
    expect(slidePhoto(A, 1, 0)).toBe(`${MEDIA}/t/sb/us-hollywood-140-501-290k-1.webp`);
    resetThumbs();
  });
});

describe("photos a home page fetches ahead", () => {
  const P = [0, 1, 2].map((n) => SB.replace("-0.webp", `-${n}.jpg`));
  it("on a phone: the small copy of the next photo until the first swipe, then the next full photo", () => {
    resetThumbs();
    expect(photosAhead(P, 0, true)).toEqual([`${MEDIA}/t/sb/us-hollywood-140-501-290k-1.webp`]);
    expect(photosAhead(P, 1, true)).toEqual([P[2]]);
    expect(photosAhead(P, 2, true)).toEqual([]);
  });
  it("on a large screen: the next full photo, as before; and nothing for a home with one photo", () => {
    resetThumbs();
    expect(photosAhead(P, 0, false)).toEqual([P[1]]);
    expect(photosAhead(P, 1, false)).toEqual([P[2]]);
    expect(photosAhead(P.slice(0, 1), 0, true)).toEqual([]);
    expect(photosAhead([], 0, false)).toEqual([]);
  });
});
