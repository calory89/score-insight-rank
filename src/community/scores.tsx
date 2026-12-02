// RealHunt score (7-oct-2026): every home gets a grade from 70 to 98 plus 10 sub-scores from 0 to 100,
// like Nomad List. 70 is the floor because every home on RealHunt already passed our hand check;
// the rest compares it with every other home on the site. Data: community_scores() / community_feed.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { money } from "./api";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, Check, Share2 } from "lucide-react";
import { t } from "./i18n";
import { isEs, esPlace } from "@/lib/lang";
import { useCountryStats, ShareScore, WEAK_TO_MODE, askSimilar } from "./ficha-b16";

export type Score = { n: number; d: Record<string, number>; a: string[] };
let cache: Promise<Record<string, Score>> | null = null;
export function loadScores() {
  return (cache ||= (supabase.rpc as any)("community_scores").then(({ data }: any) => (data || {}) as Record<string, Score>).catch(() => ({})));
}
export function useScore(deal: { id?: string; nota?: number; dims?: any; amen?: any } | null | undefined): Score | null {
  const own = deal && (deal as any).nota != null ? { n: (deal as any).nota, d: (deal as any).dims || {}, a: (deal as any).amen || [] } : null;
  const [s, setS] = useState<Score | null>(own);
  useEffect(() => {
    if (own || !deal?.id) return;
    let on = true; loadScores().then((m) => { if (on) setS(m[deal.id as string] || null); });
    return () => { on = false; };
  }, [deal?.id, own?.n]);
  return own || s;
}

export { DIMS, AMEN } from "./dims";
import { DIMS, AMEN } from "./dims";
import { ThumbImg, NearThumb } from "./thumbimg";
import { scoreLabel } from "@/lib/a11y";
const tone = (v: number) => (v >= 80 ? "is-great" : v >= 60 ? "is-good" : v >= 40 ? "is-ok" : "is-low");
const gtone = (n: number) => (n >= 90 ? "is-top" : n >= 80 ? "is-great" : "is-good");

export function ScoreBadge({ deal }: { deal: any }) {
  const s = useScore(deal);
  if (!s) return null;
  return <span role="img" className={"hv-score " + gtone(s.n)} title={t("RealHunt score")} aria-label={scoreLabel(s.n)}>{s.n}</span>;
}

// 2-dec-2026 (block 6): a plain word next to each part, and the share of homes on the site with a lower score
const DIM_ES: Record<string, string> = { price: "Precio", value: "Precio por m²", space: "Espacio", condition: "Para entrar a vivir", extras: "Extras", water: "Mar y lagos", weather: "Buen tiempo", access: "Aeropuerto", costs: "Gastos de compra", photos: "Detalle del anuncio", interest: "Interés de compradores" };
export const dimName = (k: string, l: string, es: boolean) => (es && DIM_ES[k]) || t(l);
function word(v: number, es: boolean) { return v >= 80 ? (es ? "muy bien" : "great") : v >= 60 ? (es ? "bien" : "good") : v >= 40 ? (es ? "regular" : "fair") : (es ? "flojo" : "weak"); }
function useRank(n: number | undefined) {
  const [r, setR] = useState<number | null>(null);
  useEffect(() => {
    if (n == null) return; let on = true;
    loadScores().then((m) => { const all = Object.values(m).map((x: any) => Number(x?.n)).filter((x) => Number.isFinite(x)); if (!on || all.length < 20) return; const pct = Math.round((all.filter((x) => x < n).length / all.length) * 100); setR(pct >= 5 && pct <= 99 ? pct : null); });
    return () => { on = false; };
  }, [n]);
  return r;
}
export function ScoreBars({ deal }: { deal: any }) {
  const s = useScore(deal);
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const rank = useRank(s?.n);
  // 2-dec-2026 (block 16): the same score against the homes of its own country
  const cs = useCountryStats(deal, s?.n, s?.d);
  if (!s) return null;
  const list = DIMS.filter(([k]) => s.d[k] != null);
  const sorted = list.filter(([k]) => k !== "photos" && k !== "interest").sort((a, b) => s.d[b[0]] - s.d[a[0]]);
  const weak = sorted.length > 3 ? sorted.slice(-2).filter(([k]) => s.d[k] < 60).reverse() : [];
  const es = isEs();
  const cname = cs ? (es ? esPlace(cs.country) : cs.country) : "";
  const chref = cs ? `/homes/${encodeURIComponent(cs.country.toLowerCase().replace(/ /g, "-"))}` : "";
  const fix = weak.map(([k]) => WEAK_TO_MODE[k]).find(Boolean);
  const fixLabel: Record<string, [string, string]> = { cheaper: ["See cheaper similar homes", "Ver parecidas más baratas"], bigger: ["See bigger similar homes", "Ver parecidas más grandes"], sea: ["See similar homes nearer the sea", "Ver parecidas más cerca del mar"] };
  return (
    <section className="rh-scores" id="rh-score" tabIndex={-1}>
      {/* 2-dec-2026 (block 6): the score card is a real heading for screen readers and the jump row; it says where the
          home is weakest as well as best, and how it ranks against every home on the site */}
      <div className="rh-scores-head"><span className={"hv-score is-big " + gtone(s.n)} aria-hidden="true">{s.n}</span><div><strong role="heading" aria-level={2}>{t("RealHunt score")}<span className="sr-only">{es ? `: ${s.n} sobre 100` : `: ${s.n} out of 100`}</span></strong><small>{es ? `Destaca en: ${sorted.slice(0, 2).map(([k, l]) => dimName(k, l, es)).join(", ")}` : `${t("Best at")}: ${sorted.slice(0, 2).map(([, l]) => t(l)).join(", ")}`}</small>{weak.length > 0 && <small className="b6-weak">{es ? `Más flojo en: ${weak.map(([k, l]) => dimName(k, l, es)).join(", ")}` : `Weakest at: ${weak.map(([, l]) => t(l)).join(", ")}`}</small>}{rank != null && <small className="b6-rank">{es ? `Mejor nota que el ${rank}% de las casas de RealHunt` : `Scores higher than ${rank}% of the homes on RealHunt`}</small>}{cs && <small className="b16-crank"><Link to={chref}>{es ? `Nº ${cs.rank} de ${cs.count} en ${cname}` : `No. ${cs.rank} of ${cs.count} in ${cname}`}</Link>{cs.pct != null && (es ? ` · mejor que el ${cs.pct}% de las casas de ${cname}` : ` · higher than ${cs.pct}% of the homes in ${cname}`)}</small>}{fix && <button type="button" className="hunt-link b16-fix" onClick={() => askSimilar(fix)}>{fixLabel[fix][es ? 1 : 0]} ↓</button>}</div></div>
      <div className="rh-dims">
        {list.map(([k, l, h]) => (
          // 21-nov-2026: tap a part to read what it measures, without leaving the page (was a hover-only title)
          <div key={k} className={"rh-dim " + tone(s.d[k]) + (open === k ? " is-open" : "")}>
            <button type="button" className="rh-dim-btn" aria-expanded={all || open === k} aria-controls={"rh-dim-" + k} aria-label={`${dimName(k, l, es)}: ${s.d[k]} ${es ? "sobre 100" : "out of 100"}, ${word(s.d[k], es)}`} title={word(s.d[k], es)} onClick={() => { setAll(false); setOpen(open === k ? null : k); }}>
              <span>{t(l)}</span><i aria-hidden="true"><b style={{ width: `${Math.max(4, s.d[k])}%` }} />{cs?.median[k] != null && <s className="b16-med" style={{ left: `${Math.min(99, Math.max(1, cs.median[k]))}%` }} />}</i><em>{s.d[k]}</em>
            </button>
            <p id={"rh-dim-" + k} className="rh-dim-help" hidden={!all && open !== k}>{t(h)}{cs?.median[k] != null && cs.median[k] < 100 && <span className="b16-dim-cmp">{/[.!?]\s*$/.test(t(h)) ? "" : "."}{es ? ` En ${cname} la mitad de las casas saca ${cs.median[k]} o menos` : ` Half the homes in ${cname} get ${cs.median[k]} or less`}{cs.partPct[k] != null && cs.partPct[k] >= 5 && cs.partPct[k] <= 99 ? (es ? `; esta casa supera al ${cs.partPct[k]}% en esto.` : `; this one beats ${cs.partPct[k]}% of them here.`) : "."}</span>}</p>
          </div>
        ))}
      </div>
      {cs && Object.keys(cs.median).length > 0 && <p className="b16-med-key"><s className="b16-med is-key" aria-hidden="true" /> {es ? `La raya fina marca la nota mediana de las casas de ${cname}.` : `The thin line marks the median score of the homes in ${cname}.`}</p>}
      {s.a.length > 0 && <ul className="rh-amen">{AMEN.filter(([k]) => s.a.includes(k)).map(([k, l]) => <li key={k}><Check size={13} /><span>{t(l)}</span></li>)}</ul>}
      <div className="b6-score-tools"><button type="button" className="hunt-link" aria-pressed={all} onClick={() => { setAll(!all); setOpen(null); }}>{all ? (es ? "Ocultar las explicaciones" : "Hide the explanations") : (es ? "Explicar cada parte" : "Explain every part")}</button> · <Link className="hunt-link" to="/method">{es ? "Cómo se calcula la nota" : "How the score works"}</Link>{deal?.slug && <> · <ShareScore title={String((es && deal.title_es) || deal.title || "").trim() || "RealHunt"} slug={deal.slug} n={s.n} /></>}</div>
      <p className="hunt-fine">{t("Every home on RealHunt passed our hand check, so the score starts at 70. The rest compares it with every other home on the site, using the scores above. Extras and condition come from the listing: check them with the seller.")}</p>
    </section>
  );
}

// Nomad List style quick filters: one tap each, they combine.
export type Quick = { k: string; label: string; need?: string; dim?: [string, number]; min?: number };
export const QUICK: Quick[] = [
  { k: "s85", label: "Score 85+", min: 85 },
  { k: "water", label: "Sea & lakes", dim: ["water", 70] },
  { k: "garden", label: "Garden", need: "garden" },
  { k: "views", label: "Views", need: "views" },
  { k: "air", label: "Near an airport", dim: ["access", 70] },
  { k: "big", label: "Big", dim: ["space", 70] },
  { k: "cheapbuy", label: "Low buying costs", dim: ["costs", 80] },
  { k: "sauna", label: "Sauna", need: "sauna" },
  { k: "pool", label: "Pool", need: "pool" },
];

// "Best home in each country": the top-scored home of every country, one tap away (Top3Hotels style).
export function BestPerCountry({ onCountry }: { onCountry?: (c: string) => void }) {
  const [rows, setRows] = useState<any[] | null>(null);
  useEffect(() => {
    (supabase.rpc as any)("community_feed", { p: { scope: "all", sort: "score", limit: 100 } })
      .then(({ data }: any) => {
        const seen = new Set<string>(); const out: any[] = [];
        for (const r of data?.rows || []) { if (!r.country || seen.has(r.country)) continue; seen.add(r.country); out.push(r); }
        setRows(out.slice(0, 12));
      }).catch(() => setRows([]));
  }, []);
  if (!rows?.length) return null;
  const eur = (n: number) => "€" + Math.round(n).toLocaleString("en-GB");
  return (
    <section className="rh-best">
      <div className="rh-best-head"><strong>{t("The best home in each country")}</strong><small>{t("Highest RealHunt score right now")}</small></div>
      <div className="rh-best-row">
        {rows.map((r) => (
          <a key={r.id} href={`/deal/${encodeURIComponent(r.slug)}?tab=all`} className="rh-best-card">
            <span className="rh-best-img">{r.image_urls?.[0] && <NearThumb src={r.image_urls[0]} alt={r.title || ""} now={false} width={undefined} height={undefined} />}<span className={"hv-score " + gtone(r.nota)}>{r.nota}</span></span>
            <b>{r.country}</b><small>{`${eur(r.price_eur)} · ${r.location_name || ""}`}</small>
          </a>
        ))}
      </div>
      {onCountry && <div className="rh-best-more">{rows.map((r) => <button key={r.country} className="hunt-link" onClick={() => onCountry(r.country)}>{`${t("Best in")} ${r.country}`}</button>)}</div>}
    </section>
  );
}

// 7-oct-2026 (Carlos): the main feed is a ranking, not a vote. One home per line: position, small photo,
// name, place and price, one vertical bar per score that matters to a buyer, and the grade at the end.
export const RANK_BARS: [string, string, string][] = [
  ["price", "Price", "Price"],
  ["value", "€/m²", "Price per m²"],
  ["water", "Sea", "Sea & lakes"],
  ["access", "Airport", "Airport"],
  ["space", "Space", "Space"],
  ["condition", "Ready", "Move-in condition"],
  ["extras", "Extras", "Extras"],
];
const isNew = (d: any) => { const at = d.approved_at || d.publish_at; return !!at && Date.now() - new Date(at).getTime() < 36 * 3600 * 1000; };
const cleanName = (d: any) => String(d.title || "").replace(/\s+/g, " ").trim().slice(0, 90);
export function RankHead() {
  return (
    <div className="rk-head" aria-hidden="true">
      <span>#</span><span /><span>{t("Home")}</span>
      <span className="rk-bars">{RANK_BARS.map(([k, s]) => <em key={k}>{t(s)}</em>)}</span>
      <span>{t("Score")}</span>
    </div>
  );
}
export function RankRow({ deal, pos, km, near }: { deal: any; pos: number; km?: number; near?: string }) {
  const s = useScore(deal);
  const href = `/deal/${encodeURIComponent(deal.slug)}?tab=all`;
  const where = deal.location_name && deal.country && !String(deal.location_name).includes(deal.country) ? `${deal.location_name}, ${deal.country}` : deal.location_name || deal.country;
  const amen = AMEN.filter(([k]) => s?.a?.includes(k)).slice(0, 3);
  return (
    <Link to={href} className={"rk-row" + (pos <= 3 ? " is-podium" : "")} aria-label={`${pos}. ${cleanName(deal)}, ${money(deal.price_eur)}, ${t("RealHunt score")} ${s?.n ?? ""}`}>
      <span className="rk-pos">{pos}</span>
      <span className="rk-img">{deal.image_urls?.[0] ? <ThumbImg src={deal.image_urls[0]} alt="" loading={pos <= 6 ? "eager" : "lazy"} /> : null}</span>
      <span className="rk-main">
        <strong className="rk-price">{money(deal.price_eur)}{deal.sqm ? <small>{` · ${deal.sqm} m²`}</small> : null}</strong>
        <span className="rk-title">{cleanName(deal)}</span>
        <span className="rk-where">{where}{km != null && near ? ` · ${Math.round(km)} km ${t("from")} ${near}` : ""}</span>
        <span className="rk-tags">
          {isNew(deal) && <b className="rk-new">{t("New today")}</b>}
          {deal.developer ? <b>{t("New build")}</b> : null}
          {amen.map(([k, l]) => <b key={k}>{t(l)}</b>)}
        </span>
      </span>
      <span className="rk-bars">
        {RANK_BARS.map(([k, sh, full]) => {
          const v = s?.d?.[k];
          return (
            <span key={k} className={"rk-bar " + (v != null ? tone(v) : "is-none")} title={v != null ? `${t(full)}: ${v}/100` : t(full)}>
              <i><b style={{ height: `${v != null ? Math.max(6, v) : 0}%` }} /></i>
              <em>{t(sh)}</em>
            </span>
          );
        })}
      </span>
      <span className={"rk-grade " + (s ? gtone(s.n) : "")}>{s?.n ?? "–"}</span>
    </Link>
  );
}
export function RankSkeleton() {
  return <div className="rk-row rk-skel" aria-hidden="true"><span className="rk-pos" /><span className="rk-img" /><span className="rk-main"><i /><i /></span><span className="rk-bars" /><span className="rk-grade" /></div>;
}
export function ScoreHelp() {
  return <details className="rh-ranking-help"><summary>{t("How the score works")}</summary><p>{t("Every home on RealHunt passed our hand check, so the score starts at 70. The rest compares it with every other home on the site: price, price per m², sea and lakes, airport, space, move-in condition and extras. Higher bars are better. The list is sorted by score, best first, and changes every day as new homes come in.")}</p><p>{t("The score is not a valuation or a recommendation to buy. Check every detail with the seller.")}</p></details>;
}

// 7-oct-2026 (Carlos): a search with no homes never ends empty. "Nothing in Madrid yet" plus the
// best-scored homes closest to that place (score minus 1 point per 25 km, among the 30 nearest homes).
export function NearestHomes({ q }: { q: string }) {
  const [st, setSt] = useState<{ place: string; rows: any[] } | null>(null);
  const [miss, setMiss] = useState(false);
  useEffect(() => {
    let on = true; setSt(null); setMiss(false);
    // Only look up things that read like a place name (a pasted sentence such as "3 bed house under 200k" is not).
    if (q.trim().split(/\s+/).length > 4 || /\d/.test(q)) { setMiss(true); return () => { on = false; }; }
    fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=en&q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then(async (g: any[]) => {
        const p = g?.[0]; if (!p) { if (on) setMiss(true); return; }
        const { data } = await (supabase.rpc as any)("community_near", { p: { lat: Number(p.lat), lng: Number(p.lon), limit: 6 } });
        const place = String(p.name || p.display_name || q).split(",")[0];
        if (on) setSt({ place, rows: data?.rows || [] });
      }).catch(() => { if (on) setMiss(true); });
    return () => { on = false; };
  }, [q]);
  if (miss || (st && !st.rows.length)) return <section className="rk-near"><div className="rk-near-head"><strong>{`${t("No homes for")} “${q}” ${t("yet")}.`}</strong><small>{t("Try a country, a town or a simple word like sea, lake or cabin.")}</small></div></section>;
  if (!st) return null;
  return (
    <section className="rk-near">
      <div className="rk-near-head">
        <strong>{`${t("Nothing in")} ${st.place} ${t("yet")}.`}</strong>
        <small>{`${t("These are the best-scored homes closest to")} ${st.place}.`}</small>
      </div>
      <a className="fh-cta" href={`/find-my-home/${encodeURIComponent(st.place.toLowerCase())}`}><span className="fh-cta-badge">{t("Free")}</span><span className="fh-cta-text"><b>{`${t("We'll find you a home in")} ${st.place}`}</b><small>{t("Tell us where and how much. We send you the best real homes, checked by a person.")}</small></span><span className="fh-cta-go">{t("Start")}</span></a>
      <div className="rk-list">{st.rows.map((r, i) => <RankRow key={r.id} deal={r} pos={i + 1} km={r.km} near={st.place} />)}</div>
    </section>
  );
}

// 7-oct-2026 (Carlos): "live close to the city and work online". Homes about an hour from the big cities,
// for people who keep their city job remotely. Each card opens the search for that province.
const CITIES: [string, number, number][] = [["Madrid", 40.4168, -3.7038], ["Barcelona", 41.3874, 2.1686], ["Valencia", 39.4699, -0.3763]];
export function NearCity() {
  const [data, setData] = useState<Record<string, any[]>>({});
  useEffect(() => {
    let on = true;
    CITIES.forEach(([c, la, lo]) => (supabase.rpc as any)("community_near", { p: { lat: la, lng: lo, limit: 4 } })
      .then(({ data: d }: any) => { if (on) setData((x) => ({ ...x, [c]: (d?.rows || []).filter((r: any) => r.km <= 110) })); }).catch(() => {}));
    return () => { on = false; };
  }, []);
  const [copied, setCopied] = useState("");
  const share = (c: string) => {
    const url = `${location.origin}/?q=${encodeURIComponent(c)}`;
    const text = `${t("Homes about an hour from")} ${c}. ${t("Keep your city job online and live with space, garden or pool.")}`;
    if ((navigator as any).share) (navigator as any).share({ title: "RealHunt", text, url }).catch(() => {});
    else navigator.clipboard?.writeText(`${text} ${url}`).then(() => { setCopied(c); setTimeout(() => setCopied(""), 2500); }).catch(() => {});
  };
  const ready = CITIES.filter(([c]) => data[c]?.length);
  if (!ready.length) return null;
  return (
    <section className="rh-near-city">
      <div className="rh-best-head"><strong>{t("Live an hour from the city, work online")}</strong><small>{t("Same salary, a house with a garden or a pool. Best-scored homes near each big city.")}</small></div>
      <div className="rh-nc-row">
        {ready.map(([c]) => {
          const rows = data[c]; const min = Math.min(...rows.map((r) => r.price_eur));
          return (
            <article key={c} className="rh-nc-card">
              <a href={`/?q=${encodeURIComponent(c)}`} className="rh-nc-imgs">{rows.slice(0, 3).map((r) => <ThumbImg key={r.id} src={r.image_urls?.[0]} alt={r.title || ""} loading="lazy" />)}</a>
              <div className="rh-nc-body">
                <b>{`${t("Near")} ${c}`}</b>
                <small>{`${t("From")} ${money(min)} · ${t("best score")} ${Math.max(...rows.map((r) => r.nota || 0))}`}</small>
                <div className="rh-nc-actions"><a className="hunt-secondary" href={`/?q=${encodeURIComponent(c)}`} aria-label={`See the homes near ${c}`}>{t("See the homes")} <ArrowRight size={15} aria-hidden="true" /></a><a className="hunt-link" href={`/find-my-home/${encodeURIComponent(c.toLowerCase())}?near=1`}>{t("Find me one")}</a><button type="button" className={"hunt-ghost" + (copied === c ? " is-done" : "")} aria-label={`Share the homes near ${c}`} onClick={() => share(c)}>{copied === c ? <Check size={15} aria-hidden="true" /> : <Share2 size={15} aria-hidden="true" />} <span aria-live="polite">{copied === c ? "Link copied" : t("Share")}</span></button></div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="hunt-fine">{t("Need a remote job first?")} <a href="https://jobersity.com" target="_blank" rel="noopener">{t("Jobersity finds remote jobs for you, free.")}</a></p>
    </section>
  );
}
