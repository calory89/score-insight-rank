// One map for every place homes are shown (6-oct-2026): the /map page, the map above the feed when
// a country is picked, and the map on a home's page. Zoom with buttons, pinch or the mouse wheel,
// drag on any device, street or satellite view, full screen, and a tap on a pin flies to the home.
// Loaded on demand so Leaflet never weighs on the first paint.
import { useEffect, useRef, useState } from "react";
import { useNavigate, useNavigationType } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { money } from "./api";
import { feedAll, niceTitle, type Row, type FeedParams } from "./extras";
import { t } from "./i18n";
import { thumb } from "@/lib/thumbs";
import { isHighRisk } from "./risksLogic";
import { isEs, tr } from "@/lib/lang";
import { Maximize2, Minimize2, Globe, Layers, LocateFixed } from "lucide-react";
import { MapList, MapEmpty } from "./round10";
import { factsLine, seenSlugs, savedSlugs, groupSize, groupSide, trimmedBox, tone, num, mergeBoxes } from "./mapLogic";
import "./round10.css";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
// Price colours (6-oct-2026): strong green = very cheap, light green around €50-60k, then soft red
// for €70-100k. Never a strong red, because every home here is still a good price.
const STOPS: [number, number[]][] = [[0, [11, 107, 52]], [30000, [22, 135, 63]], [45000, [63, 164, 90]], [55000, [124, 196, 122]], [65000, [185, 221, 154]], [72000, [246, 205, 190]], [85000, [242, 172, 156]], [100000, [236, 147, 132]]];
export function priceColor(p?: number | null) {
  const v = Math.max(0, Math.min(100000, p ?? 100000));
  let i = 0; while (i < STOPS.length - 2 && v > STOPS[i + 1][0]) i++;
  const [a, ca] = STOPS[i], [b, cb] = STOPS[i + 1];
  const f = b === a ? 0 : (v - a) / (b - a);
  const c = ca.map((x, k) => Math.round(x + (cb[k] - x) * f));
  const lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
  return { bg: `rgb(${c.join(",")})`, fg: lum > 0.6 ? "#1E2420" : "#fff" };
}
const short = (n?: number | null) => (n == null ? "" : n >= 999500 ? `€${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "")}M` : n >= 1000 ? `€${Math.round(n / 1000)}k` : `€${n}`);
const touch = typeof window !== "undefined" && ("ontouchstart" in window || navigator.maxTouchPoints > 0);

type Props = {
  params?: FeedParams;          // load the homes with these feed filters
  rows?: Row[];                 // or pass them already loaded
  focus?: string | null;        // slug to centre on and open
  around?: { lat: number; lng: number; zoom?: number }; // centre without a pin of its own
  embedded?: boolean;           // inside a page: wheel zoom only after a click
  openFocus?: boolean;          // open the focused home's card (off on the home's own page)
  className?: string;
  onCount?: (n: number) => void;
  hideRisky?: boolean;          // hide homes with a high noise or flood risk (the focused home always stays)
  list?: boolean;               // round 10: the list of the homes on screen (panel beside the map, sheet on a phone)
  onView?: (n: number) => void; // round 10: how many homes are inside the part of the map on screen
  onClear?: () => void;         // round 10: "Clear the filters" when no home matches
};

export default function HomesMap({ params, rows, focus, around, embedded = false, openFocus = true, className = "", onCount, hideRisky = false, list: withList = false, onView, onClear }: Props) {
  const es = isEs();
  // round 10: satellite view is remembered on the map page; what is on screen feeds the list; messages for "Near me"
  const sat0 = useState(() => { try { return !embedded && localStorage.getItem("rh-map-sat") === "1"; } catch { return false; } })[0];
  const [view, setView] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const hotHome = useRef<(slug: string | null) => void>(() => {});
  const me = useRef<L.CircleMarker | null>(null);
  useEffect(() => { if (!msg) return; const id = window.setTimeout(() => setMsg(""), 6000); return () => window.clearTimeout(id); }, [msg]);
  const wrap = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const bounds = useRef<L.LatLngBounds | null>(null);
  const [full, setFull] = useState(false);
  const [armed, setArmed] = useState(!embedded);
  const [data, setData] = useState<Row[] | null>(rows || null);
  const [nb, setNb] = useState(0);
  // 8-nov-2026: the risk toggle only redraws the pins; the view, the open card and the back-button restore stay.
  const hideRef = useRef(hideRisky);
  const redraw = useRef<(() => void) | null>(null);
  // 7-nov-2026 (Carlos: "si vuelvo atrás tras ver algo en el mapa debe volver al mapa donde estaba"): the
  // view is saved on every move; coming back with the browser's back button restores it instead of
  // re-fitting the map on Europe. Only the full map page (not maps embedded in other pages) does this.
  const navType = useNavigationType();
  const VIEW_KEY = "rh-map-view:" + JSON.stringify(params || {});
  const lastView = useRef<{ lat: number; lng: number; z: number } | null>(null);
  useEffect(() => () => { if (!embedded && lastView.current) try { sessionStorage.setItem(VIEW_KEY, JSON.stringify({ ...lastView.current, left: true, t: Date.now() })); } catch { /* private mode */ } }, [VIEW_KEY]);
  const restoreView = useRef<{ lat: number; lng: number; z: number } | null>((() => {
    if (embedded || navType !== "POP") return null;
    // Only after leaving the map inside the site (marked on unmount): a fresh visit or a reload also counts
    // as "POP" but leaves no mark, so it opens normally (or on ?focus=).
    try { const v = JSON.parse(sessionStorage.getItem(VIEW_KEY) || "null"); sessionStorage.removeItem(VIEW_KEY); return v && v.left && Number.isFinite(v.lat) && Date.now() - v.t < 3600e3 ? v : null; } catch { return null; }
  })());
  // Region buttons: the map opens on Europe (most homes), so homes elsewhere (Miami, Bali, Mexico...) get a
  // visible shortcut instead of hiding off-screen until someone presses "See all homes".
  const [regions, setRegions] = useState<{ k: string; label: string; n: number; med?: number | null; b: L.LatLngBounds }[]>([]);
  // 10-nov-2026 layout stability: the row of region buttons keeps its place while the homes load, so the map does not
  // jump down when the buttons arrive (it was the biggest layout shift on /map). It folds only if there is one region.
  const [regionsKnown, setRegionsKnown] = useState(false);
  const navigate = useNavigate();
  const openSlug = useRef<string | null>(null);
  const keepOpen = useRef(false);
  // Keep the open card fully inside the map, clear of the buttons on top and the zoom buttons below.
  const fitPopup = () => {
    const m = map.current; const pop = m && ((m as any)._popup as L.Popup | undefined);
    if (!m || !pop || !m.hasLayer(pop)) return;
    pop.update();
    const node = pop.getElement(); const box = el.current?.getBoundingClientRect(); if (!node || !box) return;
    const r = node.getBoundingClientRect();
    const tools = wrap.current?.querySelector(".hm-tools") as HTMLElement | null;
    const top = box.top + (tools ? tools.offsetTop + tools.offsetHeight + 8 : 12), left = box.left + 10, right = box.right - 10, bottom = box.bottom - 44 - (withList && window.innerWidth <= 900 ? 60 : 0); // keep the pin under the card visible too (and clear of the list sheet on a phone)
    let dx = 0, dy = 0;
    if (r.width > right - left) dx = r.left - left; else if (r.left < left) dx = r.left - left; else if (r.right > right) dx = r.right - right;
    if (r.top < top) dy = r.top - top; else if (r.bottom > bottom) dy = r.bottom - bottom;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) m.panBy([dx, dy], { animate: true, duration: 0.25 });
  };

  // Map, layers and controls: created once.
  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, {
      zoomControl: false, worldCopyJump: true, scrollWheelZoom: !embedded, dragging: !(embedded && touch), touchZoom: true,
      doubleClickZoom: true, tapTolerance: 18, zoomSnap: 0.5, minZoom: 2, maxZoom: 19,
    }).setView(around ? [around.lat, around.lng] : [44, 8], around?.zoom ?? 4);
    const street = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap", maxZoom: 19, updateWhenZooming: false }) /* one host (the one OpenStreetMap asks for): one connection, opened early from the HTML of /map (vite.config.ts) */;
    const sat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { attribution: "Imagery © Esri", maxZoom: 19, updateWhenZooming: false });
    // round 10: updateWhenZooming is off. A press on a pin flies through up to eight zoom levels and Leaflet asked for
    // the tiles of every level on the way, to throw most of them away. Now the tiles are asked for where the flight ends.
    // 15-nov-2026 speed: on /map the first view is replaced as soon as the homes arrive (fit to where they are), so
    // tiles asked for before that were thrown away (nine downloads) and the map was drawn twice. The street layer
    // now goes in with the first real view
    // (see place() below), or after 2.5 s if the homes are slow. A map that knows its centre shows tiles at once.
    const addTiles = () => { try { if (!m.hasLayer(street) && !m.hasLayer(sat)) (sat0 ? sat : street).addTo(m); } catch { /* the map was closed */ } };
    (m as any)._hmTiles = addTiles;
    if (around || focus) addTiles(); else setTimeout(addTiles, 2500);
    L.control.zoom({ position: "bottomright", zoomInTitle: es ? "Acercar" : "Zoom in", zoomOutTitle: es ? "Alejar" : "Zoom out" /* block 10: Spanish titles (t() is a no-op) */ }).addTo(m);
    if (!embedded) L.control.scale({ imperial: false, position: "bottomleft", maxWidth: 90 }).addTo(m); // round 10: how far is that, in km
    (m as any)._hmLayers = { street, sat };
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    // 21-nov-2026 (list 2 idea 59, keyboard audit): a card opened with Enter on a pin takes the focus (before, Tab went on
    // to the next pin and the card's link could not be reached), Escape closes it and puts the focus back on its pin,
    // and a group that zooms in when pressed hands the focus to the map instead of losing it.
    const kbPop = { on: false };
    const popFocus = () => {
      const a = (m as any)._popup?.getElement?.()?.querySelector("a[href]") as HTMLElement | null;
      const lost = !document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected;
      if (kbPop.on && a && a.isConnected && (lost || el.current?.contains(document.activeElement))) a.focus({ preventScroll: true });
    };
    // the flight to the pin redraws the pins and the card, which drops the focus: give it back to the card
    m.on("moveend zoomend", () => { if (kbPop.on && m.hasLayer((m as any)._popup)) setTimeout(popFocus, 0); });
    m.on("popupopen", (e: any) => {
      openSlug.current = (e.popup?._source as any)?._slug || null;
      // round 10: the pin of the open card stands out and comes to the front
      { const ic = (e.popup?._source as any)?.getElement?.() as HTMLElement | undefined; ic?.classList.add("r10-up"); ic?.firstElementChild?.classList.add("is-open"); wrap.current?.classList.add("r10-card-open"); }
      if (kbPop.on) setTimeout(popFocus, 0);
      // fitting the card redraws its content (Leaflet popup.update), which drops the focus too
      if (!e.popup._hmKb) { e.popup._hmKb = true; e.popup.on("contentupdate", () => { if (kbPop.on) setTimeout(popFocus, 0); }); }
      const img = e.popup.getElement()?.querySelector("img") as HTMLImageElement | null;
      if (img && !img.complete) img.addEventListener("load", () => setTimeout(fitPopup, 0), { once: true });
      setTimeout(fitPopup, 0);
    });
    m.on("popupclose", (e: any) => { { const ic = (e.popup?._source as any)?.getElement?.() as HTMLElement | undefined; ic?.classList.remove("r10-up"); ic?.firstElementChild?.classList.remove("is-open"); wrap.current?.classList.remove("r10-card-open"); } if (!keepOpen.current) setTimeout(() => { if (!m.hasLayer((m as any)._popup)) openSlug.current = null; }, 0); });
    const click = (e: Event) => {
      const a = (e.target as HTMLElement).closest("a[data-slug]") as HTMLAnchorElement | null;
      if (a) { e.preventDefault(); setFull(false); navigate(`/deal/${a.dataset.slug}`); }
    };
    el.current.addEventListener("click", click);
    const onKey = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement;
      if ((e.key === "Enter" || e.key === " ") && tgt.classList?.contains("leaflet-marker-icon")) kbPop.on = true;
      if (e.key === "Escape" && m.hasLayer((m as any)._popup)) {
        const src = ((m as any)._popup?._source as L.Marker | undefined)?.getElement?.();
        e.stopPropagation(); kbPop.on = false; m.closePopup();
        (src && src.isConnected ? src : el.current)?.focus({ preventScroll: true });
      }
    };
    const onPointer = () => { kbPop.on = false; };
    el.current.addEventListener("keydown", onKey);
    el.current.addEventListener("pointerdown", onPointer);
    const ro = new ResizeObserver(() => { const n = el.current; if (n && n.isConnected && n.offsetWidth) m.invalidateSize({ animate: false }); });
    ro.observe(el.current);
    return () => { ro.disconnect(); el.current?.removeEventListener("click", click); el.current?.removeEventListener("keydown", onKey); el.current?.removeEventListener("pointerdown", onPointer); try { m.off(); (m as any)._stop?.(); (m as any)._panAnim?.off?.(); } catch {} m.remove(); map.current = null; };
  }, []);

  // Wheel zoom inside a page only after the visitor clicks the map, so the page still scrolls.
  useEffect(() => {
    const m = map.current; if (!m) return;
    if (armed || full) m.scrollWheelZoom.enable(); else m.scrollWheelZoom.disable();
    // On a phone an embedded map moves with one finger only after a tap, so the page still scrolls.
    if (armed || full || !touch) m.dragging.enable(); else m.dragging.disable();
  }, [armed, full]);

  // Full screen: Esc closes it, the page behind does not scroll.
  useEffect(() => {
    document.documentElement.classList.toggle("hm-lock", full);
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setFull(false); };
    if (full) window.addEventListener("keydown", k);
    setTimeout(() => map.current?.invalidateSize(), 60);
    return () => { window.removeEventListener("keydown", k); document.documentElement.classList.remove("hm-lock"); };
  }, [full]);

  // Homes to show.
  useEffect(() => {
    if (rows) { setData(rows); return; }
    if (!params) return;
    let live = true;
    setData(null);
    feedAll(params).then((d) => { if (live) setData(d.rows || []); }).catch(() => live && setData([]));
    return () => { live = false; };
  }, [JSON.stringify(params), rows]);

  // Pins. Close pins are grouped into a round counter that zooms in when tapped, so a country never
  // turns into a pile of overlapping prices; at street level every home has its own price pin.
  const sat = useRef(sat0);
  const [isSat, setIsSat] = useState(sat0);
  useEffect(() => {
    const m = map.current, g = layer.current; if (!m || !g || !data) return;
    const all = data.filter((d) => d.lat != null && d.lng != null);
    const visible = () => (hideRef.current ? all.filter((d) => (focus && d.slug === focus) || !isHighRisk(d as any)) : all);
    let list = visible();
    onCount?.(list.length);
    const pts: L.LatLngExpression[] = list.map((d) => [d.lat!, d.lng!]);
    bounds.current = pts.length ? L.latLngBounds(pts) : null;
    setNb(pts.length);
    const REG: [string, string, (la: number, lo: number) => boolean][] = [
      ["eu", "Europe", (la, lo) => la > 27 && la < 72 && lo > -30 && lo < 45],
      ["am", "Americas", (_la, lo) => lo <= -30],
      ["as", "Asia & Pacific", (_la, lo) => lo >= 60],
      ["af", "Africa & Middle East", (la, lo) => lo > -30 && lo < 60 && !(la > 27 && la < 72 && lo < 45)],
    ];
    // 21-nov-2026 (list2 43): each region button also gives the median asking price of its homes on the map
    const med = (v: number[]) => { const a = v.filter((x) => x > 0).sort((x, y) => x - y); return a.length ? a[Math.floor((a.length - 1) / 2)] : null; };
    const regs = REG.map(([k, label, f]) => { const g = list.filter((d) => f(d.lat!, d.lng!)); return { k, label, n: g.length, med: med(g.map((d: any) => Number(d.price_eur) || 0)), b: L.latLngBounds(g.map((d) => [d.lat!, d.lng!] as L.LatLngExpression)) }; }).filter((r) => r.n > 0);
    setRegions(regs.length > 1 ? regs : []); setRegionsKnown(true);
    let focusedMk: L.Marker | null = null;
    // 12-oct-2026 (Carlos: "when you zoom, what opens no longer fits"). The card now sits above the pin
    // (not on top of it), is re-measured when its photo loads, is kept inside the map (clear of the
    // buttons) after every zoom or move, and stays open on the same home when the pins are redrawn.
    const small = () => (wrap.current?.clientWidth || 999) < 520;
    const popW = () => (small() ? 200 : 220);
    // round 10: the card says what the list cards say (score, bedrooms, size, price per m², a price drop), and its
    // photo keeps its place while it loads, so the card no longer grows after it opens
    const seen = seenSlugs();
    const saved = savedSlugs();
    const scoreOf = (d: Row) => Number((d as any).nota) || 0;
    const popHtml = (d: Row) => {
      const facts = factsLine(d as any, es), score = scoreOf(d), drop = Number((d as any).price_drop) > 0;
      return `<a data-slug="${esc(d.slug)}" href="/deal/${esc(d.slug)}" class="hm-pop r10-pop"><span class="r10-pop-img"><img src="${esc(thumb(d.image_urls?.[0]))}" onerror="this.onerror=null;this.src='${esc(d.image_urls?.[0] || "")}'" alt="" loading="eager" decoding="async">${score ? `<i class="r10-score ${tone(score)}" title="${es ? "Nota RealHunt sobre 100" : "RealHunt score out of 100"}">${score}</i>` : ""}${seen.has(d.slug) ? `<u>${es ? "Vista" : "Seen"}</u>` : ""}</span><b>${esc(money(d.price_eur))}${drop ? `<mark>${es ? "Ha bajado" : "Price dropped"}</mark>` : ""}</b>${facts ? `<small class="r10-pop-facts">${esc(facts)}</small>` : ""}<span>${esc(niceTitle(d))}</span><small>${esc(d.location_name || "")}</small><em>${esc(t("Open this home"))} →</em></a>`;
    };
    const popOpts = () => ({ maxWidth: popW() + 20, minWidth: popW(), autoPan: false, closeButton: true, className: "hm-popup" } as L.PopupOptions);
    const pinFor = (d: Row) => {
      const isF = !!focus && d.slug === focus;
      const icon = L.divIcon({ className: "hm-pin-wrap", html: `<span class="hm-pin${isF ? " is-focus" : ""}${seen.has(d.slug) ? " is-seen" : ""}${saved.has(d.slug) ? " is-saved" : ""}${scoreOf(d) >= 90 ? " is-top" : ""}" style="--pc:${priceColor(d.price_eur).bg};--pf:${priceColor(d.price_eur).fg}">${esc(short(d.price_eur))}</span>`, iconSize: [0, 0], popupAnchor: [0, isF ? -38 : -32] });
      const mk = L.marker([d.lat!, d.lng!], { icon, zIndexOffset: isF ? 1000 : 0, riseOnHover: true, keyboard: true, title: [money(d.price_eur), scoreOf(d) > 0 ? (es ? "nota " : "score ") + scoreOf(d) : "", factsLine(d as any, es), d.location_name || ""].filter(Boolean).join(" · ") + (seen.has(d.slug) ? (es ? " · ya la has visto" : " · you have seen it") : "") + (saved.has(d.slug) ? (es ? " · guardada" : " · saved") : "") });
      (mk as any)._slug = d.slug;
      mk.bindPopup(popHtml(d), popOpts());
      // Tap a pin: fly in so you can see exactly where it is; the card is fitted once the flight ends.
      mk.on("click", () => { const z = Math.max(m.getZoom(), 12); const h = m.getSize().y; const up = Math.min(140, h * 0.3); const c = m.unproject(m.project([d.lat!, d.lng!], z).subtract([0, up]), z); if (z !== m.getZoom() || m.getCenter().distanceTo(c) > 50) m.flyTo(c, z, { duration: 0.6 }); else fitPopup(); });
      if (isF) focusedMk = mk;
      return mk;
    };
    // Several homes on the same spot (pins show the village, not the house): one pin that opens a list.
    const listFor = (grp: Row[], at?: L.LatLng) => {
      const from = Math.min(...grp.map((d) => d.price_eur || 0));
      const icon = L.divIcon({ className: "hm-pin-wrap", html: `<span class="hm-cl is-list${groupSize(grp.length)}" style="--pc:${priceColor(from).bg};--pf:${priceColor(from).fg}"><b>${num(grp.length, es)}</b><small>${esc(t("from"))} ${esc(short(from))}</small></span>`, iconSize: [0, 0], popupAnchor: [0, -26] });
      const mk = L.marker(at || [grp[0].lat!, grp[0].lng!], { icon, title: es ? `${num(grp.length, es)} casas en el mismo punto, desde ${money(from)}. Pulsa para ver la lista` : `${num(grp.length, es)} homes on the same spot, from ${money(from)}. Press for the list` });
      (mk as any)._slugs = grp.map((d) => d.slug);
      (mk as any)._slug = "list:" + grp.map((d) => d.slug).sort().join(",");
      const items = [...grp].sort((a, b) => (a.price_eur || 0) - (b.price_eur || 0)).slice(0, 12)
        .map((d) => `<a data-slug="${esc(d.slug)}" href="/deal/${esc(d.slug)}" class="hm-li"><img src="${esc(thumb(d.image_urls?.[0]))}" onerror="this.onerror=null;this.src='${esc(d.image_urls?.[0] || "")}'" alt="" loading="lazy" decoding="async"><span><b>${esc(money(d.price_eur))}</b>${factsLine(d as any, es) ? `<i>${esc(factsLine(d as any, es))}</i>` : ""}<small>${esc(niceTitle(d))}</small></span></a>`).join("")
        + (grp.length > 12 ? `<p class="r10-li-more">${es ? `y ${grp.length - 12} más aquí: acerca el mapa` : `and ${grp.length - 12} more here: zoom in`}</p>` : "");
      mk.bindPopup(`<div class="hm-list"><p>${esc(grp[0].location_name || "")} · ${es ? `${grp.length} casas, la más barata primero` : `${grp.length} homes, cheapest first`}</p>${items}</div>`, { ...popOpts(), maxWidth: popW() + 40, minWidth: popW() + 20 });
      return mk;
    };
    let drawnBox: L.LatLngBounds | null = null;
    const draw = () => {
      const open = openSlug.current;
      const hadFocus = !!el.current && el.current.contains(document.activeElement) && (document.activeElement as HTMLElement).classList.contains("leaflet-marker-icon");
      g.clearLayers(); focusedMk = null;
      if (hadFocus && !el.current!.contains(document.activeElement)) el.current!.focus({ preventScroll: true });
      const cell = 66, cells = new Map<string, Row[]>(), deep = m.getZoom() >= 13;
      // round 10: only the homes on screen or within one screen of it are drawn. Before, every home in the world got
      // its pin at street level (about 900 markers and a merge scan of 900 x 900) and the page froze for 10 seconds.
      // A move that leaves this box draws again (onMove below).
      const box = m.getBounds().pad(1); drawnBox = box;
      for (const d of list) {
        if (focus && d.slug === focus) { g.addLayer(pinFor(d)); continue; }
        if (!box.contains([d.lat!, d.lng!])) continue;
        const p = m.latLngToLayerPoint([d.lat!, d.lng!]);
        const k = deep ? `${d.lat!.toFixed(4)}:${d.lng!.toFixed(4)}` : `${Math.floor(p.x / cell)}:${Math.floor(p.y / cell)}`;
        (cells.get(k) || cells.set(k, []).get(k)!).push(d);
      }
      // 30-oct-2026: neighbouring groups used to be drawn on top of each other (a "141" bubble hidden
      // under a "102" one). Groups whose pins or bubbles would overlap on screen are merged until none do.
      // 7-nov-2026 (Carlos, phone screenshot of Aventura): prices overlapped at street level, where groups
      // were never merged, and the box sizes were guessed too small for "233.000 €" / "desde 246.000 €".
      // Sizes come from the label length; a price pin sits above its point, a group is centred on it.
      // Round 10: the merge is in mapLogic.ts (measured once per label, no restart after each merge), and a group
      // takes the room of its size (see groupSide).
      // On a Spanish page "€140k" is shown as "140.000 €": the label is measured as it will be read, or prices overlap.
      const charW = touch ? 7.8 : 7.4, fromLen = t("from").length + 1, lab = (p?: number | null) => (es ? tr(short(p)) : short(p)).length;
      const groups = mergeBoxes<Row>([...cells.values()].map((rows) => {
        let x = 0, y = 0;
        for (const d of rows) { const q = m.latLngToLayerPoint([d.lat!, d.lng!]); x += q.x; y += q.y; }
        return { rows, x: x / rows.length, y: y / rows.length };
      }), (rows) => {
        if (rows.length === 1) return [22 + charW * (lab(rows[0].price_eur) + (seen.has(rows[0].slug) || saved.has(rows[0].slug) ? 1.6 : 0)), 30, -17];
        let from = Infinity; for (const d of rows) from = Math.min(from, d.price_eur || 0);
        const side = groupSide(rows.length);
        return [Math.max(side, 24 + 6.4 * (fromLen + lab(from))), side, 0];
      });
      let reopened: L.Marker | null = null;
      groups.forEach((gp) => {
        const grp = gp.rows;
        if (grp.length === 1) { const mk = pinFor(grp[0]); g.addLayer(mk); if (open && (mk as any)._slug === open) reopened = mk; return; }
        const b = L.latLngBounds(grp.map((d) => [d.lat!, d.lng!] as L.LatLngExpression));
        const same = b.getNorthEast().distanceTo(b.getSouthWest()) < 30;
        if (same || deep) { const mk = listFor(grp, m.layerPointToLatLng(L.point(gp.x, gp.y))); g.addLayer(mk); if (open && ((mk as any)._slug === open || grp.some((d) => d.slug === open))) reopened = mk; return; }
        const from = Math.min(...grp.map((d) => d.price_eur || 0));
        const icon = L.divIcon({ className: "hm-pin-wrap", html: `<span class="hm-cl${groupSize(grp.length)}" style="--pc:${priceColor(from).bg};--pf:${priceColor(from).fg}"><b>${num(grp.length, es)}</b><small>${esc(t("from"))} ${esc(short(from))}</small></span>`, iconSize: [0, 0] });
        const c = L.marker(m.layerPointToLatLng(L.point(gp.x, gp.y)), { icon, title: es ? `${num(grp.length, es)} casas, desde ${money(from)}. Pulsa para acercar el mapa` : `${num(grp.length, es)} homes, from ${money(from)}. Press to zoom in` });
        (c as any)._slugs = grp.map((d) => d.slug);
        const zoomIn = () => { const z = m.getBoundsZoom(b, false, L.point(60, 60)); if (z > m.getZoom()) m.flyToBounds(b, { padding: [60, 60], maxZoom: 15, duration: 0.6 }); else m.flyTo(b.getCenter(), Math.min(m.getZoom() + 3, 16), { duration: 0.6 }); };
        c.on("click", zoomIn);
        // idea 59: Leaflet only reacts to Enter on markers with a card; a group that zooms in needs its own
        c.on("keypress", (e: any) => { const k = e.originalEvent?.key; if (k === "Enter" || k === " ") { e.originalEvent.preventDefault(); zoomIn(); } });
        g.addLayer(c);
      });
      if (reopened) { keepOpen.current = true; (reopened as L.Marker).openPopup(); keepOpen.current = false; fitPopup(); }
      else if (open && !m.hasLayer((m as any)._popup)) openSlug.current = null;
    };
    // round 10: the homes inside the part of the map on screen (the list beside the map and the count above it)
    const seeView = () => { try { const b = m.getBounds(); const v = list.filter((d) => b.contains([d.lat!, d.lng!])); setView(v); onView?.(v.length); } catch { /* the map was closed */ } };
    redraw.current = () => { list = visible(); onCount?.(list.length); draw(); seeView(); };
    // the pin (or the group that holds it) of the list row under the mouse stands out
    hotHome.current = (slug) => { g.eachLayer((l: any) => { const ic = l.getElement?.() as HTMLElement | null; const e = ic?.firstElementChild as HTMLElement | null; if (!ic || !e) return; const on = !!slug && (l._slug === slug || (l._slugs || []).includes(slug)); if (on !== e.classList.contains("is-hot")) { e.classList.toggle("is-hot", on); ic.classList.toggle("r10-up", on || e.classList.contains("is-open")); } }); };
    m.on("zoomend", draw);
    // a move that leaves the box that was drawn needs the pins of the new place
    const onMove = () => { if (drawnBox && !drawnBox.contains(m.getBounds())) draw(); else fitPopup(); };
    m.on("moveend", onMove);
    const place = () => {
      m.invalidateSize();
      const f = list.find((d) => focus && d.slug === focus);
      const rv = restoreView.current;
      if (rv) m.setView([rv.lat, rv.lng], rv.z, { animate: false });
      else if (f) m.setView([f.lat!, f.lng!], around?.zoom ?? 11);
      else if (around) m.setView([around.lat, around.lng], around.zoom ?? 11);
      else if (bounds.current) {
        // Most homes are in Europe: open on the region that holds most of them instead of a whole-world
        // view where every country is one overlapping bubble ("See all homes" still shows everything).
        const eu = list.filter((d) => d.lat! > 27 && d.lat! < 72 && d.lng! > -30 && d.lng! < 45);
        const euBox = trimmedBox(eu.map((d) => ({ lat: d.lat!, lng: d.lng! }))); // round 10: the middle 96% of them, so a few islands do not push the first view out to sea
        const b0 = eu.length >= Math.max(5, list.length * 0.6) && eu.length < list.length && euBox ? L.latLngBounds(euBox) : bounds.current;
        // the first view goes straight to its place (no animation): the tiles are asked for once, at the final zoom
        const tl0 = (m as any)._hmLayers; const shown = !!tl0 && (m.hasLayer(tl0.street) || m.hasLayer(tl0.sat));
        m.fitBounds(b0, { padding: [30, 30], maxZoom: 10, animate: shown });
      }
      (m as any)._hmTiles?.();
      draw();
      if (focusedMk && openFocus) { (focusedMk as L.Marker).openPopup(); fitPopup(); }
    };
    place(); const tm = setTimeout(() => { place(); restoreView.current = null; }, 250);
    const save = () => { if (embedded) return; try { const c = m.getCenter(); lastView.current = { lat: c.lat, lng: c.lng, z: m.getZoom() }; } catch { /* private mode */ } };
    m.on("moveend", save);
    m.on("moveend", seeView); const tv = setTimeout(seeView, 400);
    return () => { clearTimeout(tv); m.off("moveend", seeView); clearTimeout(tm); redraw.current = null; m.off("zoomend", draw); m.off("moveend", onMove); m.off("moveend", save); };
  }, [data, focus]);

  useEffect(() => { if (hideRef.current === hideRisky) return; hideRef.current = hideRisky; redraw.current?.(); }, [hideRisky]);

  // Street or satellite.
  const toggleSat = () => {
    const m = map.current; if (!m) return;
    const tl = (m as any)._hmLayers as { street: L.TileLayer; sat: L.TileLayer };
    sat.current = !sat.current; setIsSat(sat.current);
    if (!embedded) try { localStorage.setItem("rh-map-sat", sat.current ? "1" : "0"); } catch { /* storage blocked */ }
    if (sat.current) { m.removeLayer(tl.street); tl.sat.addTo(m); } else { m.removeLayer(tl.sat); tl.street.addTo(m); }
  };

  const fitRegion = (b: L.LatLngBounds) => { const m = map.current; if (m) m.flyToBounds(b, { padding: [30, 30], maxZoom: 11, duration: 0.6 }); };
  const fitAll = () => { const m = map.current; if (m && bounds.current) m.flyToBounds(bounds.current, { padding: [30, 30], maxZoom: 10, duration: 0.6 }); };
  // round 10: "Near me" says what it is doing, marks where you are with a blue dot and says so when it cannot
  const myPlace = () => {
    if (!navigator.geolocation) return;
    setMsg(es ? "Buscando dónde estás…" : "Finding where you are…");
    navigator.geolocation.getCurrentPosition((p) => {
      const m = map.current; if (!m) return;
      const ll: [number, number] = [p.coords.latitude, p.coords.longitude];
      try { me.current?.remove(); me.current = L.circleMarker(ll, { radius: 8, color: "#fff", weight: 3, fillColor: "#1A73E8", fillOpacity: 1, interactive: false }).addTo(m); } catch { /* ignore */ }
      setMsg(es ? "El punto azul eres tú" : "The blue dot is you");
      m.flyTo(ll, 9, { duration: 0.8 });
    }, () => setMsg(es ? "No hemos podido saber dónde estás. Mira el permiso de ubicación del navegador." : "We could not find where you are. Check the location permission of your browser."), { timeout: 8000 });
  };

  return (
    <>
    {(regions.length > 1 || !regionsKnown) && !embedded && <div className="hm-regions" role="group" aria-label={t("Go to a region")}>
      {regions.length > 1 && <span>{t("Go to")}</span>}
      {regions.map((r) => <button key={r.k} type="button" onClick={() => fitRegion(r.b)} title={r.med ? `${t("Median price")} ${money(r.med)}` : undefined}>{t(r.label)} <b>{r.n}</b>{r.med ? <small className="hm-reg-med">{t("median")} {money(r.med)}</small> : null}</button>)}
    </div>}
    <div className={(withList ? "r10-split" : "r10-solo") + (full ? " is-full-in" : "")}>
    <div ref={wrap} className={`hm ${full ? "is-full" : ""} ${embedded ? "is-embedded" : ""} ${className}`} onClick={() => !armed && setArmed(true)}>
      <div ref={el} className="hm-map" role="region" aria-label={t("Map of homes")} />
      <div className="hm-tools r10-tools">
        <button type="button" onClick={(e) => { e.stopPropagation(); setFull(!full); }} aria-pressed={full}>{full ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}<span>{full ? t("Close map") : t("Full screen")}</span></button>
        {nb > 1 && <button type="button" onClick={(e) => { e.stopPropagation(); fitAll(); }} title={t("See all homes")}><Globe size={15} aria-hidden="true" /><span>{t("See all homes")}</span></button>}
        <button type="button" onClick={(e) => { e.stopPropagation(); toggleSat(); }} aria-pressed={isSat} title={isSat ? t("Map view") : t("Satellite")}><Layers size={15} aria-hidden="true" /><span>{isSat ? t("Map view") : t("Satellite")}</span></button>
        {"geolocation" in navigator && <button type="button" onClick={(e) => { e.stopPropagation(); myPlace(); }} title={t("Near me")}><LocateFixed size={15} aria-hidden="true" /><span>{t("Near me")}</span></button>}
      </div>
      {msg && <div className="r10-msg" role="status">{msg}</div>}
      {data !== null && nb === 0 && !focus && <MapEmpty onClear={onClear} />}
      <div className="hm-legend" aria-hidden="true"><em>{es ? "Precio" : "Price"}</em><i /><span><b>€20k</b><b>€60k</b><b>€100k+</b></span><small className="r10-key"><u /> {es ? "nota 90 o más" : "score 90 or more"}</small></div>
      {data === null && <div className="hm-loading">{t("Loading map…")}</div>}
      {embedded && !armed && !full && <div className="hm-hint">{touch ? t("Tap the map to move it · pinch to zoom") : t("Click the map to zoom with the mouse wheel")}</div>}
    </div>
    {withList && data !== null && nb > 0 && <MapList rows={view as any} total={nb} onHot={(sl) => hotHome.current(sl)} />}
    </div>
    </>
  );
}
