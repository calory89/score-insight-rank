// Map of every ranked home (/map). Same filters as the feed, plus ?focus=<slug> to open one home.
// Loaded on demand so Leaflet never weighs on the home page.
import { lazy, Suspense, useRef, useState, type KeyboardEvent as RKeyboardEvent } from "react";
import { useEffect } from "react";
import { Filters, type FeedParams } from "./extras";
import { t } from "./i18n";
import { SlidersHorizontal, X } from "lucide-react";
import { isEs } from "@/lib/lang";
import { money } from "./api";
import { num } from "./mapLogic";
import "./risks.css";
const HomesMap = lazy(() => import("./homesmap"));

export default function MapView() {
  const p0 = new URLSearchParams(location.search);
  const [f, setF] = useState<FeedParams>(() => ({ scope: "all", country: p0.get("country") || "", category: p0.get("type") || "", max_price: Number(p0.get("price")) || null, min_sqm: Number(p0.get("sqm")) || null, q: p0.get("q") || undefined,
    // 2-dic-2026 block 10: the other filters also live in the address (share the link, back keeps them)
    min_price: Number(p0.get("from")) || null, min_beds: Number(p0.get("beds")) || null, min_score: Number(p0.get("score")) || null, price_drop: p0.get("drop") === "1" || undefined } as FeedParams));
  const [focus] = useState<string | null>(p0.get("focus"));
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [n, setN] = useState<number | null>(null);
  // 8-nov-2026: hide homes with a high noise or flood risk (kept in the address as ?quiet=1, so back keeps it).
  const [quiet, setQuiet] = useState(p0.get("quiet") === "1");
  const toggleQuiet = (on: boolean) => {
    setQuiet(on);
    try { const u = new URL(location.href); if (on) u.searchParams.set("quiet", "1"); else u.searchParams.delete("quiet"); history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch { /* ignore */ }
  };
  const es = isEs();
  useEffect(() => { document.title = es ? "Mapa de las mejores casas · RealHunt" : "Map of the best homes · RealHunt"; }, [es]);
  // Round 10 (30-nov-2026): how many homes are inside the part of the map on screen
  const [inView, setInView] = useState<number | null>(null);
  // ...the filters stay in the address (a link to "Spain under €100,000 on the map" can be shared, and back keeps them)
  useEffect(() => {
    try {
      const u = new URL(location.href); const put = (k: string, v: unknown) => { if (v) u.searchParams.set(k, String(v)); else u.searchParams.delete(k); };
      put("country", f.country); put("type", f.category); put("price", f.max_price); put("sqm", f.min_sqm); put("q", f.q); put("from", (f as any).min_price); put("beds", (f as any).min_beds); put("score", (f as any).min_score); put("drop", (f as any).price_drop ? 1 : 0);
      const next = u.pathname + u.search + u.hash;
      if (next !== location.pathname + location.search + location.hash) history.replaceState(history.state, "", next);
    } catch { /* ignore */ }
  }, [f.country, f.category, f.max_price, f.min_sqm, f.q, (f as any).min_price, (f as any).min_beds, (f as any).min_score, (f as any).price_drop]);
  // ...and each filter that is on shows as a chip over the map, with a cross to take it off (on a phone the filters are folded)
  const fx = f as any;
  const TYPE: Record<string, [string, string]> = { beach: ["By the sea", "Junto al mar"], village: ["Village houses", "Casas de pueblo"], city: ["In town", "En ciudad"] };
  const chips: { k: string; label: string; off: () => void }[] = [];
  const set = (patch: Record<string, unknown>) => setF({ ...f, ...patch, scope: "all" } as FeedParams);
  for (const c of String(f.country || "").split(",").map((x) => x.trim()).filter(Boolean)) chips.push({ k: "c" + c, label: t(c), off: () => set({ country: String(f.country || "").split(",").map((x) => x.trim()).filter((x) => x && x !== c).join(",") }) });
  if (f.category) chips.push({ k: "t", label: TYPE[f.category] ? TYPE[f.category][es ? 1 : 0] : f.category, off: () => set({ category: "" }) });
  if (f.max_price) chips.push({ k: "p", label: (es ? "Hasta " : "Up to ") + money(f.max_price), off: () => set({ max_price: null }) });
  if (fx.min_price) chips.push({ k: "p0", label: (es ? "Desde " : "From ") + money(fx.min_price), off: () => set({ min_price: null }) });
  if (f.min_sqm) chips.push({ k: "s", label: (es ? "Desde " : "From ") + f.min_sqm + " m²", off: () => set({ min_sqm: null }) });
  if (fx.min_beds) chips.push({ k: "b", label: es ? `${fx.min_beds}+ dormitorios` : `${fx.min_beds}+ bedrooms`, off: () => set({ min_beds: null }) });
  if (fx.price_drop) chips.push({ k: "d", label: es ? "Han bajado de precio" : "Price dropped", off: () => set({ price_drop: false }) });
  if (fx.min_score) chips.push({ k: "n", label: es ? `Nota ${fx.min_score}+` : `Score ${fx.min_score}+`, off: () => set({ min_score: null }) });
  if (f.q) chips.push({ k: "q", label: `"${f.q}"`, off: () => set({ q: undefined }) });
  if (quiet) chips.push({ k: "r", label: es ? "Sin ruido ni riesgo de inundación" : "No noise or flood risk", off: () => toggleQuiet(false) });
  const clearAll = () => { setF({ scope: "all", country: "", category: "", max_price: null, min_sqm: null } as FeedParams); toggleQuiet(false); };
  // 7-nov-2026 (Carlos: "cuando abro el mapa se ve muy mal"): on a phone the filters filled the whole screen and the
  // map started below the fold. Now they fold behind one button, so the map is the first thing you see.
  const active = [f.country, f.category, f.max_price, (f as any).min_price, f.min_sqm, (f as any).min_beds, (f as any).price_drop, (f as any).min_score, ((f as any).need || []).length].filter(Boolean).length;
  const [showF, setShowF] = useState(() => typeof window === "undefined" || window.innerWidth > 700 || active > 0);
  // 21-nov-2026 (list 2 idea 59, keyboard audit): Escape inside the filters folds them and puts focus back on the button.
  const fBtn = useRef<HTMLButtonElement>(null);
  const escFilters = (e: RKeyboardEvent) => { if (e.key !== "Escape" || e.defaultPrevented) return; e.preventDefault(); setShowF(false); requestAnimationFrame(() => fBtn.current?.focus()); };
  // Country counts for the chips come from the feed itself.
  useEffect(() => { import("./extras").then(({ feed }) => feed({ scope: "all", limit: 1 }).then((d: any) => setCounts(d.countries_count || {})).catch(() => {})); }, []);
  return (
    <div className="hunt-wrap hunt-mappage">
      <a className="r10-skip" href="#r10-list" onClick={(e) => { const l = document.getElementById("r10-list"); if (l) { e.preventDefault(); l.focus(); l.scrollIntoView({ block: "nearest" }); } }}>{es ? "Saltar el mapa: ir a la lista de casas" : "Skip the map: go to the list of homes"}</a>
      <div className="hunt-maphead">
        <h1>{t("Map")}</h1>
        <button ref={fBtn} type="button" className={"hunt-mapfilters" + (showF ? " is-on" : "")} aria-expanded={showF} aria-controls="hm-filters" onClick={() => setShowF(!showF)}>
          <SlidersHorizontal size={15} /> {showF ? t("Hide filters") : t("Filters")}{active ? <b>{active}</b> : null}
        </button>
      </div>
      <div id="hm-filters" onKeyDown={escFilters}>{showF && <Filters countries={counts} value={f} onChange={(v) => setF({ ...v, scope: "all" })} />}</div>
      <label className="hm-risk-toggle">
        <input type="checkbox" checked={quiet} onChange={(e) => toggleQuiet(e.target.checked)} />
        <span className="hm-risk-sw" aria-hidden="true" />
        <span>{t("Hide noisy or flood-risk homes")}</span>
      </label>
      {chips.length > 0 && (
        <div className="r10-chips" role="group" aria-label={es ? "Filtros puestos" : "Filters that are on"}>
          {chips.map((c) => <button key={c.k} type="button" onClick={c.off} aria-label={(es ? "Quitar el filtro " : "Take off the filter ") + c.label}><span>{c.label}</span><X size={14} aria-hidden="true" /></button>)}
          {chips.length > 1 && <button type="button" className="r10-chips-clear" onClick={clearAll}>{es ? "Quitar todos" : "Clear all"}</button>}
        </div>
      )}
      <p className="hunt-fine hunt-mapcount" aria-live="polite">{n === null ? t("Loading…") : <><strong>{inView !== null && inView < n ? (es ? `${num(inView, es)} de ${num(n, es)} casas en esta zona` : `${num(inView, es)} of ${num(n, es)} homes in this view`) : (es ? `${num(n, es)} casas` : `${num(n, es)} homes`)}</strong> · <span>{t("Pins show the village, not the exact house.")}</span></>}</p>
      <Suspense fallback={<><div className="hm-regions" /><div className="hm hm-page"><div className="hm-map" /></div></>}>
        <HomesMap params={f} focus={focus} className="hm-page" onCount={setN} hideRisky={quiet} list onView={setInView} onClear={chips.length ? clearAll : undefined} />
      </Suspense>
    </div>
  );
}
