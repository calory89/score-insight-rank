// 4-dic-2026 (Carlos, ideas 24, 25, 30): "living there" on a home page. Everyday prices in the home's country next to
// the buyer's own, what their monthly income would be worth there, and two plain facts on safety and internet, each
// with the World Bank year it comes from. The buyer's country and income stay on this device.
import { useEffect, useMemo, useState } from "react";
import { isEs, esPlace } from "@/lib/lang";
import { money } from "./api";
import { priceRatio, sameLife, defaultHome, plrOf, type WB } from "./lifeLogic";
import "./lifeplus.css";

const KEY = "rh_life";
const read = (): { home?: string; pay?: number } => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { return {}; } };

export default function LifePlus({ deal }: { deal: { country?: string } }) {
  const es = isEs();
  const [wb, setWb] = useState<Record<string, WB> | null>(null);
  const [home, setHome] = useState<string>(() => read().home || defaultHome(es));
  const [pay, setPay] = useState<string>(() => String(read().pay || ""));
  useEffect(() => { import("@/data/wb-countries.json").then((m: any) => setWb((m.default || m).countries)).catch(() => {}); }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ home, pay: Number(pay) || undefined })); } catch { /* private mode */ } }, [home, pay]);
  // Country names from the browser's own list (Intl), so the Spanish page never shows an English name
  const dn = useMemo(() => { try { return new Intl.DisplayNames([es ? "es" : "en"], { type: "region" }); } catch { return null; } }, [es]);
  const name = (c: string) => { const iso = wb?.[c]?.iso2; let v = ""; try { v = iso && dn ? dn.of(iso) || "" : ""; } catch { v = ""; } return v || (es ? esPlace(c) : c); };
  const list = useMemo(() => (wb ? Object.keys(wb).filter((k) => plrOf(wb[k])).sort((a, b) => name(a).localeCompare(name(b), es ? "es" : "en")) : []), [wb, es, dn]);
  const there = deal.country && wb ? wb[deal.country] : undefined;
  if (!wb || !there || !deal.country) return null;
  const mine = wb[home];
  const ratio = home !== deal.country ? priceRatio(mine, there) : null;
  const p = Number(String(pay).replace(",", "."));
  const life = home !== deal.country ? sameLife(p, mine, there) : null;
  const C = name(deal.country), H = name(home);
  const num = (v: number, d = 1) => v.toLocaleString(es ? "es-ES" : "en-GB", { maximumFractionDigits: d });
  return (
    <section className="lp" aria-labelledby="lp-h">
      <h2 id="lp-h">{es ? `Vivir en ${C}` : `Living in ${C}`}</h2>
      <label className="lp-row">{es ? "Tu país ahora" : "Where you live now"}
        <select value={home} onChange={(e) => setHome(e.target.value)}>{list.map((k) => <option key={k} value={k}>{name(k)}</option>)}</select>
      </label>
      {ratio != null && (
        <p className="lp-big"><b>{ratio}%</b> {es
          ? `Lo del día a día (comida, ropa, transporte, servicios) cuesta en ${C} más o menos el ${ratio} % de lo que cuesta en ${H}.`
          : `Everyday things (food, clothes, transport, services) cost about ${ratio}% in ${C} of what they cost in ${H}.`} <small className="lp-year">{es ? "Datos de" : "Data for"} {there.plr_year}</small></p>
      )}
      {ratio != null && (
        <label className="lp-row">{es ? "Lo que gastas al mes ahora (€)" : "What you spend a month now (€)"}
          <input type="number" inputMode="decimal" min={0} step={100} value={pay} placeholder="2000" onChange={(e) => setPay(e.target.value.slice(0, 8))} />
        </label>
      )}
      {life != null && (
        <p className="lp-out" aria-live="polite">{es
          ? <>Para vivir como vives con {money(p)} al mes en {H}, en {C} necesitarías unos <b>{money(life)}</b> al mes.</>
          : <>To live as you do on {money(p)} a month in {H}, you would need about <b>{money(life)}</b> a month in {C}.</>}</p>
      )}
      <ul className="lp-facts">
        {typeof there.hom === "number" && <li><span>{es ? "Homicidios por 100.000 habitantes" : "Homicides per 100,000 people"}</span><b>{num(there.hom)}{mine && typeof mine.hom === "number" && home !== deal.country ? <small> · {H}: {num(mine.hom)}</small> : null}</b><small className="lp-year">{there.hom_year}</small></li>}
        {typeof there.net === "number" && <li><span>{es ? "Personas que usan internet" : "People who use the internet"}</span><b>{num(there.net, 0)} %{mine && typeof mine.net === "number" && home !== deal.country ? <small> · {H}: {num(mine.net, 0)} %</small> : null}</b><small className="lp-year">{there.net_year}</small></li>}
      </ul>
      <p className="hunt-fine">{es
        ? "Datos de todo el país, no de este pueblo. Fuente: Banco Mundial (Indicadores del Desarrollo Mundial): precios con la paridad de poder adquisitivo del consumo de los hogares, homicidios intencionados y uso de internet, con el año de cada dato. Tu país y tu gasto se quedan en este dispositivo. No es un consejo."
        : "Whole-country figures, not this town. Source: World Bank (World Development Indicators): prices from purchasing power parity for household spending, intentional homicides and internet use, each with its year. Your country and spending stay on this device. Not advice."}{" "}
        <a href="https://data.worldbank.org/indicator/PA.NUS.PRVT.PP" target="_blank" rel="noopener noreferrer">data.worldbank.org</a></p>
    </section>
  );
}
