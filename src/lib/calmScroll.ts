// 7-dic-2026 (list of 1,000, items 44 and 539): visitors who ask their system for less motion get no animated
// scrolling. The style sheets already stop animations and transitions for them; this does the same for the scrolls
// the app starts itself (about 25 places ask for behavior "smooth"): each becomes an instant one.
type Opt = { behavior?: string } & Record<string, unknown>;
const calm = (o: unknown) => (o && typeof o === "object" && (o as Opt).behavior === "smooth" ? { ...(o as Opt), behavior: "auto" } : o);

/** Wraps the scroll methods of the window and of every element. Returns whether it did (false: motion is fine). */
export function installCalmScroll(w: any = typeof window !== "undefined" ? window : null): boolean {
  try {
    if (!w?.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
    const wrap = (obj: any, names: string[], self?: any) => {
      if (!obj) return;
      for (const n of names) {
        const f = obj[n];
        if (typeof f !== "function") continue;
        obj[n] = function (this: any, ...a: any[]) { return f.apply(this ?? self, a.length === 1 ? [calm(a[0])] : a); };
      }
    };
    wrap(w, ["scrollTo", "scrollBy", "scroll"], w);
    wrap(w.Element?.prototype, ["scrollTo", "scrollBy", "scroll", "scrollIntoView"]);
    return true;
  } catch { return false; }
}
