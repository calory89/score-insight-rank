// Round 10 (30-nov-2026): the home page went over its weight limit on a first visit (2,353 KB, limit 2,000).
// Cause: loading="lazy" lets the browser fetch photos up to 1,250 to 2,500 px below the screen, and while the list
// is still growing (rows of video, alerts and country blocks mount between the cards) the cards far down sit much
// closer to the screen for a moment, so twenty or more photos were fetched that nobody had scrolled to.
// useNear holds the photo back until its card is really near the screen: one shared observer, started once the
// page has had time to settle. Without IntersectionObserver (old browsers, tests) the photo loads as before.
import { useEffect, useRef, useState } from "react";

/** A transparent pixel: an <img> with no src would show its alt text over the card. */
export const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

let io: IntersectionObserver | null = null;
const waiting = new WeakMap<Element, () => void>();
function watch(el: Element, cb: () => void): () => void {
  if (!io) {
    io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const fn = waiting.get(e.target);
        waiting.delete(e.target); io?.unobserve(e.target);
        fn?.();
      }
    }, { rootMargin: "700px 300px" });
  }
  waiting.set(el, cb); io.observe(el);
  return () => { waiting.delete(el); io?.unobserve(el); };
}

/** [ref, near]: near is true at once when `now` is set, otherwise when the element comes within 700 px of the screen. */
export function useNear<T extends Element>(now: boolean, settleMs = 600) {
  const ref = useRef<T | null>(null);
  const [near, setNear] = useState(() => now || typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (near) return;
    const el = ref.current;
    if (!el) { setNear(true); return; }
    let off = () => {};
    const id = window.setTimeout(() => { off = watch(el, () => setNear(true)); }, settleMs);
    return () => { window.clearTimeout(id); off(); };
  }, [near, settleMs]);
  return [ref, near] as const;
}
