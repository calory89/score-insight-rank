// The row of key facts under the price on a home page (21-nov-2026, list 2 idea 11). Pure, tested in
// src/test/keyfacts.test.ts. Only numbers the listing gives: a tile is left out when its number is missing.
// 21-nov-2026 (list 2 ideas 74 and 85): €/m² only for a living area (./sqmLogic), bathrooms only when the advert gives them.
import { perSqm } from "./sqmLogic";
export type KeyFact = { k: "sqm" | "per" | "beds" | "baths" | "score" | "plot"; label: string; value: string; /** the size in square feet, for US and UK homes (idea 45) */ sqft?: number; /** plot size in football pitches (105 x 68 m), for big plots */ pitches?: number };
/** Countries where buyers read sizes in square feet: the size tile adds them (26-nov-2026, list of 1,000 idea 45). */
export const SQFT_COUNTRIES = new Set(["United States", "United Kingdom"]);
export const SQFT_PER_M2 = 10.7639;

const eur = (n: number) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);

/** 7-dic-2026 (list of 1,000, items 187 and 151): the plot the listing text gives ("on a 1,520 m² plot", "a plot of
 * 9,200 m²", "5.7 hectares"), or null. Only from the text: nothing is estimated. */
export function plotSqm(text: string): number | null {
  const t = String(text || "");
  const num = (s: string) => Number(s.replace(/[,.](?=\d{3}\b)/g, "").replace(",", "."));
  let m = /(\d{1,3}(?:[.,]\d{3})+|\d{3,6})\s*m²\s*(?:plot|lot|of land|garden plot|site|fenced yard|yard)\b/i.exec(t)
    || /\b(?:plot|lot|land|site|yard)\s+of\s+(?:about\s+|around\s+)?(\d{1,3}(?:[.,]\d{3})+|\d{3,6})\s*m²/i.exec(t);
  if (m) { const v = num(m[1]); return v >= 100 && v < 5_000_000 ? Math.round(v) : null; }
  m = /(\d+(?:[.,]\d+)?)\s*(?:hectares?|ha)\b(?![a-z])/i.exec(t);
  if (m) { const v = Number(m[1].replace(",", ".")) * 10000; return v >= 1000 && v < 5_000_000 ? Math.round(v) : null; }
  return null;
}
const PITCH_M2 = 105 * 68;
/** The words under the plot size: "Plot", and for a big one how many football pitches (105 x 68 m) it is. */
export function plotLabel(pitches: number | undefined, es: boolean): string {
  if (!pitches) return es ? "Parcela" : "Plot";
  const n = es ? String(pitches).replace(".", ",") : String(pitches);
  if (es) return pitches === 1 ? "Parcela, como un campo de fútbol" : `Parcela, unos ${n} campos de fútbol`;
  return pitches === 1 ? "Plot, about one football pitch" : pitches < 1 ? `Plot, about ${n} of a football pitch` : `Plot, about ${n} football pitches`;
}
/** "1 Bedroom", "1 Bathroom": the label of a tile whose number is one. */
export const oneRoom = (k: "beds" | "baths", es: boolean): string => (k === "beds" ? (es ? "Dormitorio" : "Bedroom") : es ? "Baño" : "Bathroom");

export function keyFacts(d: { price_eur?: number | null; sqm?: number | null; bedrooms?: number | null; bathrooms?: number | null; title?: string | null; why_great?: string | null; why_cheap?: string | null; country?: string | null }, score?: number | null): KeyFact[] {
  const out: KeyFact[] = [];
  const sqm = d.sqm != null && d.sqm > 0 ? Math.round(d.sqm) : null;
  if (sqm) out.push({ k: "sqm", label: "Size", value: `${sqm} m²`, ...(SQFT_COUNTRIES.has(String(d.country || "")) ? { sqft: Math.round(sqm * SQFT_PER_M2) } : {}) });
  const per = perSqm(d);
  if (per > 0) out.push({ k: "per", label: "Price per m²", value: eur(Math.round(per)) });
  if (d.bedrooms != null && d.bedrooms >= 0) out.push({ k: "beds", label: "Bedrooms", value: String(d.bedrooms) });
  const baths = Number(d.bathrooms);
  if (d.bathrooms != null && Number.isInteger(baths) && baths > 0) out.push({ k: "baths", label: "Bathrooms", value: String(baths) });
  const plot = plotSqm(`${d.title || ""}. ${d.why_great || ""}`);
  if (plot && plot !== sqm && (!sqm || plot > sqm * 1.5)) out.push({ k: "plot", label: "Plot", value: `${plot.toLocaleString("en")} m²`, ...(plot >= PITCH_M2 * 0.8 ? { pitches: Math.round((plot / PITCH_M2) * 10) / 10 } : {}) });
  if (score != null && score > 0) out.push({ k: "score", label: "Score", value: String(Math.round(score)) });
  return out;
}

/** Town and country for the action bar ("Balatonlelle, Hungary"): short enough to read whole, never "Balatonlelle, S...". */
export function barPlace(d: { location_name?: string | null; country?: string | null }): string {
  const town = (d.location_name || "").split(",")[0].replace(/\s*\(.*?\)\s*/g, " ").trim();
  const country = (d.country || "").trim();
  if (!town) return country;
  if (!country || town.toLowerCase() === country.toLowerCase()) return town;
  return `${town}, ${country}`;
}
