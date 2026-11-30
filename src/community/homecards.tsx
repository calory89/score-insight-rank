// 11-oct-2026 (Carlos): "too much stuff before the homes". The home page now opens straight onto big photo
// cards: the photo, the price, the score. Everything else (vibes, near the city, best per country) comes
// after the first homes, never before.
import { Link } from "react-router-dom";
import { money } from "./api";
import { useScore } from "./scores";
import { getLang, t } from "./i18n";
import { isEs } from "@/lib/lang";
import { useEffect, useRef, useState } from "react";
import { SaveHeart, prefetchDetail, preloadImages } from "./v4";
import { useCommunity } from "./ctx";
import { GroupBadge } from "./n10/inline";
import { thumb, onThumbError, cardSrcSet, CARD_SIZES } from "@/lib/thumbs";
import { useNear, BLANK } from "./nearimg";
import { CardCheck } from "./check";
import { CompareToggle } from "./compareTools";
import { Sparkles, MapPin, Camera, Play } from "lucide-react";
import { realVideo } from "./tour";
import { FLAG_LABEL } from "../../supabase/functions/realhunt-live-search/flags";
import { isGone } from "./n9/status";
import "./aicheck.css";
import "./round02.css"; // 29-nov-2026 round 2: home cards

/** "1.2 km" for "1.2 km from the centre" (live search v4 sends distance_to_centre_km). The number and the words are
 *  separate text nodes, so the Spanish site shows "1,2 km del centro". */
export function kmFromCentre(km: number, lang: string = getLang()): string {
  const v = km < 10 ? Math.round(km * 10) / 10 : Math.round(km);
  return `${new Intl.NumberFormat(lang === "es" ? "es-ES" : "en", { maximumFractionDigits: 1 }).format(v)} km`;
}
const gtone = (n: number) => (n >= 90 ? "is-top" : n >= 80 ? "is-great" : "is-good");
const isNew = (d: any) => { const at = d.approved_at || d.publish_at; return !!at && Date.now() - new Date(at).getTime() < 36 * 3600 * 1000; };
// 29-nov-2026 (round 2): the kind of home, in words. Only the kinds the data uses; anything else shows nothing.
const KIND: Record<string, [string, string]> = { house: ["House", "Casa"], flat: ["Flat", "Piso"], townhouse: ["Townhouse", "Casa adosada"], villa: ["Villa", "Villa"], cottage: ["Cottage", "Casa de campo"], farmhouse: ["Farmhouse", "Finca"], cabin: ["Cabin", "Cabaña"], studio: ["Studio", "Estudio"], chalet: ["Chalet", "Chalet"], duplex: ["Duplex", "Dúplex"], bungalow: ["Bungalow", "Bungalow"], penthouse: ["Penthouse", "Ático"], loft: ["Loft", "Loft"] };
/** Homes this browser has opened from a card (slugs, newest last, 300 at most). Kept in this browser only. */
const SEEN_KEY = "rh_seen_cards";
let seen: Set<string> | null = null;
function seenSet(): Set<string> {
  if (!seen) { seen = new Set(); try { for (const x of JSON.parse(localStorage.getItem(SEEN_KEY) || "[]")) if (typeof x === "string") seen.add(x); } catch { /* storage blocked */ } }
  return seen;
}
function markSeen(slug: string) {
  const s = seenSet(); if (!slug || s.has(slug)) return;
  s.add(slug);
  try { localStorage.setItem(SEEN_KEY, JSON.stringify([...s].slice(-300))); } catch { /* storage blocked */ }
}
const canHover = () => { try { return window.matchMedia("(hover: hover) and (pointer: fine)").matches; } catch { return false; } };
const where = (d: any) => (d.location_name && d.country && !String(d.location_name).includes(d.country) ? `${d.location_name}, ${d.country}` : d.location_name || d.country || "");

/**
 * 8-nov-2026 (live search v2): homes the live search's AI check published carry ai_checked / ai_checked_at /
 * why_cheap / ai_flags, and the card says so ("AI-checked, not yet by a person", why it is cheap, 55+...). Normal
 * homes have none of these, so they look exactly as before. Optional props, only for live results:
 *   href      an external link instead of /deal/<slug> (rentals, which have no RealHunt page), opened in a new tab
 *   origPrice the listing's own price when it is not in euros ("$350,000"): only in the card's accessible name,
 *             never printed (8-nov-2026, Carlos: one price per card; the home page shows both, labelled)
 *   rent      the price is per month
 *   dist      km from the city centre (live search v4), shown as one quiet fact
 * Minimal pass (8-nov-2026): one price, one line of facts (m² · beds), title, place, at most two small badges.
 */
export function HomeCard({ deal, pos, href: ext, origPrice, rent, dist, noRank }: { deal: any; pos: number; href?: string; origPrice?: string; rent?: boolean; dist?: number | null; noRank?: boolean }) {
  const s = useScore(deal);
  const { call } = useCommunity() || {};
  const href = ext || `/deal/${encodeURIComponent(deal.slug)}?tab=all`;
  const img = deal.image_urls?.[0];
  const title = String(deal.title || "").replace(/\s+/g, " ").trim();
  const pick = String(deal.pick_note || "").trim();
  const ai = !!deal.ai_checked;
  const cheap = String(deal.why_cheap || "").trim();
  const flags: string[] = Array.isArray(deal.ai_flags) ? deal.ai_flags.filter((f: string) => FLAG_LABEL[f]) : [];
  const label = `${pos}. ${title}, ${money(deal.price_eur)}${origPrice ? ` (${origPrice})` : ""}${rent ? " " + t("a month") : ""}${s ? `, ${t("RealHunt score")} ${s.n}` : ""}${ai ? `, ${t("AI-checked, not yet by a person")}` : ""}`;
  const es = isEs();
  const photos: string[] = Array.isArray(deal.image_urls) ? deal.image_urls : [];
  const [peek, setPeek] = useState(false); // desktop: the second photo is only asked for once the mouse is on the card
  // 29-nov-2026 (round 6): while the mouse stays on a card its photos play one after the other (five at most, the
  // small copies, each asked for only when its turn comes). Not with "reduce motion", never on a touch screen.
  const [peekN, setPeekN] = useState(1);
  const cycle = useRef(0);
  const peekMax = Math.min(photos.length, 5);
  useEffect(() => () => window.clearInterval(cycle.current), []);
  const startPeek = () => {
    if (photos.length < 2 || !canHover()) return;
    if (!peek) setPeek(true);
    let calm = false; try { calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { /* ignore */ }
    if (calm || peekMax < 3) return;
    window.clearInterval(cycle.current);
    cycle.current = window.setInterval(() => setPeekN((n) => (n + 1) % peekMax), 1500);
  };
  const stopPeek = () => { window.clearInterval(cycle.current); setPeekN(1); };
  const video = !ext && !!realVideo(deal);
  const wasSeen = !ext && !!deal.slug && seenSet().has(deal.slug);
  const baths = Number(deal.bathrooms) || 0;
  const drop = Number(deal.price_drop) > 0 ? Number(deal.price_drop) : 0;
  const kind = KIND[String(deal.property_type || "").toLowerCase()];
  const perM2 = !rent && Number(deal.price_eur) > 0 && Number(deal.sqm) >= 15 ? Math.round(Number(deal.price_eur) / Number(deal.sqm)) : 0;
  const airKm = Number(deal.airport_km) > 0 ? Math.round(Number(deal.airport_km)) : 0;
  const Tag: any = ext ? "a" : Link;
  const linkProps = ext ? { href: ext, target: "_blank", rel: "noopener nofollow" } : { to: href };
  // 21-nov-2026 (list2 63): the home's record and first photo are fetched when a finger or the mouse rests on the card
  const warm = ext ? undefined : () => { prefetchDetail(deal.slug, call); preloadImages((deal.image_urls || []).slice(0, 1)); };
  const gone = isGone(deal);
  // round 10: from the seventh card on, the photo waits until the card is near the screen (see nearimg.ts)
  const [imgRef, near] = useNear<HTMLImageElement>(pos <= 6);
  return (
    <div className={"hx-wrap" + (gone ? " is-gone" : "")} onMouseEnter={() => { warm?.(); startPeek(); }} onMouseLeave={stopPeek} onTouchStart={warm} onFocus={warm}>
      <Tag {...linkProps} className={"hx-card" + (pos <= 3 && !noRank ? " is-podium is-p" + pos : "") + (wasSeen ? " is-seen" : "")} aria-label={label + (video ? (es ? ", el anuncio tiene vídeo" : ", the listing has a video") : "")} onClick={() => { if (!ext) markSeen(deal.slug); }}>
        <span className="hx-img">
          {img ? <img ref={imgRef} src={near ? thumb(img) : BLANK} srcSet={near ? cardSrcSet(img) : undefined} sizes={near && cardSrcSet(img) ? CARD_SIZES : undefined} alt={`${title}, ${where(deal)}`} width={480} height={360} loading={pos <= 3 ? "eager" : "lazy"} fetchPriority={pos === 1 ? "high" : "auto"} decoding="async" onError={(e) => { if (near) onThumbError(e.currentTarget, img); }} /> : null}
          {peek && photos[peekN] ? <img className="hx-img2" src={thumb(photos[peekN])} alt="" width={480} height={360} loading="lazy" decoding="async" onLoad={(e) => e.currentTarget.classList.add("is-in")} onError={(e) => onThumbError(e.currentTarget, photos[peekN])} /> : null}
          {peek && peekMax >= 3 ? <span className="r6-dots" aria-hidden="true">{Array.from({ length: peekMax }, (_, n) => <i key={n} className={n === peekN ? "is-on" : ""} />)}</span> : null}
          <span className="hx-tl">
            {!noRank && <span className="hx-pos" title={es ? "Puesto en el ranking" : "Place in the ranking"}>#{pos}</span>}
            {gone ? <span className="hx-new is-gone">{t("Advert gone")}</span> : isNew(deal) && !ai ? <span className="hx-new">{t("New today")}</span> : drop ? <span className="hx-new is-drop">{t("Price dropped")}</span> : null}
            {wasSeen && <span className="hx-seen">{es ? "Vista" : "Seen"}</span>}
            {video ? <span className="hx-photos r6-vid" title={es ? "El anuncio tiene vídeo" : "The listing has a video"} translate="no"><Play size={12} fill="currentColor" strokeWidth={0} aria-hidden="true" />{es ? "Vídeo" : "Video"}</span> : photos.length > 1 && <span className="hx-photos" title={es ? `${photos.length} fotos` : `${photos.length} photos`}><Camera size={13} strokeWidth={2.4} aria-hidden="true" />{photos.length}</span>}
          </span>
          {s && <span className={"hx-score " + gtone(s.n)} style={{ ["--s" as any]: s.n }} aria-hidden="true"><b>{s.n}</b></span>}
          <span className="hx-price">
            <b>{money(deal.price_eur)}{rent && <span className="hx-mo"> {t("a month")}</span>}{drop ? <s className="hx-was">{money(Number(deal.price_eur) + drop)}</s> : null}</b>
            {deal.sqm || deal.bedrooms || baths ? <small>{deal.sqm ? <span>{`${deal.sqm} m²`}</span> : null}{deal.bedrooms ? <span>{`${deal.bedrooms} ${deal.bedrooms === 1 ? "bed" : "beds"}`}</span> : null}{baths ? <span>{es ? `${baths} ${baths === 1 ? "baño" : "baños"}` : `${baths} ${baths === 1 ? "bath" : "baths"}`}</span> : null}</small> : null}
          </span>
        </span>
        <span className="hx-text">
          <strong>{title}</strong>
          <small className="hx-where"><MapPin size={13} aria-hidden="true" /><span>{where(deal)}</span></small>
          {(kind || perM2 > 0 || airKm > 0) && <small className="hx-facts">{kind ? <span>{es ? kind[1] : kind[0]}</span> : null}{perM2 > 0 ? <span>{`${money(perM2)}/m²`}</span> : null}{airKm > 0 ? <span>{es ? `Aeropuerto a ${airKm} km` : `Airport ${airKm} km`}</span> : null}</small>}
          <GroupBadge d={deal} compact />
          {dist != null && dist >= 0 && <small className="hx-dist"><span>{kmFromCentre(dist)}</span> <span>{t("from the centre")}</span></small>}
          <CardCheck d={deal} />
          {pick && <small className="hx-pick">{pick}</small>}
          {(ai || flags.length > 0) && <span className="hx-ai">{ai && <span className="hx-ai-badge" title={t("AI-checked, not yet by a person")}><Sparkles size={12} aria-hidden="true" />{t("AI-checked")}</span>}{flags.slice(0, 1).map((f) => <span key={f} className="hx-ai-flag">{t(FLAG_LABEL[f])}</span>)}</span>}
          {cheap && <small className="hx-cheap"><b>{t("Why so cheap:")}</b> {cheap}</small>}
          {/* TaxLine dropped 8-nov-2026: the CHECK all-in line (destinations.json) replaces it */}
        </span>
      </Tag>
      {!ext && <SaveHeart deal={deal} className="hv-save hx-save" />}
      {!ext && <CompareToggle deal={deal} />}
    </div>
  );
}

export function HomeCardSkeleton() {
  return <div className="hx-card hx-skel" aria-hidden="true"><span className="hx-img"><span className="hx-skel-price" /><span className="hx-skel-score" /></span><span className="hx-text"><i /><i /><i /></span></div>;
}
