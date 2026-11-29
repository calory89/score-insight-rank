// Desktop only (CSS hides it under 1100px, where the fixed bottom bar does the same job): a sticky card
// beside the home's text with the price, the score and the main actions, so they stay in view while the
// visitor reads the score, taxes and map below.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Bell, MessageCircle, Mail, MapPin, Receipt, ChevronRight } from "lucide-react";
import { isEs } from "@/lib/lang";
import { money } from "./api";
import type { Row } from "./extras";
import { ScoreBadge } from "./scores";
import { SaveHeart, ShareButton } from "./v4";
import { t } from "./i18n";
import DEST from "@/data/destinations.json";

// Countries with a /costs page (src/data/destinations.json).
const COSTS = new Set(Object.keys(DEST).filter((k) => k !== "_meta"));

// 29-nov-2026 (round 4): the score in the panel says "/100" and opens the breakdown; under the main button a line says
// which site the listing opens on; bathrooms join the facts line; the four links are rows with an icon.
const toScore = () => { const el = document.getElementById("rh-score"); if (!el) return; el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); el.focus({ preventScroll: true }); };
export function DetailAside({ deal, listing, site = "" }: { deal: Row; listing: ReactNode; site?: string }) {
  const es = isEs();
  const baths = Number((deal as any).bathrooms);
  const country = deal.country || "";
  const slug = country.toLowerCase().replace(/ /g, "-");
  return (
    <aside className="hv-aside" aria-label={t("Summary of this home")}>
      <div className="hv-aside-card">
        <div className="hv-aside-top">
          <div>
            <strong className="hv-aside-price">{money(deal.price_eur)}</strong>
            <small>{[deal.sqm ? `${deal.sqm} m²` : "", (deal as any).bedrooms ? `${(deal as any).bedrooms} ${t("bedrooms")}` : "", Number.isInteger(baths) && baths > 0 ? `${baths} ${es ? (baths === 1 ? "baño" : "baños") : baths === 1 ? "bathroom" : "bathrooms"}` : ""].filter(Boolean).join(" · ")}</small>
          </div>
          <button type="button" className="r4-aside-score" onClick={toScore} title={es ? "Mira qué mide cada parte de la nota" : "See what each part of the score measures"}><ScoreBadge deal={deal} /><small aria-hidden="true">/100</small></button>
        </div>
        <p className="hv-aside-where">{deal.location_name || deal.country}</p>
        <div className="hv-aside-cta">{listing}{listing && site ? <small className="r4-opens">{es ? "Se abre en " : "Opens on "}<b translate="no">{site}</b>{es ? ", en otra pestaña" : ", in a new tab"}</small> : null}</div>
        <div className="hv-aside-row">
          <SaveHeart deal={deal as any} className="hunt-save hv-save-inline" />
          <ShareButton deal={deal} label />
        </div>
        {country && (
          <Link className="hv-aside-alert" to={`/alerts?country=${encodeURIComponent(country)}${deal.price_eur ? `&max=${Math.ceil(deal.price_eur / 20000) * 20000}` : ""}`}>
            <Bell size={15} /> {t("Get new homes like this by email")}
          </Link>
        )}
        <div className="hv-aside-links r4-links">
          <a href={`https://wa.me/?text=${encodeURIComponent(`${deal.title} · ${money(deal.price_eur)} https://realhunt.co/deal/${deal.slug}`)}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" /><span>{es ? "Enviar por WhatsApp" : "Send on WhatsApp"}</span><ChevronRight size={15} aria-hidden="true" /></a>
          <a href={`mailto:?subject=${encodeURIComponent(`${deal.title} · ${money(deal.price_eur)}`)}&body=${encodeURIComponent(`https://realhunt.co/deal/${deal.slug}`)}`}><Mail size={16} aria-hidden="true" /><span>{es ? "Enviar por correo" : "Send by email"}</span><ChevronRight size={15} aria-hidden="true" /></a>
          {(deal as any).lat != null && (deal as any).lng != null && <a href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${(deal as any).lat},${(deal as any).lng}`} target="_blank" rel="noopener noreferrer nofollow"><MapPin size={16} aria-hidden="true" /><span>{t("Street View (approximate)")}</span><ChevronRight size={15} aria-hidden="true" /></a>}
          {COSTS.has(slug) && <Link to={`/costs/${slug}`}><Receipt size={16} aria-hidden="true" /><span>{t("Buying costs in")} {deal.country}</span><ChevronRight size={15} aria-hidden="true" /></Link>}
        </div>
        <p className="hv-aside-fine">{t("RealHunt is not the seller. The listing opens on the original site.")} <Link to="/blog/property-scams-buying-abroad">{t("How to avoid scams")}</Link> · <Link to="/blog/viewing-checklist-cheap-house">{t("Viewing checklist")}</Link></p>
      </div>
    </aside>
  );
}
