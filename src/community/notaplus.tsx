// 4-dic-2026 (Carlos, ideas 11-15 and 18): the score made visual on the home page. A star of the parts (tap a point to
// read it), why it gets its grade in three plain sentences, a price simulator, medals the home really holds, the
// "nearly free per m²" badge and the buyer's own weighted grade. Everything comes from the public snapshot.
import { useEffect, useMemo, useState } from "react";
import { isEs, esPlace } from "@/lib/lang";
import { loadRows } from "./compareTools";
import { DIMS } from "./dims";
import { t } from "./i18n";
import { STAR, simulate, personal, medals, nearlyFree, why, historyOf, cheaperAndBetter, type Row, type Hist, type Pt } from "./notaLogic";
import "./notaplus.css";

const ES: Record<string, string> = { price: "Precio", value: "€/m²", space: "Espacio", condition: "Estado", extras: "Extras", water: "Agua", weather: "Clima", access: "Aeropuerto", costs: "Gastos" };
const EN: Record<string, string> = { price: "Price", value: "€/m²", space: "Space", condition: "Condition", extras: "Extras", water: "Water", weather: "Weather", access: "Airport", costs: "Costs" };
const WKEY = "rh_my_weights";

// 4-dic-2026 (ideas 16, 17): the grade day by day since RealHunt first recorded it, and a flag when the price went down
// while the grade went up. Shown only when the home has at least two different records.
function History({ slug, es }: { slug: string; es: boolean }) {
  const [pts, setPts] = useState<Pt[]>([]);
  useEffect(() => { let on = true; fetch("/data/nota-history.json").then((r) => (r.ok ? r.json() : null)).then((h: Hist | null) => { if (on) setPts(historyOf(h, slug)); }).catch(() => {}); return () => { on = false; }; }, [slug]);
  if (pts.length < 2) return null;
  const W = 300, H = 90, pad = 18;
  const t0 = Date.parse(pts[0].day), t1 = Math.max(Date.parse(pts[pts.length - 1].day), t0 + 864e5);
  const lo = Math.min(...pts.map((p) => p.nota)) - 2, hi = Math.max(...pts.map((p) => p.nota)) + 2;
  const x = (d: string) => pad + ((Date.parse(d) - t0) / (t1 - t0)) * (W - 2 * pad);
  const y = (v: number) => H - pad - ((v - lo) / (hi - lo || 1)) * (H - 2 * pad);
  // a step line: the grade holds until the next record
  const path = pts.map((p, i) => (i === 0 ? `M${x(p.day)},${y(p.nota)}` : `H${x(p.day)}V${y(p.nota)}`)).join("") + `H${W - pad}`;
  const fmt = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString(es ? "es-ES" : "en-GB", { day: "numeric", month: "short" });
  const good = cheaperAndBetter(pts);
  const money = (v: number | null) => (v == null ? "" : v.toLocaleString(es ? "es-ES" : "en-GB") + " €");
  return (
    <div className="np-hist">
      <h3>{es ? "La nota con el tiempo" : "The score over time"}</h3>
      {good && <p className="np-good">{es ? `Ha bajado de precio (${money(good.from.price)} a ${money(good.to.price)}) y su nota ha subido de ${good.from.nota} a ${good.to.nota}.` : `Its price went down (${money(good.from.price)} to ${money(good.to.price)}) and its score went up from ${good.from.nota} to ${good.to.nota}.`}</p>}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={pts.map((p) => `${fmt(p.day)}: ${p.nota}`).join(", ")}>
        <path className="np-hist-line" d={path} />
        {pts.map((p) => <g key={p.day}><circle className="np-hist-dot" cx={x(p.day)} cy={y(p.nota)} r={3.5} /><text className="np-hist-v" x={x(p.day)} y={y(p.nota) - 7} textAnchor="middle">{p.nota}</text></g>)}
        <text className="np-hist-d" x={pad} y={H - 3}>{fmt(pts[0].day)}</text>
        <text className="np-hist-d" x={W - pad} y={H - 3} textAnchor="end">{fmt(pts[pts.length - 1].day)}</text>
      </svg>
      <p className="np-fine">{es ? "La nota también cambia cuando entran casas nuevas, porque compara cada casa con las demás." : "The score also moves when new homes come in, because it compares each home with the others."}</p>
    </div>
  );
}
const readW = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(WKEY) || "{}") || {}; } catch { return {}; } };

function Star({ d, es, pick, onPick }: { d: Record<string, number>; es: boolean; pick: string | null; onPick: (k: string | null) => void }) {
  const keys = STAR.filter((k) => typeof d[k] === "number");
  if (keys.length < 3) return null;
  const R = 92, C = 120, n = keys.length;
  const pt = (i: number, v: number) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [C + (R * v / 100) * Math.cos(a), C + (R * v / 100) * Math.sin(a)] as const; };
  const poly = keys.map((k, i) => pt(i, d[k]).join(",")).join(" ");
  const L = es ? ES : EN;
  return (
    <svg className="np-star" viewBox="0 0 240 240" role="group" aria-label={es ? "Estrella de la nota" : "Score star"}>
      {[25, 50, 75, 100].map((r) => <polygon key={r} className="np-ring" points={keys.map((_, i) => pt(i, r).join(",")).join(" ")} />)}
      {keys.map((_, i) => { const [x, y] = pt(i, 100); return <line key={i} className="np-axis" x1={C} y1={C} x2={x} y2={y} />; })}
      <polygon className="np-shape" points={poly} />
      {keys.map((k, i) => {
        const [x, y] = pt(i, d[k]); const [lx, ly] = pt(i, 118);
        return (
          <g key={k}>
            <circle className={"np-dot" + (pick === k ? " is-on" : "")} cx={x} cy={y} r={pick === k ? 6 : 4.5} tabIndex={0} role="button" aria-label={`${L[k]}: ${d[k]}`} onClick={() => onPick(pick === k ? null : k)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(pick === k ? null : k); } }} />
            <text className="np-lab" x={lx} y={ly} textAnchor={Math.abs(lx - C) < 8 ? "middle" : lx > C ? "start" : "end"} dominantBaseline="middle">{L[k]}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function NotaPlus({ deal }: { deal: Row & Record<string, any> }) {
  const es = isEs();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const [chg, setChg] = useState(-10);
  const [w, setW] = useState<Record<string, number>>(readW);
  const [tune, setTune] = useState(false);
  useEffect(() => { let on = true; loadRows().then((r) => { if (on) setRows(r as Row[]); }).catch(() => {}); return () => { on = false; }; }, []);
  const d = (deal.dims || {}) as Record<string, number>;
  const rankPct = useMemo(() => {
    if (!rows || deal.nota == null) return null;
    const all = rows.map((r) => Number(r.nota)).filter((x) => x > 0);
    const p = Math.round((100 * all.filter((x) => x < Number(deal.nota)).length) / Math.max(1, all.length));
    return p >= 5 && p <= 99 ? p : null;
  }, [rows, deal.nota]);
  const sim = useMemo(() => (rows ? simulate(rows, deal, chg / 100) : null), [rows, deal, chg]);
  const meds = useMemo(() => (rows ? medals(rows, deal) : []), [rows, deal]);
  const free = useMemo(() => (rows ? nearlyFree(rows, deal) : false), [rows, deal]);
  const mine = useMemo(() => (rows && Object.keys(w).length ? personal(rows, deal, w) : null), [rows, deal, w]);
  if (deal.nota == null || !Object.keys(d).length) return null;
  const L = es ? ES : EN;
  const help = pick ? DIMS.find(([k]) => k === pick) : null;
  const place = (c?: string) => (es && c ? esPlace(c) : c || "");
  const setOne = (k: string, v: number) => { const nw = { ...w, [k]: v }; setW(nw); try { localStorage.setItem(WKEY, JSON.stringify(nw)); } catch { /* private mode */ } };
  const money = (v: number) => new Intl.NumberFormat(es ? "es-ES" : "en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);
  const lines = why(deal, rankPct, es);
  return (
    <section className="np" aria-labelledby="np-h">
      <h2 id="np-h">{es ? `Por qué tiene un ${deal.nota}` : `Why it scores ${deal.nota}`}</h2>
      {(meds.length > 0 || free) && (
        <ul className="np-medals" aria-label={es ? "Medallas" : "Medals"}>
          {free && <li className="np-medal is-free">{es ? "Casi gratis por m²" : "Nearly free per m²"}</li>}
          {meds.map((m) => <li key={m.k} className={"np-medal" + (m.k === "deal" ? " is-deal" : "")}>{es ? m.es.replace(deal.country || "@@", place(deal.country)) : m.en}</li>)}
        </ul>
      )}
      <div className="np-grid">
        <div className="np-starbox">
          <Star d={d} es={es} pick={pick} onPick={setPick} />
          <p className="np-pick" aria-live="polite">{help ? <><b>{L[pick!]}: {d[pick!]}</b> · {t(help[2])}</> : (es ? "Toca un punto de la estrella para ver qué mide." : "Tap a point of the star to see what it measures.")}</p>
        </div>
        <div>
          {lines.length > 0 && <ol className="np-why">{lines.map((l, i) => <li key={i}>{l}</li>)}</ol>}
          {deal.slug && <History slug={deal.slug} es={es} />}
          {sim && (
            <div className="np-sim">
              <label htmlFor="np-range"><b>{es ? "Simulador de precio" : "Price simulator"}</b></label>
              <input id="np-range" type="range" min={-40} max={20} step={5} value={chg} onChange={(e) => setChg(Number(e.target.value))} aria-valuetext={`${chg}%`} />
              <p aria-live="polite">{chg === 0 ? (es ? "Mueve la barra para ver cómo cambiaría la nota." : "Move the bar to see how the score would change.") : es
                ? <>Si el precio {chg < 0 ? "baja" : "sube"} un {Math.abs(chg)} % (a {money(sim.price)}), {sim.grade === deal.nota ? <>la nota se queda en <b>{sim.grade}</b>.</> : <>la nota pasa de <b>{deal.nota}</b> a <b>{sim.grade}</b>.</>}</>
                : <>If the price {chg < 0 ? "drops" : "rises"} {Math.abs(chg)}% (to {money(sim.price)}), {sim.grade === deal.nota ? <>the score stays at <b>{sim.grade}</b>.</> : <>the score goes from <b>{deal.nota}</b> to <b>{sim.grade}</b>.</>}</>}</p>
            </div>
          )}
          <div className="np-mine">
            <p>{mine != null ? (es ? <>Con lo que a ti te importa, esta casa saca un <b>{mine}</b>.</> : <>With what matters to you, this home scores <b>{mine}</b>.</>) : (es ? "¿Te importan unas cosas más que otras? Calcula tu nota." : "Do some things matter more to you? Get your own score.")}</p>
            <button type="button" className="hunt-link" aria-expanded={tune} onClick={() => setTune(!tune)}>{tune ? (es ? "Cerrar" : "Close") : (es ? "Mi nota personal" : "My own score")}</button>
            {tune && (
              <div className="np-weights">
                {STAR.filter((k) => typeof d[k] === "number").map((k) => (
                  <label key={k}><span>{L[k]}</span>
                    <select value={w[k] ?? 1} onChange={(e) => setOne(k, Number(e.target.value))}>
                      <option value={0}>{es ? "No me importa" : "Don't care"}</option>
                      <option value={1}>{es ? "Normal" : "Normal"}</option>
                      <option value={2}>{es ? "Importante" : "Important"}</option>
                      <option value={3}>{es ? "Imprescindible" : "Must have"}</option>
                    </select>
                  </label>
                ))}
                <p className="hunt-fine">{es ? "Se guarda solo en este navegador y vale para todas las casas." : "Saved only in this browser, for every home."}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
