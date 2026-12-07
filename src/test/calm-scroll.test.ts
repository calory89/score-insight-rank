import { describe, expect, it } from "vitest";
import { installCalmScroll } from "@/lib/calmScroll";

const fakeWindow = (reduce: boolean) => {
  const calls: any[] = [];
  class El { scrollIntoView(o?: any) { calls.push(["into", o]); } scrollTo(...a: any[]) { calls.push(["elTo", ...a]); } scrollBy(...a: any[]) { calls.push(["elBy", ...a]); } scroll(...a: any[]) { calls.push(["el", ...a]); } }
  const w: any = { matchMedia: (q: string) => ({ matches: reduce && q.includes("reduce") }), Element: El, scrollTo: (...a: any[]) => calls.push(["to", ...a]), scrollBy: (...a: any[]) => calls.push(["by", ...a]), scroll: (...a: any[]) => calls.push(["s", ...a]) };
  return { w, calls, El };
};

describe("no animated scrolling for visitors who ask for less motion (list of 1,000, items 44 and 539)", () => {
  it("leaves everything alone when motion is fine", () => {
    const { w, calls } = fakeWindow(false);
    expect(installCalmScroll(w)).toBe(false);
    w.scrollTo({ top: 0, behavior: "smooth" });
    expect(calls).toEqual([["to", { top: 0, behavior: "smooth" }]]);
  });
  it("turns every smooth scroll into an instant one, on the window and on elements, and keeps the other options", () => {
    const { w, calls, El } = fakeWindow(true);
    expect(installCalmScroll(w)).toBe(true);
    w.scrollTo({ top: 0, behavior: "smooth" });
    w.scrollBy({ left: 300, behavior: "smooth" });
    w.scrollTo(0, 120); // the two-number form has no behavior: untouched
    const el = new El() as any;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.scrollIntoView(); el.scrollIntoView(true);
    el.scrollBy({ left: 50, behavior: "smooth" });
    el.scrollTo({ top: 5, behavior: "instant" });
    expect(calls).toEqual([
      ["to", { top: 0, behavior: "auto" }], ["by", { left: 300, behavior: "auto" }], ["to", 0, 120],
      ["into", { behavior: "auto", block: "center" }], ["into", undefined], ["into", true],
      ["elBy", { left: 50, behavior: "auto" }], ["elTo", { top: 5, behavior: "instant" }],
    ]);
  });
  it("never throws where there is no window or no matchMedia", () => {
    expect(installCalmScroll(null)).toBe(false);
    expect(installCalmScroll({})).toBe(false);
  });
});
