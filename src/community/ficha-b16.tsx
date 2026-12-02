// 2-dec-2026 (block 16, home pages second round): how a home's score sits against the other homes of its own
// country (rank, share of homes it beats, the country median of every part of the score), and a small share
// button for the score. Data: the public snapshot (/data/rh-static.json), the same rows the feed and the similar
// homes use, so nothing new is downloaded. Kept free of local imports (scores.tsx imports it; extras imports scores).
import { useEffect, useState } from "react";
import { Share2, Check } from "lucide-react";
import { snapshotRaw } from "@/lib/snapshotRaw";
import { isEs } from "@/lib/lang";

type SnapRow = { slug: string; country?: string | null; nota?: number | string | null; dims?: Record<string, number> | null };
let rowsP: Promise<SnapRow[]> | null = null;
const snapRows = () => (rowsP ||= snapshotRaw().then((s: any) => (s?.rows || []) as SnapRow[]).catch(() => { rowsP = null; return []; }));
const num = (v: unknown) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
const median = (l: number[]) => { if (!l.length) return null; const s = l.slice().sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };

export type CountryStats = {
  country: string;
  count: number; // homes of the country with a score
  rank: number; // 1 = best score of the country (ties share the place)
  pct: number | null; // share of the country's homes with a lower score, null when it says nothing (few homes, 0-4 % or 100 %)
  median: Record<string, number>; // median of each part of the score in the country (parts with at least 5 values)
  partPct: Record<string, number>; // share of the country's homes this one beats on each part
};

export function countryStats(rows: SnapRow[], country: string, slug: string, nota: number, dims: Record<string, number> = {}): CountryStats | null {
  const pool = rows.filter((r) => r.country === country && num(r.nota) != null);
  if (pool.length < 5) return null;
  const notes = pool.map((r) => num(r.nota)!);
  const lower = notes.filter((x) => x < nota).length;
  const pct = Math.round((lower / pool.length) * 100);
  const med: Record<string, number> = {}, part: Record<string, number> = {};
  const keys = new Set<string>(); pool.forEach((r) => Object.keys(r.dims || {}).forEach((k) => keys.add(k)));
  keys.forEach((k) => {
    const vals = pool.filter((r) => r.slug !== slug).map((r) => num(r.dims?.[k])).filter((x): x is number => x != null);
    if (vals.length < 5) return;
    med[k] = median(vals)!;
    const mine = num(dims[k]);
    if (mine != null) part[k] = Math.round((vals.filter((x) => x < mine).length / vals.length) * 100);
  });
  return { country, count: pool.length, rank: 1 + notes.filter((x) => x > nota).length, pct: pool.length >= 8 && pct >= 5 && pct <= 99 ? pct : null, median: med, partPct: part };
}

export function useCountryStats(deal: { slug?: string; country?: string | null } | null | undefined, nota: number | undefined, dims?: Record<string, number>): CountryStats | null {
  const [st, setSt] = useState<CountryStats | null>(null);
  useEffect(() => {
    setSt(null);
    if (!deal?.slug || !deal.country || nota == null) return;
    let on = true;
    snapRows().then((rows) => { if (on) setSt(countryStats(rows, String(deal.country), String(deal.slug), nota, dims || {})); });
    return () => { on = false; };
  }, [deal?.slug, deal?.country, nota]);
  return st;
}

// The score in one message: "<home>: 91/100 on RealHunt", with the link marked as a share (utm), native share sheet
// on phones, copy elsewhere.
export function ShareScore({ title, slug, n }: { title: string; slug: string; n: number }) {
  const [done, setDone] = useState(false);
  const es = isEs();
  const go = async () => {
    const base = `https://realhunt.co${es ? "/es" : ""}/deal/${encodeURIComponent(slug)}`;
    const link = (m: string) => `${base}?utm_source=share&utm_medium=${m}&utm_campaign=score`;
    const text = es ? `${title}: ${n}/100 en la nota de RealHunt` : `${title}: ${n}/100 on the RealHunt score`;
    try { (window as any).gtag?.("event", "share", { method: "score", content_type: "home", item_id: slug }); } catch { /* analytics off */ }
    try {
      if ((navigator as any).share) { await (navigator as any).share({ title, text, url: link("native") }); return; }
      const full = `${text} ${link("copy")}`;
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(full);
      else { const ta = document.createElement("textarea"); ta.value = full; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
      setDone(true); window.setTimeout(() => setDone(false), 2500);
    } catch { /* closed the share sheet */ }
  };
  return <button type="button" className="hunt-link b16-share-score" onClick={go}>{done ? <Check size={13} aria-hidden="true" /> : <Share2 size={13} aria-hidden="true" />} <span aria-live="polite">{done ? (es ? "Enlace copiado" : "Link copied") : (es ? "Compartir la nota" : "Share the score")}</span></button>;
}

// From a weak part of the score to the similar homes that fix it: the similar homes section listens for this event
// and switches to that list (cheaper, bigger, nearer the sea) when it has homes.
export const SIM_EVENT = "rh-sim-mode";
export const WEAK_TO_MODE: Record<string, string> = { price: "cheaper", value: "cheaper", space: "bigger", water: "sea" };
export function askSimilar(mode: string) {
  window.dispatchEvent(new CustomEvent(SIM_EVENT, { detail: mode }));
  let calm = false;
  try { calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { /* ignore */ }
  window.setTimeout(() => document.getElementById("similar")?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }), 30);
}
