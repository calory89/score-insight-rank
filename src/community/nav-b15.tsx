// 2-dic-2026 bloque 15 (home y navegación, segunda ronda): que el visitante vea más páginas.
// - "Seguir viendo": las últimas casas abiertas en este navegador (solo localStorage, no se manda nada), encima del
//   pie, en el menú "Más" del móvil y en la página 404. Foto real del anuncio; si no carga, la tarjeta se quita.
// - Tecla "/" para buscar desde cualquier pantalla de la app (escritorio), botón "Volver arriba" en páginas largas.
// - Fila de los Top 100 por destino para el pie.
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowUp, X } from "lucide-react";
import { isEs } from "@/lib/lang";
import "./nav-b15.css";

type Recent = { s: string; t: string; i: string; p: number | null; c: string };
const KEY = "rh_recent_homes";
const MAX = 12;
const EV = "rh-recent";

export function readRecent(): Recent[] {
  try {
    const a = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(a) ? a.filter((x) => x && typeof x.s === "string" && typeof x.i === "string" && /^https?:\/\//.test(x.i)).slice(0, MAX) : [];
  } catch { return []; }
}
/** La ficha de una casa la apunta aquí al abrirse (sin foto real, no se apunta: la tarjeta no tendría qué enseñar). */
export function rememberHome(d: any, title: string) {
  const img = Array.isArray(d?.image_urls) ? d.image_urls[0] : "";
  if (!d?.slug || !img || !/^https?:\/\//.test(img)) return;
  const item: Recent = { s: String(d.slug), t: String(title || d.title || "").slice(0, 90), i: img, p: typeof d.price_eur === "number" ? d.price_eur : null, c: String(d.country || "") };
  const list = [item, ...readRecent().filter((x) => x.s !== item.s)].slice(0, MAX);
  try { localStorage.setItem(KEY, JSON.stringify(list)); window.dispatchEvent(new Event(EV)); } catch { /* sin storage */ }
}
const price = (n: number | null) => (n == null ? "" : new Intl.NumberFormat(isEs() ? "es-ES" : "en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n));

/** Las casas vistas hace poco. `exclude`: la casa en pantalla. `max`: cuántas. `small`: versión del menú "Más". */
export function RecentHomes({ exclude = "", max = 8, small = false, onGo }: { exclude?: string; max?: number; small?: boolean; onGo?: () => void }) {
  const [list, setList] = useState<Recent[]>(() => readRecent());
  const [dead, setDead] = useState<string[]>([]);
  useEffect(() => {
    const on = () => setList(readRecent());
    window.addEventListener(EV, on); window.addEventListener("storage", on);
    return () => { window.removeEventListener(EV, on); window.removeEventListener("storage", on); };
  }, []);
  const rows = list.filter((x) => x.s !== exclude && !dead.includes(x.s)).slice(0, max);
  if (!rows.length) return null;
  const es = isEs();
  const clear = () => { try { localStorage.removeItem(KEY); } catch { /* */ } setList([]); };
  return (
    <section className={"rh-recent" + (small ? " is-small" : "")} aria-labelledby={small ? "rh-recent-h-s" : "rh-recent-h"}>
      <div className="rh-recent-head">
        <h2 id={small ? "rh-recent-h-s" : "rh-recent-h"}>{es ? "Seguir viendo" : "Pick up where you left off"}</h2>
        {!small && <button type="button" className="rh-recent-clear" onClick={clear} aria-label={es ? "Borrar las casas vistas hace poco (solo se guardan en este navegador)" : "Clear recently viewed homes (kept in this browser only)"}><X size={14} aria-hidden="true" />{es ? "Borrar" : "Clear"}</button>}
      </div>
      <ul className="rh-recent-row">
        {rows.map((x) => (
          <li key={x.s}>
            <Link to={`/deal/${encodeURIComponent(x.s)}`} onClick={onGo}>
              <img src={x.i} alt="" loading="lazy" decoding="async" width={160} height={110} referrerPolicy="no-referrer" onError={() => setDead((d) => [...d, x.s])} />
              <span className="rh-recent-t">{x.t}</span>
              <span className="rh-recent-m">{[price(x.p), x.c].filter(Boolean).join(" · ")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Encima del pie de toda la app: las casas vistas (sin la de la pantalla). */
export function RecentAboveFooter() {
  const { pathname } = useLocation();
  const m = /^\/deal\/([^/]+)/.exec(pathname);
  if (/^\/(hunt\/admin|auth|submit)/.test(pathname)) return null;
  return <div className="hunt-wrap rh-recent-wrap"><RecentHomes exclude={m ? decodeURIComponent(m[1]) : ""} /></div>;
}

const typing = (e: KeyboardEvent) => {
  const el = e.target as HTMLElement | null;
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
};

/** Tecla "/" = buscar (como en muchas webs) y botón "Volver arriba" cuando la página es larga. */
export function NavB15Mount() {
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [up, setUp] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || typing(e) || document.querySelector("[role=dialog][aria-modal=true]")) return;
      const inp = document.querySelector<HTMLInputElement>('.hunt-main input[type="search"][role="combobox"]');
      e.preventDefault();
      if (inp) { inp.focus(); inp.scrollIntoView({ block: "center" }); } else nav("/?search=1");
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [nav]);
  useEffect(() => {
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setUp(window.scrollY > window.innerHeight * 2.5)); };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [pathname]);
  const es = isEs();
  const top = () => {
    let reduce = false; try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { /* */ }
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    const h = document.querySelector<HTMLElement>(".hunt-main h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  };
  return up ? <button type="button" className="rh-totop" onClick={top} aria-label={es ? "Volver arriba" : "Back to top"} title={es ? "Volver arriba" : "Back to top"}><ArrowUp size={18} aria-hidden="true" /></button> : null;
}

/** Los cinco Top 100 por destino, para el pie. */
export const TOP5: [string, string][] = [["bali", "Bali"], ["phuket", "Phuket"], ["tulum", "Tulum"], ["batumi", "Batumi"], ["samui", "Koh Samui"]];
export function FooterTops() {
  const es = isEs();
  return (
    <nav className="rh-footer-tops" aria-label={es ? "Top 100 por destino" : "Top 100 by destination"}>
      <Link to="/top" className="is-all">{es ? "Top 100 de obra nueva" : "Top 100 new builds"}</Link>
      {TOP5.map(([k, n]) => <Link key={k} to={`/top/${k}`}>{es ? `Top 100 ${n}` : `${n} Top 100`}</Link>)}
    </nav>
  );
}
