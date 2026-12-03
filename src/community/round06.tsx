// Round 6 (29-nov-2026): videos. A play button on the photos of a home and a row of quick tours on the home page.
// What plays: the listing's real video when the home has one, otherwise a short tour of the listing's own photos
// (see tour.ts). The player is a separate file that is only downloaded after the first tap.
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Play, ChevronLeft, ChevronRight } from "lucide-react";
import { isEs } from "@/lib/lang";
import { thumb, onThumbError } from "@/lib/thumbs";
import { money } from "./api";
import { realVideo, hasTour, tourSeconds, tourRow } from "./tour";
import { NearThumb } from "./thumbimg";

const loadPlayer = () => import("./round06player");
const Player = lazy(() => loadPlayer().then((m) => ({ default: m.TourPlayer })));

function note(name: string, where: string) {
  try { if (localStorage.getItem("rh_consent") !== "all") return; const g = (window as any).gtag; if (typeof g === "function") g("event", name, { section: where }); } catch { /* analytics never breaks the page */ }
}
const place = (d: any) => String(d.location_name || d.country || "").split(",")[0].trim();

/** The pill over the photos of a home: "Play video" when the listing has a real one, "Photo tour · 13 s" otherwise.
 *  /deal/<slug>?tour=1 opens it straight away (the link the player shares). */
export function TourPlay({ deal }: { deal: any }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const video = realVideo(deal);
  const can = !!video || hasTour(deal);
  useEffect(() => {
    if (!can) return;
    try { if (new URLSearchParams(window.location.search).get("tour") === "1") setOpen(true); } catch { /* ignore */ }
  }, [deal?.slug, can]);
  if (!can) return null;
  const es = isEs();
  const secs = tourSeconds(deal);
  const label = video ? (es ? "Ver el vídeo" : "Play video") : (es ? "Tour de fotos" : "Photo tour");
  return (
    <>
      <button ref={btn} type="button" className={"r6-play" + (video ? " is-video" : "")} onPointerEnter={() => { void loadPlayer(); }} onFocus={() => { void loadPlayer(); }}
        onClick={() => { setOpen(true); note("tour_open", video ? "detail_video" : "detail_photos"); }}
        aria-label={video ? (es ? "Ver el vídeo del anuncio" : "Play the listing's video") : (es ? `Ver el tour de fotos, ${secs} segundos` : `Play the photo tour, ${secs} seconds`)}>
        <span className="r6-play-ic" aria-hidden="true"><Play size={15} fill="currentColor" strokeWidth={0} /></span>
        <span className="r6-play-t" translate="no">{label}</span>
        {!video && <span className="r6-play-s" translate="no">{secs} s</span>}
      </button>
      {open && <Suspense fallback={<div className="r6-veil" role="status" aria-label={es ? "Cargando" : "Loading"}><i /></div>}>
        <Player list={[deal]} start={0} from="detail" onClose={() => { setOpen(false); btn.current?.focus(); }} />
      </Suspense>}
    </>
  );
}

/** Home page: a row of homes you can watch without leaving the list. Real videos first; the rest are the homes with
 *  most photos. Nothing is downloaded for the player until a tile is tapped; the tiles reuse the small card photos. */
export function TourRow({ rows }: { rows: any[] }) {
  const list = tourRow(rows || []);
  const [open, setOpen] = useState<number | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLElement | null>(null);
  const [edge, setEdge] = useState<[boolean, boolean]>([true, false]);
  const measure = () => { const el = track.current; if (!el) return; setEdge([el.scrollLeft < 8, el.scrollLeft + el.clientWidth > el.scrollWidth - 8]); };
  useEffect(() => { const f = requestAnimationFrame(measure); return () => cancelAnimationFrame(f); }, [list.length]); // next frame: no forced layout while React commits (round 36)
  if (list.length < 4) return null;
  const es = isEs();
  const videos = list.filter((d) => realVideo(d)).length;
  const slide = (dir: number) => { const el = track.current; if (!el) return; let calm = false; try { calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { /* ignore */ } el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: calm ? "auto" : "smooth" }); };
  return (
    <section className="r6-row" aria-labelledby="r6-row-h">
      <header className="r6-row-head">
        <div>
          <h2 id="r6-row-h">{es ? "Mira la casa en 20 segundos" : "See a home in 20 seconds"}</h2>
          <p>{videos > 0
            ? (es ? "El vídeo real del anuncio cuando lo hay, y si no un tour con sus propias fotos." : "The listing's real video when there is one, otherwise a tour of its own photos.")
            : (es ? "Un tour corto hecho con las fotos del propio anuncio. Sin salir de la lista." : "A short tour made from each listing's own photos. No need to leave the list.")}</p>
        </div>
        <div className="r6-row-nav" aria-hidden="true">
          <button type="button" tabIndex={-1} disabled={edge[0]} onClick={() => slide(-1)}><ChevronLeft size={18} /></button>
          <button type="button" tabIndex={-1} disabled={edge[1]} onClick={() => slide(1)}><ChevronRight size={18} /></button>
        </div>
      </header>
      <div className="r6-row-track" ref={track} onScroll={measure}>
        {list.map((d, n) => {
          const v = realVideo(d);
          const img = d.image_urls?.[0];
          const secs = tourSeconds(d);
          const name = `${place(d)}, ${money(d.price_eur)}`;
          return (
            <button key={d.id || d.slug} type="button" className="r6-tile" onPointerEnter={() => { void loadPlayer(); }}
              onClick={(e) => { last.current = e.currentTarget; setOpen(n); note("tour_open", v ? "home_video" : "home_photos"); }}
              >
              {/* round 42: the name is the visible text with what the button does in front (axe label-content-name-mismatch) */}
              <span className="sr-only">{v ? (es ? "Ver el vídeo: " : "Play the video: ") : (es ? "Ver el tour de fotos: " : "Play the photo tour: ")}</span>
              {img ? <NearThumb src={img} now={n < 3} /> : null}
              <span className="r6-tile-top">
                <span className={"r6-tile-kind" + (v ? " is-video" : "")} translate="no">{v ? (es ? "Vídeo" : "Video") : `${secs} s`}</span>
              </span>
              <span className="r6-tile-play" aria-hidden="true"><Play size={18} fill="currentColor" strokeWidth={0} /></span>
              <span className="r6-tile-cap">
                <b>{money(d.price_eur)}</b>
                <small>{place(d)}</small>
              </span>
            </button>
          );
        })}
      </div>
      {open !== null && <Suspense fallback={<div className="r6-veil" role="status" aria-label={es ? "Cargando" : "Loading"}><i /></div>}>
        <Player list={list} start={open} from="home" onClose={() => { setOpen(null); last.current?.focus(); }} />
      </Suspense>}
    </section>
  );
}
