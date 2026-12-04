// 4-dic-2026 (Carlos, ideas 11-15 and 18: "la nota, más visual"). Pure helpers over the public snapshot, so the
// detail page can draw the score as a star, explain it in plain words, simulate a price change, hand out medals and
// let a buyer weigh the parts. They follow the server's grading (realhunt.community_scores):
//   grade = 70 + 28 * (average of the parts - lowest average) / (highest average - lowest average)
// price and price per m² are percentiles inside the country when it has 10 homes or more, otherwise across the site.
// Every number here is computed from homes that are published; nothing is invented.

export type Row = { id?: string; slug?: string; country?: string; price_eur?: number | null; sqm?: number | null; nota?: number | null; dims?: Record<string, number | null> | null; location_name?: string | null };

/** The parts drawn on the star: the ones a buyer cares about (not listing detail or buyer interest). */
export const STAR = ["price", "value", "space", "condition", "extras", "water", "weather", "access", "costs"] as const;

const avg = (d: Record<string, number | null> | null | undefined): number | null => {
  if (!d) return null;
  const v = Object.values(d).filter((x): x is number => typeof x === "number" && Number.isFinite(x));
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
};

export type Scale = { lo: number; hi: number };
/** Lowest and highest average part over the published homes (the server's min/max). */
export function scaleOf(rows: Row[]): Scale | null {
  let lo = Infinity, hi = -Infinity;
  for (const r of rows) { const a = avg(r.dims); if (a == null) continue; if (a < lo) lo = a; if (a > hi) hi = a; }
  return Number.isFinite(lo) && hi > lo ? { lo, hi } : null;
}
export const gradeOf = (a: number, s: Scale) => Math.max(70, Math.min(98, Math.round(70 + (28 * (a - s.lo)) / (s.hi - s.lo))));

/** Share (0-100) of the values strictly above v: cheap is good, so a lower price beats more homes. */
const pctAbove = (arr: number[], v: number) => (arr.length ? Math.round((100 * arr.filter((x) => x > v).length) / arr.length) : 0);
const pctBelow = (arr: number[], v: number) => (arr.length ? Math.round((100 * arr.filter((x) => x < v).length) / arr.length) : 0);

function peers(rows: Row[], country?: string) {
  const inC = rows.filter((r) => r.country === country);
  return inC.length >= 10 ? inC : rows;
}

/** The grade this home would get if its price changed by `change` (-0.3 = 30% cheaper). The difference between the
 * server's grade and this model at the current price is kept, so the simulator never jumps at 0%. */
export function simulate(rows: Row[], home: Row, change: number): { grade: number; price: number; dims: Record<string, number> } | null {
  const s = scaleOf(rows); const d = home.dims; const p = Number(home.price_eur);
  if (!s || !d || !(p > 0)) return null;
  const pool = peers(rows, home.country).filter((r) => r.slug !== home.slug);
  const prices = pool.map((r) => Number(r.price_eur)).filter((x) => x > 0);
  const ppm = pool.filter((r) => Number(r.price_eur) > 0 && Number(r.sqm) > 0).map((r) => Number(r.price_eur) / Number(r.sqm));
  const np = Math.round(p * (1 + change));
  const nd: Record<string, number> = {};
  for (const [k, v] of Object.entries(d)) if (typeof v === "number") nd[k] = v;
  if (nd.price != null) nd.price = pctAbove(prices, np);
  if (nd.value != null && Number(home.sqm) > 0) nd.value = pctAbove(ppm, np / Number(home.sqm));
  const base = avg(d)!; const now = avg(nd)!;
  const offset = home.nota != null ? Number(home.nota) - (70 + (28 * (base - s.lo)) / (s.hi - s.lo)) : 0;
  const g = Math.max(70, Math.min(98, Math.round(70 + (28 * (now - s.lo)) / (s.hi - s.lo) + offset)));
  return { grade: g, price: np, dims: nd };
}

/** Grade with the buyer's own weights (0 = ignore, 1 = normal, 2 = important, 3 = essential). */
export function personal(rows: Row[], home: Row, w: Record<string, number>): number | null {
  const s = scaleOf(rows); const d = home.dims;
  if (!s || !d) return null;
  let sum = 0, tot = 0;
  for (const [k, v] of Object.entries(d)) {
    if (typeof v !== "number") continue;
    const wk = w[k] ?? 1; if (wk <= 0) continue;
    sum += v * wk; tot += wk;
  }
  return tot ? gradeOf(sum / tot, s) : null;
}

export type Medal = { k: string; en: string; es: string };
/** Medals that this home really holds among the published homes. */
export function medals(rows: Row[], home: Row): Medal[] {
  const out: Medal[] = [];
  const c = home.country || "";
  // 4-dic-2026 (idea 41): the deal detector. A grade of 95 or more and a price part of 75 or more (cheaper than about
  // three in four comparable homes): both come from the same published score, nothing is guessed.
  if (Number(home.nota) >= 95 && Number((home.dims as any)?.price) >= 75) out.push({ k: "deal", en: "RealHunt deal: 95+ and a low price", es: "Chollo RealHunt: 95+ y precio bajo" });
  const inC = rows.filter((r) => r.country === c);
  const ppm = (r: Row) => (Number(r.price_eur) > 0 && Number(r.sqm) > 0 ? Number(r.price_eur) / Number(r.sqm) : null);
  const mine = ppm(home);
  if (inC.length >= 3) {
    const best = [...inC].sort((a, b) => Number(b.nota || 0) - Number(a.nota || 0))[0];
    if (best?.slug === home.slug) out.push({ k: "best-country", en: `Best score in ${c}`, es: `Mejor nota de ${c}` });
    const vals = inC.map(ppm).filter((x): x is number => x != null);
    if (mine != null && vals.length >= 3 && mine <= Math.min(...vals)) out.push({ k: "value-country", en: `Best value in ${c}`, es: `Mejor valor de ${c}` });
    const cheapest = Math.min(...inC.map((r) => Number(r.price_eur)).filter((x) => x > 0));
    if (Number(home.price_eur) > 0 && Number(home.price_eur) <= cheapest) out.push({ k: "cheapest-country", en: `Cheapest in ${c}`, es: `La más barata de ${c}` });
  }
  const sizes = rows.map((r) => Number(r.sqm)).filter((x) => x > 0);
  if (Number(home.sqm) > 0 && sizes.length >= 100) {
    const top = 100 - pctBelow(sizes, Number(home.sqm));
    if (top <= 1) out.push({ k: "space-1", en: "Top 1% in space", es: "Top 1 % en espacio" });
    else if (top <= 5) out.push({ k: "space-5", en: "Top 5% in space", es: "Top 5 % en espacio" });
  }
  const notas = rows.map((r) => Number(r.nota)).filter((x) => x > 0);
  if (Number(home.nota) > 0 && notas.length >= 100) {
    const top = Math.max(1, Math.ceil((100 * notas.filter((x) => x > Number(home.nota)).length) / notas.length));
    if (top <= 1) out.push({ k: "grade-1", en: "Top 1% score on RealHunt", es: "Top 1 % de nota en RealHunt" });
    else if (top <= 5) out.push({ k: "grade-5", en: "Top 5% score on RealHunt", es: "Top 5 % de nota en RealHunt" });
  }
  return out;
}

/** True when the home's price per m² is among the lowest 5% of every published home in the world. */
export function nearlyFree(rows: Row[], home: Row): boolean {
  const vals = rows.filter((r) => Number(r.price_eur) > 0 && Number(r.sqm) > 0).map((r) => Number(r.price_eur) / Number(r.sqm)).sort((a, b) => a - b);
  if (vals.length < 100 || !(Number(home.price_eur) > 0 && Number(home.sqm) > 0)) return false;
  const cut = vals[Math.floor(vals.length * 0.05)];
  return Number(home.price_eur) / Number(home.sqm) <= cut;
}

const NAME: Record<string, [string, string]> = {
  price: ["its low price", "su precio bajo"], value: ["the price per m²", "el precio por m²"], space: ["its size", "su tamaño"],
  condition: ["being ready to move into", "estar lista para entrar a vivir"], extras: ["its extras (garden, terrace, views…)", "sus extras (jardín, terraza, vistas…)"],
  water: ["being near the sea or a lake", "estar cerca del mar o de un lago"], weather: ["the good weather", "el buen tiempo"],
  access: ["being close to an airport", "estar cerca de un aeropuerto"], costs: ["low buying costs", "los pocos gastos de compra"],
};
/** "Why it gets 94" in three plain sentences. */
export function why(home: Row, rankPct: number | null, es: boolean): string[] {
  const d = home.dims || {}; const n = Number(home.nota);
  const parts = STAR.filter((k) => typeof d[k] === "number").map((k) => [k, Number(d[k])] as const).sort((a, b) => b[1] - a[1]);
  if (!parts.length || !n) return [];
  const nm = (k: string) => NAME[k]?.[es ? 1 : 0] || k;
  const best = parts.slice(0, 2).map(([k]) => nm(k));
  const weak = parts[parts.length - 1];
  const s1 = es ? `Tiene un ${n} sobre todo por ${best.join(" y ")}.` : `It scores ${n} mainly for ${best.join(" and ")}.`;
  const s2 = weak[1] < 60
    ? (es ? `Lo que más le resta es ${nm(weak[0])}: ahí saca ${weak[1]} de 100.` : `What holds it back most is ${nm(weak[0])}: ${weak[1]} out of 100 there.`)
    : (es ? `No tiene ningún punto flojo: lo peor que saca es ${weak[1]} de 100, en ${nm(weak[0])}.` : `It has no weak spot: its lowest part is ${weak[1]} out of 100, for ${nm(weak[0])}.`);
  const s3 = rankPct != null
    ? (es ? `Con esto supera al ${rankPct} % de las casas de RealHunt.` : `That puts it above ${rankPct}% of the homes on RealHunt.`)
    : (es ? "La nota compara esta casa con todas las demás de RealHunt." : "The score compares this home with every other home on RealHunt.");
  return [s1, s2, s3];
}

// ------------------------------------------------------------------ 4-dic-2026 (ideas 16, 17): score over time
export type Hist = { days: string[]; h: Record<string, [number, number, number | null][]> };
export type Pt = { day: string; nota: number; price: number | null };
/** The points of one home, oldest first, with their dates. */
export function historyOf(hist: Hist | null | undefined, slug: string): Pt[] {
  const pts = hist?.h?.[slug] || [];
  return pts.map(([i, nota, price]) => ({ day: hist!.days[i], nota, price })).filter((p) => !!p.day);
}
/** Idea 17: the price went down and the grade went up since the first record. */
export function cheaperAndBetter(pts: Pt[]): { from: Pt; to: Pt } | null {
  if (pts.length < 2) return null;
  const from = pts[0], to = pts[pts.length - 1];
  return from.price != null && to.price != null && to.price < from.price && to.nota > from.nota ? { from, to } : null;
}
