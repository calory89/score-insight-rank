// Round 10 (30-nov-2026): the map. The list of the homes that are on screen (a panel beside the map on a laptop,
// a sheet over the bottom of the map on a phone) and the message when no home matches.
// Loaded with the map (src/community/homesmap.tsx), never with the home page.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronUp, SearchX } from "lucide-react";
import { isEs } from "@/lib/lang";
import { money } from "./api";
import { NearThumb } from "./thumbimg";
import { factsLine, num, tone, seenSlugs, type MapHome } from "./mapLogic";

export function MapEmpty({ onClear }: { onClear?: () => void }) {
  const es = isEs();
  return (
    <div className="r10-empty" role="status">
      <SearchX size={26} aria-hidden="true" />
      <strong>{es ? "Ninguna casa con estos filtros" : "No homes match these filters"}</strong>
      <span>{es ? "Quita alguno y vuelven a salir en el mapa." : "Take one off and they come back on the map."}</span>
      {onClear && <button type="button" onClick={onClear}>{es ? "Quitar los filtros" : "Clear the filters"}</button>}
    </div>
  );
}

const MAX = 30;
// A row opens the home; the pin (or the group) of the row under the mouse or the focus stands out on the map.
export function MapList({ rows, total, onHot }: { rows: MapHome[]; total: number; onHot: (slug: string | null) => void }) {
  const es = isEs();
  // 2-dic-2026 block 10: two more orders (biggest, lowest price per m²), kept while you move around the site
  type S = "score" | "price" | "size" | "ppsqm";
  const [sort, setSort0] = useState<S>(() => { try { const v = sessionStorage.getItem("rh-map-sort"); return v === "price" || v === "size" || v === "ppsqm" ? v : "score"; } catch { return "score"; } });
  const setSort = (v: S) => { setSort0(v); try { sessionStorage.setItem("rh-map-sort", v); } catch { /* private mode */ } };
  const seen = useMemo(() => seenSlugs(), [rows]);
  const [open, setOpen] = useState(false); // phone: the sheet is folded until asked for
  const sorted = useMemo(() => {
    const byPrice = (a: MapHome, b: MapHome) => (Number(a.price_eur) || 0) - (Number(b.price_eur) || 0);
    const ppsqm = (d: MapHome) => { const p = Number(d.price_eur) || 0, m = Number(d.sqm) || 0; return p > 0 && m >= 15 ? p / m : 9e9; };
    const cmp = sort === "price" ? byPrice
      : sort === "size" ? (a: MapHome, b: MapHome) => (Number(b.sqm) || 0) - (Number(a.sqm) || 0) || byPrice(a, b)
      : sort === "ppsqm" ? (a: MapHome, b: MapHome) => ppsqm(a) - ppsqm(b) || byPrice(a, b)
      : (a: MapHome, b: MapHome) => (Number(b.nota) || 0) - (Number(a.nota) || 0) || byPrice(a, b);
    return [...rows].sort(cmp).slice(0, MAX);
  }, [rows, sort]);
  const n = rows.length;
  const head = n === total
    ? (es ? `${num(n, es)} casas en el mapa` : `${num(n, es)} homes on the map`)
    : (es ? `${num(n, es)} de ${num(total, es)} casas en esta zona` : `${num(n, es)} of ${num(total, es)} homes in this view`);
  return (
    <aside className={"r10-list" + (open ? " is-open" : "")} aria-label={es ? "Casas en esta zona del mapa" : "Homes in this part of the map"}>
      <div className="r10-list-head">
        <button type="button" className="r10-grip" aria-expanded={open} aria-controls="r10-list" onClick={() => setOpen(!open)}>
          <i aria-hidden="true" />
          <strong>{head}</strong>
          <span className="r10-grip-cta">{open ? (es ? "Cerrar" : "Close") : (es ? "Ver lista" : "See list")}<ChevronUp size={16} aria-hidden="true" /></span>
        </button>
        <div className="r10-sort" role="group" aria-label={es ? "Ordenar la lista" : "Sort the list"}>
          <button type="button" aria-pressed={sort === "score"} onClick={() => setSort("score")}>{es ? "Mejor nota" : "Best score"}</button>
          <button type="button" aria-pressed={sort === "price"} onClick={() => setSort("price")}>{es ? "Más baratas" : "Lowest price"}</button>
          <button type="button" aria-pressed={sort === "size"} onClick={() => setSort("size")}>{es ? "Más grandes" : "Biggest"}</button>
          <button type="button" aria-pressed={sort === "ppsqm"} onClick={() => setSort("ppsqm")}>{es ? "Menos €/m²" : "Lowest €/m²"}</button>
        </div>
      </div>
      <div className="r10-list-body" id="r10-list" tabIndex={-1}>
        {n === 0 && <p className="r10-none">{es ? "No hay casas en esta parte del mapa. Aleja el mapa o muévelo." : "No homes in this part of the map. Zoom out or move the map."}</p>}
        {sorted.map((d) => {
          const facts = factsLine(d, es);
          const title = String(d.title || "").replace(/\s+/g, " ").trim();
          const score = Number(d.nota) || 0;
          return (
            <div key={d.slug} className="r10-item" onMouseEnter={() => onHot(d.slug)} onMouseLeave={() => onHot(null)}>
              <Link to={`/deal/${encodeURIComponent(d.slug)}`} className="r10-item-main" onFocus={() => onHot(d.slug)} onBlur={() => onHot(null)}
                >
                <span className="sr-only">{es ? "Abrir la casa: " : "Open this home: "}</span>
                <span className="r10-item-img">
                  {d.image_urls?.[0] ? <NearThumb src={d.image_urls[0]} now={false} wait={0} width={120} height={90} /> : null}
                  {score > 0 && <span className={"r10-score " + tone(score)} title={es ? "Nota RealHunt sobre 100" : "RealHunt score out of 100"}>{score}</span>}
                </span>
                <span className="r10-item-text">
                  <b>{money(d.price_eur)}{Number(d.price_drop) > 0 ? <em>{es ? "Ha bajado" : "Price dropped"}</em> : null}{seen.has(d.slug) ? <em className="r10-seen">{es ? "Vista" : "Seen"}</em> : null}</b>
                  {facts && <small className="r10-item-facts">{facts}</small>}
                  <span>{title}</span>
                  <small>{d.location_name || ""}</small>
                </span>
                <span className="r10-item-open" aria-hidden="true"><ArrowRight size={18} /></span>
              </Link>
            </div>
          );
        })}
        {n > sorted.length && <p className="r10-more">{es ? `Las ${MAX} primeras de ${num(n, es)}. Acerca el mapa para ver menos casas a la vez.` : `The first ${MAX} of ${num(n, es)}. Zoom in to see fewer homes at a time.`}</p>}
      </div>
    </aside>
  );
}
