// Key facts under the price on a home page: size, price per m², bedrooms and the RealHunt score as big tiles in one
// row (21-nov-2026). The score tile jumps to the score block, where each part explains what it measures.
import { keyFacts, plotLabel, oneRoom } from "./keyfactsLogic";
import { useScore } from "./scores";
import { t } from "./i18n";
import { isEs } from "@/lib/lang";
import { Ruler, Tag, BedDouble, Bath, ChevronRight, Trees } from "lucide-react";

// 29-nov-2026 (round 4): each tile has its icon, the score says it is out of 100 and that it opens the breakdown,
// and on a phone the price per m² tile says "per m²" so no label wraps.
const ICON = { sqm: Ruler, per: Tag, beds: BedDouble, baths: Bath, plot: Trees } as const;

export function KeyFacts({ deal }: { deal: any }) {
  const s = useScore(deal);
  const list = keyFacts(deal, s?.n);
  if (!list.length) return null;
  const toScore = () => { const el = document.getElementById("rh-score"); if (!el) return; el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); el.focus({ preventScroll: true }); };
  return (
    <ul className={"rh-kf n" + list.length + (list.some((f) => f.k === "plot") ? " has-plot" : "")} aria-label={isEs() ? "Datos clave" : "Key facts"}>
      {list.map((f) => f.k === "score" ? (
        <li key={f.k} className="is-score">
          <button type="button" onClick={toScore}>{/* round 49: named by what it shows; "see why" is now read too */}
            <strong className={(s && s.n >= 90 ? "is-top" : s && s.n >= 80 ? "is-great" : "is-good")}>{f.value}</strong><i className="r4-of" aria-hidden="true">/100</i>{" "}<span>{t(f.label)}<em className="r4-why">{isEs() ? "ver por qué" : "see why"}<ChevronRight size={12} /></em></span>
          </button>
        </li>
      ) : (
        <li key={f.k} className={"is-" + f.k}>{(() => { const I = ICON[f.k as keyof typeof ICON]; return I ? <I className="r4-ic" size={15} aria-hidden="true" /> : null; })()}<strong>{f.k === "plot" && isEs() ? f.value.replace(/,/g, ".") : f.value}</strong>{" "}{f.k === "plot" ? <span>{plotLabel(f.pitches, isEs())}</span> : f.k === "per" ? <><span className="r4-l">{t(f.label)}</span><span className="r4-s" aria-hidden="true">{isEs() ? "por m²" : "per m²"}</span></> : <span>{f.value === "1" && (f.k === "beds" || f.k === "baths") ? oneRoom(f.k, isEs()) : t(f.label)}</span>}{f.sqft ? <span>{f.sqft.toLocaleString(isEs() ? "es-ES" : "en")} {isEs() ? "pies²" : "sq ft"}</span> : null}</li>
      ))}
    </ul>
  );
}
