// Round 10 (30-nov-2026): the parts of the map that need no browser and no React, so they can be tested and timed.
import { isEs } from "@/lib/lang";
import { money } from "./api";

export type MapHome = { slug: string; title?: string | null; price_eur?: number | null; sqm?: number | null; bedrooms?: number | null; nota?: number | null; location_name?: string | null; image_urls?: string[] | null; price_drop?: number | null; lat?: number | null; lng?: number | null };

/** 1231 -> "1,231" (English) or "1.231" (Spanish, where four figures also take the point here). */
export const num = (n: number, es = isEs()) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, es ? "." : ",");
export const tone = (n: number) => (n >= 90 ? "is-top" : n >= 80 ? "is-great" : "is-good");

/** "3 beds · 198 m² · €402/m²": only what the listing states. */
export function factsLine(d: MapHome, es = isEs()): string {
  const out: string[] = [];
  const beds = Number(d.bedrooms) || 0, sqm = Number(d.sqm) || 0, price = Number(d.price_eur) || 0;
  if (beds > 0) out.push(es ? `${beds} ${beds === 1 ? "dormitorio" : "dormitorios"}` : `${beds} ${beds === 1 ? "bed" : "beds"}`);
  if (sqm > 0) out.push(`${sqm} m²`);
  if (price > 0 && sqm >= 15) out.push(`${money(Math.round(price / sqm))}/m²`);
  return out.join(" · ");
}

/** Homes the visitor already opened (the same record the cards use for "Seen"). */
/** 7-dic-2026 (list of 1,000, item 733): homes saved in this browser (rh_guest_saves, src/community/guestSaves.ts),
 * read here without importing that module so the map's script does not grow. */
export function savedSlugs(raw?: string | null): Set<string> {
  const s = new Set<string>();
  try { const v = JSON.parse(raw !== undefined ? raw || "[]" : localStorage.getItem("rh_guest_saves") || "[]"); if (Array.isArray(v)) for (const x of v) if (x && typeof x.slug === "string") s.add(x.slug); } catch { /* storage blocked */ }
  return s;
}
export function seenSlugs(): Set<string> {
  const s = new Set<string>();
  try { for (const x of JSON.parse(localStorage.getItem("rh_seen_cards") || "[]")) if (typeof x === "string") s.add(x); } catch { /* storage blocked */ }
  return s;
}

/** Size of a group bubble: 3 homes and 500 homes no longer look the same. */
export const groupSize = (n: number) => (n >= 100 ? " is-l" : n >= 10 ? " is-m" : "");
/** Side of that bubble on screen, border included (must follow round10.css). */
export const groupSide = (n: number) => (n >= 100 ? 72 : n >= 10 ? 60 : 52);

/** The box that holds the middle 96% of the homes: three homes on an island no longer push the first view out to sea. */
export function trimmedBox(pts: { lat: number; lng: number }[]): [[number, number], [number, number]] | null {
  if (!pts.length) return null;
  const la = pts.map((p) => p.lat).sort((a, b) => a - b), lo = pts.map((p) => p.lng).sort((a, b) => a - b);
  const cut = pts.length >= 40 ? 0.02 : 0;
  const q = (a: number[], p: number) => a[Math.min(a.length - 1, Math.max(0, Math.round(p * (a.length - 1))))];
  return [[q(la, cut), q(lo, cut)], [q(la, 1 - cut), q(lo, 1 - cut)]];
}

/** A pin or a group on screen: its homes, its point, and the box its label takes (width, height, vertical offset). */
export type Box<T> = { rows: T[]; x: number; y: number; w: number; h: number; o: number };

/**
 * Pins and groups whose labels would overlap on screen are merged until none do.
 * Before round 10 this measured both labels again for every pair and started the whole scan again after each merge:
 * with the 900 pins of street level that froze the page for 10 seconds. Now a label is measured once (and once more
 * when its group grows), and after a merge only the grown group is compared again.
 */
export function mergeBoxes<T>(start: { rows: T[]; x: number; y: number }[], measure: (rows: T[]) => [number, number, number]): Box<T>[] {
  const groups: Box<T>[] = start.map((g) => { const [w, h, o] = measure(g.rows); return { rows: g.rows, x: g.x, y: g.y, w, h, o }; });
  for (let again = true, pass = 0; again && pass < 40; pass++) {
    again = false;
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        const a = groups[i], b = groups[j];
        if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 4 && Math.abs(a.y + a.o - (b.y + b.o)) < (a.h + b.h) / 2 + 4) {
          const na = a.rows.length, nb = b.rows.length, n = na + nb, rows = a.rows.concat(b.rows);
          const [w, h, o] = measure(rows);
          groups[i] = { rows, x: (a.x * na + b.x * nb) / n, y: (a.y * na + b.y * nb) / n, w, h, o };
          groups.splice(j, 1); again = true; j = i; // compare the grown group with the rest again
        }
      }
    }
  }
  return groups;
}
