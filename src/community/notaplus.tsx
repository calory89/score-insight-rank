// 4-dic-2026 (Carlos, ideas 11-15 and 18): the score made visual on the home page. A star of the parts (tap a point to
// read it), why it gets its grade in three plain sentences, a price simulator, medals the home really holds, the
// "nearly free per m²" badge and the buyer's own weighted grade. Everything comes from the public snapshot.
import { useEffect, useMemo, useState } from "react";
import { isEs, esPlace } from "@/lib/lang";
import { loadRows } from "./compareTools";
import { DIMS } from "./dims";
import { t } from "./i18n";
import { STAR, simulate, personal, medals, nearlyFree, why, type Row } from "./notaLogic";
import "./notaplus.css";

const ES: Record<string, string> = { price: "Precio", value: "€/m²", space: "Espacio", condition: "Estado", extras: "Extras", water: "Agua", weather: "Clima", access: "Aeropuerto", costs: "Gastos" };
const EN: Record<string, string> = { price: "Price", value: "€/m²", space: "Space", condition: "Condition", extras: "Extras", water: "Water", weather: "Weather", access: "Airport", costs: "Costs" };
const WKEY = "rh_my_weights";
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
