import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import RHNav from "@/components/realhunt/RHNav";
import RHFooter from "@/components/realhunt/RHFooter";
import DealCard from "@/components/realhunt/DealCard";
import useDocumentMeta from "@/hooks/useDocumentMeta";
import { publishedDeals, flagOf, formatEUR } from "@/data/deals";
import type { DealType } from "@/data/deals";

const PRICE_BANDS = [
  { key: "all", label: "Any price", max: Infinity },
  { key: "30", label: "Under €30k", max: 30000 },
  { key: "75", label: "Under €75k", max: 75000 },
  { key: "150", label: "Under €150k", max: 150000 },
];

const SORTS = [
  { key: "price", label: "Cheapest first" },
  { key: "sqm", label: "Best €/m²" },
  { key: "yield", label: "Highest yield" },
];

const TYPES: { key: DealType | "all"; label: string }[] = [
  { key: "all", label: "All types" },
  { key: "house", label: "Houses" },
  { key: "apartment", label: "Apartments" },
  { key: "villa", label: "Villas" },
  { key: "land", label: "Land" },
  { key: "building", label: "Buildings" },
];

const Chip = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`text-[13px] rounded-full px-3.5 py-2 min-h-[40px] whitespace-nowrap shrink-0 border transition-colors ${
      active
        ? "bg-[#111214] text-white border-[#111214]"
        : "bg-surface text-ink-muted border-hairline hover:border-hairline-strong"
    }`}
  >
    {children}
  </button>
);

const Deals = () => {
  useDocumentMeta({
    // 2-dic-2026 (SEO block 13): same title and description as the page's HTML (seo/prerender.ts); the old ones named
    // deals that are no longer on the board
    title: "Deals: hand-checked property listings, scored · RealHunt",
    description:
      "A hand-checked board of property deals around the world, each one scored, with the catch spelled out and a link to the original listing.",
    canonicalUrl: "https://realhunt.co/deals",
  });

  const all = useMemo(() => publishedDeals(), []);
  const [country, setCountry] = useState<string>("all");
  const [band, setBand] = useState<string>("all");
  const [type, setType] = useState<DealType | "all">("all");
  const [sort, setSort] = useState<string>("price");

  const countries = useMemo(() => {
    const map = new Map<string, { name: string; code: string; count: number }>();
    all.forEach((d) => {
      const cur = map.get(d.country);
      if (cur) cur.count += 1;
      else map.set(d.country, { name: d.country, code: d.countryCode, count: 1 });
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [all]);

  const filtered = useMemo(() => {
    const max = PRICE_BANDS.find((b) => b.key === band)?.max ?? Infinity;
    const list = all.filter(
      (d) =>
        (country === "all" || d.country === country) &&
        (type === "all" || d.type === type) &&
        d.price <= max
    );
    return [...list].sort((a, b) => {
      if (sort === "sqm") {
        return (a.pricePerSqm ?? Number.MAX_SAFE_INTEGER) - (b.pricePerSqm ?? Number.MAX_SAFE_INTEGER);
      }
      if (sort === "yield") return (b.grossYieldPct ?? -1) - (a.grossYieldPct ?? -1);
      return a.price - b.price;
    });
  }, [all, country, band, type, sort]);

  const cheapest = useMemo(() => Math.min(...all.map((d) => d.price)), [all]);
  // 2-dic-2026 (block 7): say when the board was last checked, from the cards' own dates.
  const checkedOn = useMemo(() => {
    const d = all.map((x) => x.verifiedOn).filter(Boolean).sort();
    const f = (v: string) => new Date(v + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    return d.length ? (d[0] === d[d.length - 1] ? f(d[0]) : `${f(d[0])} to ${f(d[d.length - 1])}`) : "";
  }, [all]);
  const countryCount = countries.length;

  return (
    <div className="min-h-screen bg-paper">
      <RHNav />

      {/* 2-dic-2026 bloque 8 (accesibilidad): un <main> propio, así la cabecera y el pie quedan fuera de él (landmarks) */}
      <main id="deals-main">
      {/* HEADER */}
      <section className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-8">
        <div className="max-w-[760px]">
          {/* bloque 15: miga de pan visible (antes solo la etiqueta "Deals"; el BreadcrumbList ya estaba en el HTML) */}
          <nav aria-label="Breadcrumb" className="text-[13px] text-ink-soft flex items-center gap-1.5 flex-wrap">
            <Link to="/" className="underline underline-offset-2 hover:text-ink min-h-8 inline-flex items-center">RealHunt</Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page" className="uppercase tracking-[0.2em] text-[12px]">Deals</span>
          </nav>
          <h1 className="font-display text-[34px] sm:text-[38px] md:text-[58px] text-ink mt-3 leading-[1.05] tracking-[-0.03em] font-extrabold md:font-normal md:tracking-[-0.02em]">
            The best listings on earth, with the catch included.
          </h1>
          <p className="mt-5 text-ink-muted text-[17px] leading-relaxed">
            We read the portals so you don't. Every deal here was open and priced on the day we checked it.
            No affiliate links, no paid placements, no agency feeding us inventory, if a listing dies, it
            comes off the board.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 sm:gap-6 mt-10 max-w-[560px] [&>div]:min-w-0">
          <div>
            <div className="font-display text-[24px] sm:text-[30px] text-ink tabular leading-none">{all.length}</div>
            <div className="text-[12px] uppercase tracking-[0.08em] sm:tracking-[0.14em] text-ink-soft mt-2">Live deals</div>
          </div>
          <div>
            <div className="font-display text-[24px] sm:text-[30px] text-ink tabular leading-none">{countryCount}</div>
            <div className="text-[12px] uppercase tracking-[0.08em] sm:tracking-[0.14em] text-ink-soft mt-2">Countries</div>
          </div>
          <div>
            <div className="font-display text-[24px] sm:text-[30px] text-ink tabular leading-none">
              {formatEUR(cheapest)}
            </div>
            <div className="text-[12px] uppercase tracking-[0.08em] sm:tracking-[0.14em] text-ink-soft mt-2">Cheapest</div>
          </div>
        </div>
        {checkedOn && <p className="mt-6 text-[13px] text-ink-soft max-w-[620px]">{`Listings checked on ${checkedOn}. Homes this cheap sell fast: open the original listing to see if it is still for sale.`}</p>}
      </section>

      {/* FILTERS */}
      <div className="sticky top-14 md:top-16 z-30 bg-paper/90 backdrop-blur-md border-y border-hairline">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-col gap-2 sm:gap-3">
          <div role="group" aria-label="Country" className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
            <Chip active={country === "all"} onClick={() => setCountry("all")}>
              All countries
            </Chip>
            {countries.map((c) => (
              <Chip key={c.name} active={country === c.name} onClick={() => setCountry(c.name)}>
                <span aria-hidden="true">{flagOf(c.code)}</span> {c.name}
              </Chip>
            ))}
          </div>
          <div role="group" aria-label="Price, type and order" className="flex flex-nowrap sm:flex-wrap gap-2 items-center overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
            {PRICE_BANDS.map((b) => (
              <Chip key={b.key} active={band === b.key} onClick={() => setBand(b.key)}>
                {b.label}
              </Chip>
            ))}
            <span aria-hidden="true" className="w-px h-6 bg-[var(--rh-hairline)] mx-1 hidden sm:block" />
            {TYPES.map((t) => (
              <Chip key={t.key} active={type === t.key} onClick={() => setType(t.key)}>
                {t.label}
              </Chip>
            ))}
            <span aria-hidden="true" className="w-px h-6 bg-[var(--rh-hairline)] mx-1 hidden sm:block" />
            {SORTS.map((s) => (
              <Chip key={s.key} active={sort === s.key} onClick={() => setSort(s.key)}>
                {s.label}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      {/* GRID */}
      <section className="max-w-[1140px] mx-auto px-4 sm:px-6 py-12">
        <h2 className="sr-only">All deals</h2>
        <div className="text-[13px] text-ink-soft mb-6 tabular" role="status" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "deal" : "deals"}
        </div>

        {filtered.length === 0 ? (
          <div className="rh-card text-center py-16">
            <h3 className="font-display text-[22px] text-ink">Nothing at that price. Yet.</h3>
            <p className="mt-3 text-ink-muted text-[15px]">
              Widen the filters, or paste a listing you found yourself and let RealHunt score it.
            </p>
            <Link to="/extension" className="rh-btn-primary mt-6">
              Score a listing
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((d) => (
              <DealCard key={d.id} deal={d} />
            ))}
          </div>
        )}
      </section>

      {/* 2-dic-2026 (block 7): how to read the board, from what the cards already say */}
      <section className="max-w-[1140px] mx-auto px-4 sm:px-6 pb-12">
        <div className="max-w-[760px]">
          <h2 className="font-display text-[24px] md:text-[28px] text-ink leading-tight">How to read a deal</h2>
          {[
            ["Why is it so cheap?", "Each card says why it is a deal in numbers, and under \"The catch\" what the listing does not tell you up front. Read both before you fall in love."],
            ["Is it still for sale?", "Each card shows the day the listing was checked. Prices and availability change, so open the original listing before you do anything else."],
            ["Does RealHunt earn anything if I buy?", "No. There are no affiliate links and no paid placements on this board, and RealHunt earns nothing if you buy."],
          ].map(([q, a]) => (
            <details key={q} className="border-t border-hairline last:border-b">
              <summary className="cursor-pointer py-3 min-h-[44px] text-[15px] font-semibold text-ink">{q}</summary>
              <p className="pb-4 text-[14px] text-ink-muted leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* DISCLAIMER + CTA */}
      <div className="bg-surface-2 border-y border-hairline">
        <section className="max-w-[1140px] mx-auto px-4 sm:px-6 py-16">
          <div className="max-w-[680px]">
            <h2 className="font-display text-[28px] md:text-[36px] text-ink leading-tight">
              Found something better? Score it in ten seconds.
            </h2>
            <p className="mt-4 text-ink-muted text-[15px] leading-relaxed">
              This board is editorial, not advice. Prices, yields and price-per-sqm are what the portal
              showed on the date noted on each card, verify everything before you wire money, and assume
              renovation quotes are optimistic. RealHunt earns nothing if you buy.
            </p>
            <Link to="/extension" className="rh-btn-primary mt-7">
              Score any listing
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
      </main>

      <RHFooter />
    </div>
  );
};

export default Deals;
