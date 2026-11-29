// Round 6 (29-nov-2026): the player. Downloaded only after a visitor taps a play button (round06.tsx).
// Two modes:
//   video   the listing's real video: its own file in a <video>, or its own YouTube / Vimeo video in their privacy
//           embed. The third-party frame is created here, after the tap, never before.
//   photos  a tour of the listing's own photos, like a story: one bar per photo, tap right for the next one, tap
//           left to go back, hold to pause. It is called a photo tour, never a video.
// No sound, no autoplay before a tap, and with "reduce motion" the photos do not move or advance by themselves.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { X, Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Share2, Check, ArrowRight, Images, Film, ExternalLink } from "lucide-react";
import { isEs } from "@/lib/lang";
import { thumb, onThumbError } from "@/lib/thumbs";
import { money } from "./api";
import { realVideo, tourPhotos, hasTour, TOUR_PER } from "./tour";
import "./round06player.css";

type Props = { list: any[]; start: number; from: "home" | "detail"; onClose: () => void };
const calmNow = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; } };
const where = (d: any) => (d.location_name && d.country && !String(d.location_name).includes(d.country) ? `${d.location_name}, ${d.country}` : d.location_name || d.country || "");

export function TourPlayer({ list, start, from, onClose }: Props) {
  const es = isEs();
  const [di, setDi] = useState(Math.max(0, Math.min(start, list.length - 1)));
  const deal = list[di];
  const video = useMemo(() => realVideo(deal), [deal]);
  const photos = useMemo(() => tourPhotos(deal), [deal]);
  const canPhotos = hasTour(deal);
  const [mode, setMode] = useState<"video" | "photos">(video ? "video" : "photos");
  const [videoFailed, setVideoFailed] = useState(false);
  const [pi, setPi] = useState(0);
  const [under, setUnder] = useState("");
  const [ready, setReady] = useState(false);
  const [calm] = useState(calmNow);
  const [paused, setPaused] = useState(calm);
  const [held, setHeld] = useState(false);
  const [ended, setEnded] = useState(false);
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const press = useRef<{ t: number; timer: number; held: boolean } | null>(null);

  // a new home in the list: start from its first photo, or from its video
  useEffect(() => { setMode(realVideo(deal) ? "video" : "photos"); setVideoFailed(false); setPi(0); setUnder(""); setReady(false); setEnded(false); setPaused(calm); }, [di]);

  const total = photos.length;
  const goto = useCallback((n: number) => {
    if (n < 0) n = 0;
    if (n >= total) { setEnded(true); setPaused(true); return; }
    if (ended) setPaused(calm); // going back from the end card plays again
    if (n === pi && !ended) return;
    setUnder(photos[pi] || ""); setReady(false); setEnded(false); setPi(n);
  }, [photos, pi, total, ended, calm]);
  const next = useCallback(() => goto(pi + 1), [goto, pi]);
  const prev = useCallback(() => goto(pi - 1), [goto, pi]);
  const again = () => { setUnder(""); setReady(false); setEnded(false); setPi(0); setPaused(false); };

  // the next photo is asked for while this one is on screen, so the change is instant
  useEffect(() => { if (mode !== "photos") return; const u = photos[pi + 1]; if (u) { const i = new Image(); i.decoding = "async"; i.src = u; } }, [mode, pi, photos]);
  // a photo that never arrives must not block the tour
  useEffect(() => {
    if (mode !== "photos" || ready || ended) return;
    const id = window.setTimeout(() => setReady(true), 6000);
    return () => window.clearTimeout(id);
  }, [mode, pi, di, ready, ended]);

  // the page behind does not scroll, the tab going to the background pauses the tour, the keyboard works
  useEffect(() => {
    const root = document.documentElement;
    const old = root.style.overflow; root.style.overflow = "hidden";
    closeBtn.current?.focus();
    const vis = () => { if (document.hidden) setPaused(true); };
    document.addEventListener("visibilitychange", vis);
    return () => { root.style.overflow = old; document.removeEventListener("visibilitychange", vis); };
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key === "Tab") { // keep the keyboard inside the player
        const f = Array.from(box.current?.querySelectorAll<HTMLElement>("button:not([disabled]):not([tabindex='-1']), a[href], video[controls], iframe") || []).filter((el) => el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1], at = document.activeElement;
        if (e.shiftKey && (at === first || !box.current?.contains(at))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
        return;
      }
      if (mode !== "photos") return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === "ArrowRight") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
      else if (e.key === " " && tag !== "BUTTON" && tag !== "A") { e.preventDefault(); if (ended) again(); else setPaused((p) => !p); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [mode, next, prev, ended, onClose]);

  // phone: a short tap on the right half goes on, on the left third goes back; a long press holds the photo
  const down = () => { const p = { t: Date.now(), timer: 0, held: false }; p.timer = window.setTimeout(() => { p.held = true; setHeld(true); }, 230); press.current = p; };
  const up = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = press.current; press.current = null; if (!p) return;
    window.clearTimeout(p.timer);
    if (p.held) { setHeld(false); return; }
    const r = e.currentTarget.getBoundingClientRect();
    if (ended) return;
    if (e.clientX - r.left < r.width * 0.32) prev(); else next();
  };
  const cancel = () => { const p = press.current; press.current = null; if (p) { window.clearTimeout(p.timer); if (p.held) setHeld(false); } };

  const share = async () => {
    const url = `${window.location.origin}/deal/${encodeURIComponent(deal.slug)}?tour=1`;
    const title = String(deal.title || "");
    try {
      const nav: any = navigator;
      if (nav.share && /Mobi|Android|iPhone|iPad/i.test(nav.userAgent || "")) { await nav.share({ title, url }); return; }
      await nav.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 2200);
    } catch { /* closed the share sheet, or the clipboard is blocked */ }
  };

  const title = String((es && deal.title_es) || deal.title || "").replace(/\s+/g, " ").trim();
  const facts = [deal.sqm ? `${deal.sqm} m²` : "", deal.bedrooms ? (es ? `${deal.bedrooms} hab.` : `${deal.bedrooms} ${deal.bedrooms === 1 ? "bed" : "beds"}`) : ""].filter(Boolean).join(" · ");
  const running = mode === "photos" && !paused && !held && !ended && ready;
  const showVideo = mode === "video" && video && !videoFailed;
  const nextDeal = list[di + 1];
  const src = photos[pi];
  const kind = showVideo ? (es ? "Vídeo del anuncio" : "Video from the listing") : (es ? "Tour de fotos" : "Photo tour");
  const kindNote = showVideo ? "" : (es ? "con las fotos del propio anuncio" : "the listing's own photos");

  // drawn at the top of the app (not inside the gallery or the row that opened it), so no style of theirs reaches it
  const host = (typeof document !== "undefined" && (document.querySelector(".hunt") as HTMLElement | null)) || document.body;
  return createPortal(
    <div className={"r6p" + (showVideo ? " is-video" : " is-photos") + (calm ? " is-calm" : "")} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="r6p-box" ref={box} role="dialog" aria-modal="true" aria-label={`${kind}: ${title}`}>
        <div className="r6p-stage">
          {!showVideo && src && <span className="r6p-blur" style={{ backgroundImage: `url("${thumb(src)}")` }} aria-hidden="true" />}
          {showVideo && video ? (
            video.kind === "file"
              ? <video className="r6p-video" src={video.src} poster={photos[0] || deal.image_urls?.[0]} controls autoPlay playsInline preload="metadata" onError={() => setVideoFailed(true)} aria-label={es ? `Vídeo del anuncio: ${title}` : `Video from the listing: ${title}`} />
              : <iframe className="r6p-video is-frame" src={video.src} title={es ? `Vídeo del anuncio: ${title}` : `Video from the listing: ${title}`} allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" loading="eager" />
          ) : (
            <>
              <div className="r6p-pic" onPointerDown={down} onPointerUp={up} onPointerLeave={cancel} onPointerCancel={cancel} onContextMenu={(e) => e.preventDefault()}>
                {under && <img className="r6p-under" src={under} alt="" aria-hidden="true" draggable={false} />}
                {src && <img key={`${di}-${pi}`} className={"r6p-photo kb" + (pi % 4) + (ready ? " is-in" : "")} style={{ animationPlayState: running ? "running" : "paused" }} src={src} alt={es ? `${title}, foto ${pi + 1} de ${total}` : `${title}, photo ${pi + 1} of ${total}`} draggable={false} decoding="async"
                  onLoad={() => setReady(true)} onError={() => { if (pi + 1 < total) next(); else setReady(true); }} />}
                {!ready && !ended && <span className="r6p-wait" aria-hidden="true" />}
                {held && <span className="r6p-held">{es ? "En pausa" : "Paused"}</span>}
              </div>
              <div className="r6p-bars" aria-hidden="true">
                {photos.map((_, n) => <span key={`${di}-${n}`} className={n < pi || ended ? "is-done" : n === pi ? "is-now" : ""}>
                  {n === pi && !ended && <i key={`${di}-${pi}`} style={{ animationDuration: `${TOUR_PER}s`, animationPlayState: running ? "running" : "paused" }} onAnimationEnd={next} />}
                </span>)}
              </div>
              {total > 1 && !ended && <>
                <button type="button" className="r6p-arrow is-prev" onClick={prev} disabled={pi === 0} aria-label={es ? "Foto anterior" : "Previous photo"}><ChevronLeft size={22} /></button>
                <button type="button" className="r6p-arrow is-next" onClick={next} aria-label={es ? "Foto siguiente" : "Next photo"}><ChevronRight size={22} /></button>
              </>}
              {ended && (
                <div className="r6p-end">
                  <p>{es ? "Eso es todo lo que enseña el tour." : "That is the whole tour."}</p>
                  <button type="button" className="r6p-btn is-light" onClick={again}><RotateCcw size={17} aria-hidden="true" /> {es ? "Verlo otra vez" : "Watch again"}</button>
                  {nextDeal && <button type="button" className="r6p-btn is-ghost" onClick={() => setDi(di + 1)}>
                    <span>{es ? "Siguiente casa" : "Next home"}: <b>{String(nextDeal.location_name || nextDeal.country || "").split(",")[0]}, {money(nextDeal.price_eur)}</b></span> <ArrowRight size={17} aria-hidden="true" />
                  </button>}
                </div>
              )}
            </>
          )}
          <div className="r6p-top">
            <span className="r6p-kind" translate="no">{showVideo ? <Film size={14} aria-hidden="true" /> : <Images size={14} aria-hidden="true" />}<b>{kind}</b>{kindNote && <small>{kindNote}</small>}</span>
            <button ref={closeBtn} type="button" className="r6p-x" onClick={onClose} aria-label={es ? "Cerrar" : "Close"}><X size={20} /></button>
          </div>
        </div>
        <div className="r6p-cap">
          {mode === "video" && videoFailed && <p className="r6p-note" role="status">{es ? "El vídeo no se ha podido cargar. Aquí tienes las fotos del anuncio." : "The video could not load. Here are the listing's photos."}</p>}
          {!showVideo && total > 1 && <div className="r6p-thumbs" role="group" aria-label={es ? "Fotos del tour" : "Photos of the tour"}>
            {photos.map((u, n) => <button key={u} type="button" className={n === pi && !ended ? "is-on" : ""} onClick={() => goto(n)} aria-label={es ? `Ir a la foto ${n + 1} de ${total}` : `Go to photo ${n + 1} of ${total}`} aria-current={n === pi && !ended ? "true" : undefined}><img src={thumb(u)} alt="" loading="lazy" decoding="async" draggable={false} onError={(e) => onThumbError(e.currentTarget, u)} /></button>)}
          </div>}
          <p className="r6p-price"><b>{money(deal.price_eur)}</b>{facts && <span>{facts}</span>}{!showVideo && total > 0 && <small aria-live="off" translate="no">{Math.min(pi + 1, total)} / {total}</small>}</p>
          <p className="r6p-title">{title}</p>
          <p className="r6p-where">{where(deal)}</p>
          <div className="r6p-actions">
            {!showVideo && !ended && <button type="button" className="r6p-ic" onClick={() => setPaused((p) => !p)} aria-label={paused ? (es ? "Reproducir el tour" : "Play the tour") : (es ? "Pausar el tour" : "Pause the tour")} aria-pressed={paused}>{paused ? <Play size={18} fill="currentColor" strokeWidth={0} /> : <Pause size={18} fill="currentColor" strokeWidth={0} />}</button>}
            {from === "home"
              ? <Link className="r6p-btn is-main" to={`/deal/${encodeURIComponent(deal.slug)}?tab=all`}>{es ? "Ver esta casa" : "See this home"} <ArrowRight size={17} aria-hidden="true" /></Link>
              : <button type="button" className="r6p-btn is-main" onClick={onClose}>{es ? "Volver a la casa" : "Back to the home"}</button>}
            {video && canPhotos && !videoFailed && <button type="button" className="r6p-btn is-ghost" onClick={() => { setMode(mode === "video" ? "photos" : "video"); setPaused(calm); setEnded(false); }}>
              {mode === "video" ? <><Images size={16} aria-hidden="true" /> {es ? "Fotos" : "Photos"}</> : <><Film size={16} aria-hidden="true" /> {es ? "Vídeo" : "Video"}</>}
            </button>}
            <button type="button" className="r6p-ic" onClick={share} aria-label={es ? "Compartir este tour" : "Share this tour"}>{copied ? <Check size={18} /> : <Share2 size={18} />}</button>
          </div>
          {copied && <p className="r6p-note" role="status">{es ? "Enlace copiado." : "Link copied."}</p>}
          {showVideo && video?.watch && <a className="r6p-out" href={video.watch} target="_blank" rel="noopener noreferrer">{video.kind === "youtube" ? (es ? "Abrir en YouTube" : "Open on YouTube") : (es ? "Abrir en Vimeo" : "Open on Vimeo")} <ExternalLink size={13} aria-hidden="true" /></a>}
          {!showVideo && <p className="r6p-hint">{calm
            ? (es ? "Las fotos no avanzan solas: usa las flechas o pulsa reproducir." : "The photos do not advance by themselves: use the arrows or press play.")
            : <><span className="r6p-touch">{es ? "Toca a la derecha para avanzar, a la izquierda para volver, mantén pulsado para parar." : "Tap right for the next photo, left to go back, hold to pause."}</span><span className="r6p-mouse">{es ? "Flechas del teclado para cambiar de foto, espacio para parar, Esc para cerrar." : "Arrow keys change the photo, space pauses, Esc closes."}</span></>}</p>}
        </div>
      </div>
    </div>,
    host,
  );
}
