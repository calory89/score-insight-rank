// 4-dic-2026 (Carlos, ideas 26, 27, 28, 31): pure helpers for the "the place" block. Every number comes from a public
// source named on the page: Open-Meteo (weather now and last year's daily records), OpenStreetMap through Overpass
// (hospitals and beaches) and Wikimedia Commons (photos taken near the town, with their author and licence).

export type Month = { m: number; hi: number; lo: number; rain: number };

/** Monthly averages of daily highs and lows and the month's total rain, from Open-Meteo's archive "daily" block. */
export function monthly(daily: { time?: string[]; temperature_2m_max?: (number | null)[]; temperature_2m_min?: (number | null)[]; precipitation_sum?: (number | null)[] } | null | undefined): Month[] {
  const t = daily?.time || [];
  const acc = Array.from({ length: 12 }, () => ({ hi: 0, lo: 0, n: 0, rain: 0 }));
  t.forEach((day, i) => {
    const m = Number(day.slice(5, 7)) - 1;
    if (!(m >= 0 && m < 12)) return;
    const hi = daily?.temperature_2m_max?.[i], lo = daily?.temperature_2m_min?.[i], r = daily?.precipitation_sum?.[i];
    if (typeof hi === "number" && typeof lo === "number") { acc[m].hi += hi; acc[m].lo += lo; acc[m].n++; }
    if (typeof r === "number") acc[m].rain += r;
  });
  if (acc.some((a) => a.n < 20)) return [];
  return acc.map((a, m) => ({ m, hi: Math.round(a.hi / a.n), lo: Math.round(a.lo / a.n), rain: Math.round(a.rain) }));
}

/** The year before the current one, whole: Open-Meteo's archive has it complete. */
export function lastYear(now = new Date()): { start: string; end: string; year: number } {
  const y = now.getUTCFullYear() - 1;
  return { start: `${y}-01-01`, end: `${y}-12-31`, year: y };
}

/** WMO weather codes as Open-Meteo documents them, in a few plain words. */
export function sky(code: number, es: boolean): string {
  const W: [number[], string, string][] = [
    [[0], "Clear sky", "Despejado"], [[1, 2], "Partly cloudy", "Algo nublado"], [[3], "Cloudy", "Nublado"], [[45, 48], "Fog", "Niebla"],
    [[51, 53, 55, 56, 57], "Drizzle", "Llovizna"], [[61, 63, 65, 66, 67, 80, 81, 82], "Rain", "Lluvia"], [[71, 73, 75, 77, 85, 86], "Snow", "Nieve"], [[95, 96, 99], "Thunderstorm", "Tormenta"],
  ];
  const hit = W.find(([c]) => c.includes(code));
  return hit ? (es ? hit[2] : hit[1]) : "";
}

const rad = (x: number) => (x * Math.PI) / 180;
export function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** The nearest element of each kind in an Overpass answer ("out center"), with its name when it has one. */
export function nearest(at: { lat: number; lng: number }, elements: any[], kind: (e: any) => string | null): Record<string, { km: number; name: string }> {
  const out: Record<string, { km: number; name: string }> = {};
  for (const e of elements || []) {
    const k = kind(e); if (!k) continue;
    const lat = e.lat ?? e.center?.lat, lng = e.lon ?? e.center?.lon;
    if (typeof lat !== "number" || typeof lng !== "number") continue;
    const d = km(at, { lat, lng });
    if (!out[k] || d < out[k].km) out[k] = { km: d, name: String(e.tags?.name || "") };
  }
  return out;
}

export type Photo = { thumb: string; page: string; title: string; author: string; licence: string };
const strip = (s: unknown) => String(s || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
/** Commons geosearch answer to photos: only bitmaps (no maps, plans or logos), with author and licence. */
export function photos(pages: Record<string, any> | undefined, max = 6): Photo[] {
  const out: Photo[] = [];
  for (const p of Object.values(pages || {})) {
    const ii = p?.imageinfo?.[0]; if (!ii?.thumburl) continue;
    if (!/^image\/(jpeg|webp)$/.test(String(ii.mime || ""))) continue;
    const title = String(p.title || "").replace(/^File:/, "").replace(/\.[a-z0-9]+$/i, "");
    if (/\b(map|karte|mapa|plan|logo|coat of arms|escudo|flag|bandera|diagram|locator)\b/i.test(title)) continue;
    const md = ii.extmetadata || {};
    const licence = strip(md.LicenseShortName?.value);
    if (!licence) continue;
    out.push({ thumb: ii.thumburl, page: ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`, title, author: strip(md.Artist?.value).slice(0, 60) || "Wikimedia Commons", licence });
    if (out.length >= max) break;
  }
  return out;
}

/** Google Earth's documented web link to a point seen from above at an angle (3D where Google has it). */
export function earthHref(lat: number, lng: number): string {
  return `https://earth.google.com/web/@${lat.toFixed(5)},${lng.toFixed(5)},200a,2500d,35y,0h,60t,0r`;
}
