// Round 10 (30-nov-2026): the map. The parts that can be checked without a browser.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { factsLine, groupSize, groupSide, trimmedBox, tone, num, mergeBoxes } from "@/community/mapLogic";

const read = (p: string) => fs.readFileSync(p, "utf8");

describe("round 10: what a pin and a card say", () => {
  it("the facts line only says what the listing states", () => {
    expect(factsLine({ slug: "a", bedrooms: 3, sqm: 127, price_eur: 57120 }, false)).toBe("3 beds · 127 m² · €450/m²");
    expect(factsLine({ slug: "a", bedrooms: 1, sqm: 0, price_eur: 57120 }, false)).toBe("1 bed");
    expect(factsLine({ slug: "a", price_eur: 57120 }, false)).toBe("");
  });
  it("the facts line is Spanish on a Spanish page", () => {
    expect(factsLine({ slug: "a", bedrooms: 3 }, true)).toBe("3 dormitorios");
    expect(factsLine({ slug: "a", bedrooms: 1 }, true)).toBe("1 dormitorio");
  });
  it("a tiny room gives no price per square metre", () => {
    expect(factsLine({ slug: "a", sqm: 9, price_eur: 20000 }, false)).toBe("9 m²");
  });
  it("groups grow with the number of homes, and take the room of their size", () => {
    expect(groupSize(3)).toBe(""); expect(groupSize(10)).toBe(" is-m"); expect(groupSize(515)).toBe(" is-l");
    expect(groupSide(3)).toBeLessThan(groupSide(10)); expect(groupSide(10)).toBeLessThan(groupSide(515));
  });
  it("score colours are the ones of the cards", () => {
    expect(tone(96)).toBe("is-top"); expect(tone(85)).toBe("is-great"); expect(tone(70)).toBe("is-good");
  });
  it("counts carry their thousands mark in both languages", () => {
    expect(num(1231, false)).toBe("1,231"); expect(num(1231, true)).toBe("1.231"); expect(num(998, true)).toBe("998"); expect(num(1234567, false)).toBe("1,234,567");
  });
});

describe("round 10: the first view", () => {
  it("a few far homes do not stretch the box", () => {
    const pts = Array.from({ length: 100 }, (_, i) => ({ lat: 40 + i / 100, lng: 0 + i / 100 }));
    pts[0] = { lat: 28, lng: -16 }; // an island far south-west
    const box = trimmedBox(pts)!;
    expect(box[0][0]).toBeGreaterThan(39); expect(box[0][1]).toBeGreaterThan(-1);
    expect(box[1][0]).toBeLessThanOrEqual(41);
  });
  it("a short list keeps every home inside", () => {
    expect(trimmedBox([{ lat: 28, lng: -16 }, { lat: 40, lng: 0 }, { lat: 60, lng: 20 }])).toEqual([[28, -16], [60, 20]]);
  });
  it("no homes, no box", () => { expect(trimmedBox([])).toBeNull(); });
});

describe("round 10: pins that would overlap are merged, fast", () => {
  const measure = (rows: number[]): [number, number, number] => (rows.length === 1 ? [60, 30, -17] : [groupSide(rows.length), groupSide(rows.length), 0]);
  it("two pins on top of each other become one group, a far one stays alone", () => {
    const out = mergeBoxes([{ rows: [1], x: 0, y: 0 }, { rows: [2], x: 10, y: 5 }, { rows: [3], x: 500, y: 500 }], measure);
    expect(out.map((g) => g.rows.length).sort()).toEqual([1, 2]);
    expect(out.reduce((a, g) => a + g.rows.length, 0)).toBe(3);
  });
  it("no two labels overlap when it ends, and no home is lost", () => {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const start = Array.from({ length: 400 }, (_, i) => ({ rows: [i], x: rnd() * 1400, y: rnd() * 900 }));
    const out = mergeBoxes(start, measure);
    expect(out.reduce((a, g) => a + g.rows.length, 0)).toBe(400);
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
      const a = out[i], b = out[j];
      expect(Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 4 && Math.abs(a.y + a.o - (b.y + b.o)) < (a.h + b.h) / 2 + 4).toBe(false);
    }
  });
  // 30-nov-2026: 900 pins at street level froze the page for 10 seconds (the old loop measured every pair again and
  // started again after each merge). This is the same load: it has to end in a small part of a second.
  it("900 pins are merged in well under a second", () => {
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const start = Array.from({ length: 900 }, (_, i) => ({ rows: [i], x: rnd() * 6000, y: rnd() * 4000 }));
    const t0 = performance.now();
    const out = mergeBoxes(start, measure);
    expect(performance.now() - t0).toBeLessThan(500);
    expect(out.reduce((a, g) => a + g.rows.length, 0)).toBe(900);
  });
});

describe("round 10: wiring", () => {
  const map = read("src/community/homesmap.tsx"), page = read("src/community/map.tsx"), css = read("src/community/round10.css");
  it("only the homes near the screen get a pin, and a far move draws again", () => {
    expect(map).toMatch(/const box = m\.getBounds\(\)\.pad\(1\); drawnBox = box;/);
    expect(map).toMatch(/if \(!box\.contains\(\[d\.lat!, d\.lng!\]\)\) continue;/);
    expect(map).toMatch(/drawnBox && !drawnBox\.contains\(m\.getBounds\(\)\)\) draw\(\)/);
  });
  it("tiles are asked for where a flight ends, not at every zoom on the way", () => {
    expect(map.match(/updateWhenZooming: false/g)?.length).toBe(2);
  });
  it("the list, the count and the empty state are on the map page only", () => {
    expect(page).toMatch(/<HomesMap[^>]* list /);
    expect(map).toMatch(/withList && data !== null && nb > 0 && <MapList/);
    expect(map).toMatch(/nb === 0 && !focus && <MapEmpty/);
  });
  it("the map still loads on demand and its styles travel with it", () => {
    expect(page).toMatch(/lazy\(\(\) => import\("\.\/homesmap"\)\)/);
    expect(map).toContain('import "./round10.css"');
    expect(read("src/community/Community.tsx")).not.toContain("round10");
  });
  it("a list row opens the home and never moves the map", () => {
    const list = read("src/community/round10.tsx");
    expect(list).toMatch(/<Link to=\{`\/deal\/\$\{encodeURIComponent\(d\.slug\)\}`\} className="r10-item-main"/);
    expect(list).not.toMatch(/flyTo|setView\(/);
  });
  it("the filters are written to the address", () => { expect(page).toMatch(/put\("country", f\.country\)/); });
  it("icon-only buttons keep their name for screen readers", () => {
    expect(css).toMatch(/r10-tools button:not\(:first-child\) span \{[^}]*clip-path/);
    expect(css).not.toMatch(/r10-tools button[^{]*span \{[^}]*display: none/);
  });
  it("no :has() on the markers (hundreds of pins on the page)", () => { expect(css).not.toMatch(/:has\(/); });
  it("no phone number, no em dash in the new texts", () => {
    for (const f of ["src/community/round10.tsx", "src/community/round10.css", "src/community/mapLogic.ts", "src/community/map.tsx"]) expect(read(f)).not.toMatch(/—|\+\d{2}[ \d]{8,}/);
  });
});
