// Round 5 (29-nov-2026): the body of a home page is long (costs, price, your numbers, score, taxes, area, similar
// homes). This row of chips says what is on the page and takes you there in one tap; the chip of the part you are
// reading is marked. A chip shows only when its part is on the page (several load late or are missing for a home).
import { useEffect, useRef, useState } from "react";
import { isEs } from "@/lib/lang";

const PARTS: [string, string, string, string][] = [
  ["photos", ".hv-gallery", "Photos", "Fotos"],
  ["costs", ".rh-chk-total", "Costs", "Costes"],
  ["price", ".rh-home-article", "Good price?", "¿Buen precio?"],
  ["yours", ".n10-yours", "Your numbers", "Tus números"],
  ["score", "#rh-score", "Score", "Nota"],
  ["taxes", ".rh-taxes", "Taxes", "Impuestos"],
  ["area", ".hv-nearby", "Area", "Zona"],
  ["similar", ".hunt-similar", "Similar homes", "Casas parecidas"],
  // 2-dec-2026 (block 6): the questions and comments at the end of the page get their own chip
  ["talk", "#discussion", "Questions", "Preguntas"],
];

export function JumpNav({ slug }: { slug: string }) {
  const [found, setFound] = useState<string[]>([]);
  const [active, setActive] = useState("");
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setActive("");
    const scan = () => {
      const now = PARTS.filter(([, sel]) => { const el = document.querySelector<HTMLElement>(".hv-detail " + sel); return !!el && el.offsetHeight > 0; }).map(([k]) => k);
      setFound((old) => (old.join() === now.join() ? old : now));
    };
    scan();
    const timers = [400, 1200, 2500, 5000, 9000].map((ms) => window.setTimeout(scan, ms));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [slug]);
  useEffect(() => {
    if (!found.length || typeof IntersectionObserver === "undefined") return;
    const els = PARTS.filter(([k]) => found.includes(k)).map(([k, sel]) => [k, document.querySelector(".hv-detail " + sel)] as const).filter(([, el]) => el);
    // the part being read: the last one (in page order) that crosses a thin band near the top; when a part leaves the
    // band the choice is made again, so a part that only passed through while the page settled does not stay marked
    const inBand = new Set<string>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) { const hit = els.find(([, el]) => el === e.target); if (!hit) continue; if (e.isIntersecting) inBand.add(hit[0]); else inBand.delete(hit[0]); }
      const last = PARTS.map(([k]) => k).filter((k) => inBand.has(k)).pop();
      if (last) setActive(last);
    }, { rootMargin: "-18% 0px -70% 0px" });
    els.forEach(([, el]) => io.observe(el as Element));
    return () => io.disconnect();
  }, [found.join()]);
  // keep the marked chip in view inside the row, without moving the page
  useEffect(() => {
    const r = row.current, chip = r?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!r || !chip) return;
    const left = chip.offsetLeft - (r.clientWidth - chip.offsetWidth) / 2;
    try { r.scrollTo({ left: Math.max(0, left), behavior: "auto" }); } catch { r.scrollLeft = Math.max(0, left); }
  }, [active]);
  if (found.length < 3) return null;
  const es = isEs();
  const go = (sel: string, key: string) => {
    const el = document.querySelector<HTMLElement>(".hv-detail " + sel);
    if (!el) return;
    let calm = false;
    try { calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { /* ignore */ }
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    setActive(key);
  };
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation(); // a sideways swipe on the chips must not change home
  return (
    <nav className="r5-jump" aria-label={es ? "En esta página" : "On this page"} onTouchStart={stop} onTouchMove={stop} onTouchEnd={stop}>
      <div className="r5-jump-row" ref={row}>
        {PARTS.filter(([k]) => found.includes(k)).map(([k, sel, en, esL]) => (
          <button key={k} type="button" aria-current={active === k ? "true" : undefined} onClick={() => go(sel, k)}>{es ? esL : en}</button>
        ))}
      </div>
    </nav>
  );
}
