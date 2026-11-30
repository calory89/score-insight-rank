// Round 7 (29-nov-2026): search and filters. The sort control next to the count, every active filter as a chip on
// laptops, a count that reads as a sentence in English and Spanish, recent searches, and a zero-results panel that
// says which single filter to drop and how many homes come back (real counts from the same feed).
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpDown, X, SearchX, Bell } from "lucide-react";
import { feed, type FeedParams, type Row } from "./extras";
import { activeChips, clearedFilters, type Chip } from "./filterChips";
import { DIMS } from "./dims";
import { money } from "./api";
import { t } from "./i18n";
import { isEs, esPlace } from "@/lib/lang";
import { thumb, onThumbError } from "@/lib/thumbs";

const L = (en: string, es: string) => (isEs() ? es : en);
const nf = (n: number) => n.toLocaleString(isEs() ? "es-ES" : "en-US");

// ---------------------------------------------------------------- sorting
/** [value, button label, what the list is, said after the count]. */
const SORTS: [string, () => string, () => string][] = [
  ["score", () => L("Best score", "Mejor nota"), () => L("best score first", "la mejor nota primero")],
  ["new", () => L("Newest", "Más nuevas"), () => L("newest first", "las más nuevas primero")],
  ["price_asc", () => L("Cheapest", "Más baratas"), () => L("cheapest first", "las más baratas primero")],
  ["ppsqm", () => L("Lowest price per m²", "Menor precio por m²"), () => L("lowest price per m² first", "menor precio por m² primero")],
  ["sqm", () => L("Biggest", "Más grandes"), () => L("biggest first", "las más grandes primero")],
  ["drop", () => L("Biggest price drop", "Mayor bajada de precio"), () => L("biggest price drop first", "mayor bajada de precio primero")],
  ["sea", () => L("Closest to the sea", "Más cerca del mar"), () => L("closest to the sea first", "las más cercanas al mar primero")],
  ["airport", () => L("Nearest airport", "Aeropuerto más cerca"), () => L("nearest airport first", "aeropuerto más cercano primero")],
];
export function sortSaid(sort: string): string {
  const s = SORTS.find(([k]) => k === sort);
  if (s) return s[2]();
  const dim = sort.startsWith("dim:") ? DIMS.find(([k]) => k === sort.slice(4))?.[1] : "";
  return dim ? `${L("best first for", "primero las mejores en")} ${t(dim).toLowerCase()}` : "";
}

/** The sort control, always on screen next to the count. A native select: the phone shows its own wheel. */
export function SortPill({ value, onChange }: { value: string; onChange: (sort: string) => void }) {
  const on = value !== "score";
  return (
    <label className={"r7-sort" + (on ? " is-on" : "")}>
      <ArrowUpDown size={15} aria-hidden="true" />
      <span className="r7-sort-label">{L("Sort", "Ordenar")}</span>
      <select value={value} aria-label={L("Sort the homes", "Ordenar las casas")} onChange={(e) => onChange(e.target.value)}>
        {SORTS.map(([k, label]) => <option key={k} value={k}>{label()}</option>)}
        <optgroup label={L("Best in one thing", "Las mejores en una cosa")}>
          {DIMS.filter(([k]) => k !== "interest").map(([k, l]) => <option key={k} value={"dim:" + k}>{t(l)}</option>)}
        </optgroup>
      </select>
    </label>
  );
}

// ---------------------------------------------------------------- the count as a sentence
export function resultsLabel(total: number, country: string): string {
  const places = country.split(",").filter(Boolean).map((c) => (isEs() ? esPlace(c) : c));
  const list = places.length > 1 ? places.slice(0, -1).join(", ") + L(" and ", " y ") + places[places.length - 1] : places[0] || "";
  const noun = total === 1 ? L("home", "casa") : L("homes", "casas");
  return `${nf(total)} ${noun}${list ? L(" in ", " en ") + list : ""}`;
}

// ---------------------------------------------------------------- every active filter as a chip (laptops)
const withoutSort = (chips: Chip[]) => chips.filter((c) => c.key !== "sort");
export function ActiveChips({ value, onChange }: { value: FeedParams; onChange: (v: FeedParams) => void }) {
  const chips = withoutSort(activeChips(value, t));
  if (!chips.length) return null;
  return (
    <div className="r7-chips" role="group" aria-label={t("Active filters")}>
      {chips.map((c) => (
        <button key={c.key} type="button" className="r7-chip" aria-label={`${t("Remove")} ${c.label}`} onClick={() => onChange(c.next)}>
          <span>{isEs() && c.key.startsWith("country:") ? esPlace(c.label) : c.label}</span><X size={14} aria-hidden="true" />
        </button>
      ))}
      {chips.length > 1 && <button type="button" className="r7-clearall" onClick={() => onChange({ ...clearedFilters(value), sort: value.sort })}>{L(`Clear all ${chips.length}`, `Quitar los ${chips.length}`)}</button>}
    </div>
  );
}
export const filterCount = (value: FeedParams) => withoutSort(activeChips(value)).length;

// ---------------------------------------------------------------- recent searches (this device)
const RECENT_KEY = "rh.find.recent";
export function recentSearches(): string[] {
  try { const v = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); return Array.isArray(v) ? v.filter((s) => typeof s === "string").slice(0, 5) : []; } catch { return []; }
}
export function pushRecent(s: string): string[] {
  const text = s.trim().replace(/\s+/g, " ").slice(0, 80);
  if (text.length < 2) return recentSearches();
  const next = [text, ...recentSearches().filter((x) => x.toLowerCase() !== text.toLowerCase())].slice(0, 5);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch { /* private mode */ }
  return next;
}
export function dropRecent(s: string): string[] {
  const next = recentSearches().filter((x) => x !== s);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch { /* private mode */ }
  return next;
}

// ---------------------------------------------------------------- zero results
type Way = { key: string; label: string; next: FeedParams; clearQ?: boolean; total: number; rows: Row[] };

/**
 * No home matches. For each filter that is on we ask the feed how many homes there are without that one filter, and
 * offer the ones that bring homes back, the biggest first. Under them, three real homes of the best option.
 */
export function NoMatch({ value, q, terms, searchQ, onChange, onClearQ, alertsTo }: {
  value: FeedParams; q: string; terms: string[]; searchQ: string;
  onChange: (v: FeedParams) => void; onClearQ: () => void; alertsTo: string;
}) {
  const [ways, setWays] = useState<Way[] | null>(null);
  const key = JSON.stringify([value, q, terms]);
  useEffect(() => {
    let live = true; setWays(null);
    const chips = withoutSort(activeChips(value, t));
    const tries: Omit<Way, "total" | "rows">[] = chips.map((c) => ({ key: c.key, label: c.label, next: c.next }));
    if (q) tries.push({ key: "q", label: `“${q}”`, next: value, clearQ: true });
    Promise.all(tries.map(async (w) => {
      try {
        const f: any = await feed({ ...w.next, q: w.clearQ ? "" : searchQ, terms, sort: "score", limit: 3, offset: 0 } as any);
        return { ...w, total: Number(f.total) || 0, rows: (f.rows || []) as Row[] };
      } catch { return { ...w, total: 0, rows: [] as Row[] }; }
    })).then((r) => { if (live) setWays(r.filter((w) => w.total > 0).sort((a, b) => b.total - a.total)); });
    return () => { live = false; };
  }, [key]);
  const n = filterCount(value) + (q ? 1 : 0);
  const best = ways?.[0];
  const go = (w: Way) => { if (w.clearQ) onClearQ(); else onChange(w.next); };
  return (
    <section className="r7-none" aria-live="polite">
      <div className="r7-none-head">
        <span className="r7-none-icon" aria-hidden="true"><SearchX size={22} /></span>
        <div>
          <h2>{n > 1 ? L("No home has all of that at once", "Ninguna casa cumple todo eso a la vez") : L("No home matches yet", "Todavía no hay ninguna casa así")}</h2>
          <p>{ways == null ? L("Checking which filter is in the way…", "Mirando qué filtro lo impide…")
            : ways.length ? L("Drop one filter and homes come back. These are real counts:", "Quita un filtro y vuelven a salir casas. Son recuentos reales:")
            : L("Dropping one filter is not enough. Start again or ask us to tell you when one appears.", "Quitar un solo filtro no basta. Empieza de nuevo o pide que te avisemos cuando aparezca una.")}</p>
        </div>
      </div>
      {ways && ways.length > 0 && (
        <ul className="r7-ways">
          {ways.slice(0, 5).map((w) => (
            <li key={w.key}>
              <button type="button" onClick={() => go(w)}>
                <span className="r7-way-x" aria-hidden="true"><X size={14} /></span>
                <span className="r7-way-text">{L("Without", "Sin")} <b>{w.label}</b></span>
                <span className="r7-way-n">{nf(w.total)} {w.total === 1 ? L("home", "casa") : L("homes", "casas")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {best && best.rows.length > 0 && (
        <div className="r7-near">
          <h3>{L("The closest we have", "Lo más parecido que tenemos")} <small>{L("without", "sin")} {best.label}</small></h3>
          <div className="r7-near-row">
            {best.rows.slice(0, 3).map((r: any) => (
              <Link key={r.id} to={`/deal/${encodeURIComponent(r.slug)}`} className="r7-near-card">
                {r.image_urls?.[0] ? <img src={thumb(r.image_urls[0])} alt="" loading="lazy" decoding="async" onError={(e) => onThumbError(e.currentTarget, r.image_urls[0])} /> : <span className="r7-near-ph" />}
                <span className="r7-near-body"><b>{money(r.price_eur)}</b><small>{[r.location_name, isEs() ? esPlace(r.country) : r.country].filter(Boolean).join(", ")}</small></span>
                {r.nota != null && <i className="r7-near-score">{Math.round(Number(r.nota))}</i>}
              </Link>
            ))}
          </div>
        </div>
      )}
      <div className="r7-none-actions">
        <Link to="/" className="hunt-primary">{L("Start again with every home", "Empezar de nuevo con todas las casas")}</Link>
        <Link to={alertsTo} className="hunt-secondary"><Bell size={16} aria-hidden="true" /> {L("Email me when one appears", "Avisadme por email cuando aparezca una")}</Link>
        <Link to="/submit" className="hunt-link">{L("Post a home you found", "Publica una casa que hayas visto")}</Link>
      </div>
    </section>
  );
}
