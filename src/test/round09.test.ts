// Round 9 (30-nov-2026): the budget pages and the /cheap-houses family (seo/listings/round09.ts).
import { describe, it, expect } from "vitest";
import { words9, isBudgetPage, euroCap, capShare, bands9, step9, foot9, head9, kpi9, hubBands, hubChips, HUB_LINKS } from "../../seo/listings/round09";
import { words8 } from "../../seo/listings/round08";
import { en } from "../../seo/listings/pack.en";
import { es } from "../../seo/listings/pack.es";
import type { Text } from "../../seo/listings/page";

const id = (p: string) => p;
const T = (over: Partial<Text> = {}): Text => ({
  path: "/homes/spain/under-100000", kpi: [[en.kpi.homes, "77"], [en.kpi.from, "€39,000"], [en.kpi.median, "€85,000"], [en.kpi.ppsqm, "€981/m²"], [en.kpi.score, "94"]],
  chips: [["Under €80,000", "/homes/spain/under-80000", 35], ["Under €100,000", "/homes/spain/under-100000", 77], ["Under €150,000", "/homes/spain/under-150000", 113]],
  rows: [{ slug: "cheapest-home", price_eur: 39000 }], facts: ["a"], costsTitle: "Costs", faq: [["q", "a"]], more: [["By type", []]],
  footLinks: [["All 170 homes in Spain", "/homes/spain"], ["Email me new homes in Spain", "/alerts?country=Spain&max=100000"], ["Filter and sort these homes", "/?country=Spain&price=100000#filters"], ["All cheap house searches", "/cheap-houses"], ["Method", "/method"]],
  t2: { map: "/map?country=Spain" }, ...over,
} as unknown as Text);

describe("round 9: which pages", () => {
  it("budget pages and the cheap-houses family, never a country or a numbered page", () => {
    expect(isBudgetPage(T())).toBe(true);
    expect(isBudgetPage(T({ path: "/cheap-houses/with-pool" }))).toBe(true);
    expect(isBudgetPage(T({ path: "/homes/spain/3-bedroom/under-100000" }))).toBe(true);
    expect(isBudgetPage(T({ path: "/homes/spain" }))).toBe(false);
    expect(isBudgetPage(T({ path: "/homes/spain/andalusia" }))).toBe(false);
    expect(isBudgetPage(T({ path: "/homes/spain/under-100000/page/2" }))).toBe(false);
  });
  it("the budget in euros comes from the address; pounds and dollars give none", () => {
    expect(euroCap("/homes/spain/under-100000")).toBe(100000);
    expect(euroCap("/cheap-houses/with-pool-under-100000-in-spain")).toBe(100000);
    expect(euroCap("/cheap-houses/under-50000-pounds")).toBe(0);
    expect(euroCap("/cheap-houses/with-pool")).toBe(0);
  });
  it("the share of the budget stays between 2 and 100", () => {
    expect(capShare(39000, 100000)).toBe(39);
    expect(capShare(500, 100000)).toBe(2);
    expect(capShare(120000, 100000)).toBe(100);
    expect(capShare(50000, 0)).toBe(0);
  });
});

describe("round 9: the blocks", () => {
  const w = words9("en")!, w8 = words8("en")!;
  it("only English and Spanish have the words", () => { expect(words9("es")).toBeTruthy(); expect(words9("de")).toBeNull(); });
  it("the ladder marks the budget of the page and sizes each bar by its homes", () => {
    const h = bands9(T(), en, w, id);
    expect(h).toContain('href="/homes/spain/under-100000" aria-current="page"');
    expect(h).toContain("77 homes · This page");
    expect(h).toContain("--w:100%"); expect(h).toContain(`--w:${Math.round((35 / 113) * 100)}%`);
    expect(h.match(/aria-current/g)).toHaveLength(1);
  });
  it("the step up says how many homes it adds, from the counts of the page", () => {
    const h = step9(T(), w, id);
    expect(h).toContain("Lower: under €80,000"); expect(h).toContain("35 homes");
    expect(h).toContain("Raise it: under €150,000"); expect(h).toContain("36 more homes");
  });
  it("no step up from the highest budget, no step at all when the page is not one of the budgets", () => {
    const top = step9(T({ path: "/homes/spain/under-150000" }), w, id);
    expect(top).toContain("Lower"); expect(top).not.toContain("Raise it");
    expect(step9(T({ path: "/cheap-houses/with-pool" }), w, id)).toBe("");
  });
  it("one more home is singular, in both languages", () => {
    expect(w.more(1)).toBe("1 more home"); expect(words9("es")!.more(1)).toBe("1 vivienda más"); expect(words9("es")!.more(36)).toBe("36 viviendas más");
  });
  it("the end of the page: the alert first, then the filter, the country and the map; the rest stay links", () => {
    const h = foot9(T(), en, id);
    expect(h.indexOf("/alerts")).toBeLessThan(h.indexOf("#filters"));
    expect(h).toMatch(/class="ls-btn is-primary" href="\/alerts/);
    expect(h).toContain('href="/map?country=Spain"');
    expect(h).toMatch(/<p class="ls-links"><a href="\/cheap-houses">/);
    const g = foot9(T({ footLinks: [["All cheap house searches", "/cheap-houses"], ["Method", "/method"]] }), en, id);
    expect(g).not.toContain("is-primary"); expect(g).toContain('href="/method"');
  });
  it("the row of links follows the sections the page has", () => {
    const h = head9(T(), en, w8, w);
    expect(h).toContain("<b>77 homes</b>"); expect(h).toContain("from €39,000");
    expect([...h.matchAll(/<a href="(#[a-z]+)"/g)].map((m) => m[1])).toEqual(["#budget", "#homes", "#compare", "#facts", "#costs", "#faq", "#more"]);
    expect(head9(T({ chips: [], faq: [] }), en, w8, w)).not.toContain("#budget");
  });
  it("the tiles: From opens the cheapest home, the median stays a plain tile", () => {
    const h = kpi9(T(), en, id);
    expect(h).toContain('<a href="/deal/cheapest-home">€39,000</a>');
    expect(h).toContain("<div><dt>Median price</dt><dd>€85,000</dd></div>");
  });
  it("Spanish words for the same blocks", () => {
    const TE = T({ kpi: [[es.kpi.homes, "77"]], chips: [["Menos de 80.000 €", "/homes/spain/under-80000", 35], ["Menos de 100.000 €", "/homes/spain/under-100000", 77], ["Menos de 150.000 €", "/homes/spain/under-150000", 113]] });
    expect(bands9(TE, es, words9("es")!, id)).toContain("77 viviendas · Esta página");
    expect(step9(TE, words9("es")!, id)).toContain("Subir: menos de 150.000 €");
  });
});

describe("round 9: /cheap-houses", () => {
  const w = words9("en")!, w8 = words8("en")!;
  const items = (n: number) => Array.from({ length: n }, (_, i) => ({ label: `Search ${i}`, path: `/cheap-houses/s-${i}`, n: i + 1 }));
  it("budget cards with a bar, nothing when the group is empty", () => {
    expect(hubBands("In euros", [], w)).toBe("");
    const h = hubBands("In euros", [{ label: "Under €20,000", path: "/cheap-houses/under-20000", n: 14 }, { label: "Under €100,000", path: "/cheap-houses/under-100000", n: 513 }], w);
    expect(h).toContain("14 homes"); expect(h).toContain("--w:3%"); expect(h).toContain("--w:100%");
  });
  it("a long group is folded with a button that says how many it holds; a short one is not", () => {
    const long = hubChips("g", "By feature", items(HUB_LINKS + 10), w8);
    expect(long).toContain("data-cut"); expect(long).toContain(`Show all ${HUB_LINKS + 10}`); expect(long.match(/class="ls-chip"/g)).toHaveLength(HUB_LINKS + 10);
    const short = hubChips("g", "By feature", items(HUB_LINKS + 3), w8);
    expect(short).not.toContain("data-cut"); expect(short).not.toContain("<button");
  });
});
