// Round 8 (30-nov-2026): the country pages. What the page of a country carries, in English and Spanish, and that
// the other pages and languages stay as they were.
import { describe, it, expect } from "vitest";
import { listingRows, composeAll, listingPlan, listingCss, countryCss } from "../../seo/listings/build";
import { renderBody } from "../../seo/listings/page";
import { words8, boldLabel, PHONE_CARDS } from "../../seo/listings/round08";
import { en } from "../../seo/listings/pack.en";
import { es } from "../../seo/listings/pack.es";
import { PACKS } from "../../seo/langs/config";

const rows = listingRows();
const plan = listingPlan(rows);
const all = new Map<string, ReturnType<typeof composeAll>>();
const page = (P: typeof en, path: string) => { if (!all.has(P.lang)) all.set(P.lang, composeAll(plan, rows, P)); const { W, texts } = all.get(P.lang)!; const T = texts.get(path)!; return { T, h: renderBody(T, P, { css: "", colors: W.colors, updated: W.ctx.updated }) }; };

describe("round 8: country pages", () => {
  const { T, h } = page(en, "/homes/spain");
  it("has a line of numbers and links to its own sections, every one of which exists", () => {
    expect(h).toContain("data-ls-c");
    expect(h).toMatch(/<p class="ls-sum"><b>\d+ homes<\/b> <span>from €[\d,]+<\/span> <span>median €[\d,]+<\/span><\/p>/);
    const nav = h.match(/<nav class="ls-nav"[^>]*>(.*?)<\/nav>/)![1];
    const ids = [...nav.matchAll(/href="#([a-z]+)"/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThanOrEqual(5);
    for (const id of ids) expect(h, id).toContain(`<h2 id="${id}"`);
  });
  it("tiles lead somewhere: the cheapest home, the homes, the costs; the date is a line, not a tile", () => {
    const cheapest = T.rows[0];
    expect(h).toContain(`<dt>From</dt><dd><a href="/deal/${cheapest.slug}">`);
    expect(h).toMatch(/<div class="is-link is-(ok|warn)"><dt>Foreign buyers<\/dt><dd><a href="#costs">/);
    expect(h).not.toContain("<dt>Data of</dt>");
    expect(h).toMatch(/<p class="ls-note ls-asof">Data of \d+ \w+ \d{4}\. <a href="\/how-we-check-homes">/);
  });
  it("price bands say how many homes and which share of the list, with the numbers of the page", () => {
    const bands = [...h.matchAll(/<a href="(\/homes\/spain\/under-\d+)"><b>[^<]+<\/b><span>(\d+) homes · (?:(\d+)% of the list|under 1% of the list)<\/span>/g)];
    expect(bands.length).toBe(T.chips.length);
    for (const [, path, n, pct] of bands) {
      const chip = T.chips.find((c) => c[1] === path)!;
      expect(Number(n)).toBe(chip[2]);
      if (pct) expect(Number(pct)).toBe(Math.min(100, Math.round((chip[2]! / T.t2!.total) * 100)));
    }
  });
  it("keeps every home in the page and offers the rest on a phone with a button", () => {
    expect((h.match(/<ol class="ls-grid ls-rank">(.*?)<\/ol>/)![1].match(/<li/g) || []).length).toBe(T.cards.length);
    if (T.cards.length > PHONE_CARDS) expect(h).toContain(`Show ${T.cards.length - PHONE_CARDS} more homes</button>`);
  });
  it("regions carry a bar for their homes and every region stays in the table", () => {
    const t = h.match(/<table class="ls-ct ls-rt"[^>]*>(.*?)<\/table>/)![1];
    expect((t.match(/class="ls-n ls-bar" style="--w:\d+%"/g) || []).length).toBe(T.regionTable.length);
    if (T.regionTable.length > 15) expect(h).toContain(`Show all ${T.regionTable.length} regions`);
  });
  it("questions open and close, and each still has its H3 and its answer", () => {
    expect((h.match(/<details( open)?><summary><h3>/g) || []).length).toBe(T.faq.length);
    expect((h.match(/<details open>/g) || []).length).toBe(1);
  });
  it("ends with the alert as the main button, then the filter and the map", () => {
    expect(h).toMatch(/<p class="ls-cta"><a class="ls-btn is-primary" href="\/alerts\?country=Spain">[^<]+<\/a><a class="ls-btn " href="\/\?country=Spain#filters">[^<]+<\/a><a class="ls-btn " href="\/map\?country=Spain">/);
  });
  it("the Spanish twin says all of it in Spanish", () => {
    const s = page(es, "/homes/spain").h;
    expect(s).toMatch(/<p class="ls-sum"><b>\d+ viviendas<\/b> <span>desde [^<]+<\/span> <span>mediana [^<]+<\/span>/);
    expect(s).toMatch(/Ver \d+ viviendas más<\/button>/);
    expect(s).toMatch(/\d+ viviendas · (\d+ % de la lista|menos del 1 % de la lista)/);
    expect(s).not.toMatch(/Show all|more homes|of the list|On this page/);
    expect(s).not.toContain("—");
  }, 120000);
  it("other pages and other languages do not get the country blocks", () => {
    // round 9 gave the budget pages their own blocks (data-ls-b); a region page still has none of them
    const band = page(en, T.chips[0][1]).h;
    expect(band).not.toContain("data-ls-c"); expect(band).toContain("data-ls-b");
    const region = page(en, "/homes/spain/andalusia").h;
    expect(region).not.toMatch(/data-ls-c|data-ls-b|ls-nav|ls-bands|ls-cta|ls-faq8/);
    expect(words8("de")).toBeNull();
    const de = PACKS.de;
    if (de) { const d = composeAll(plan, rows, de); const t = d.texts.get("/homes/spain"); if (t) expect(renderBody(t, de, { css: "", colors: d.W.colors, updated: d.W.ctx.updated })).not.toMatch(/data-ls-c|ls-nav/); }
  }, 120000);
  it("the sentence about the order is one piece and facts start with their label in bold", () => {
    expect(h).toMatch(/<p class="ls-order"><span>Sorted by RealHunt score[^]*?<\/span>/);
    expect(boldLabel("Size: half of them")).toBe("<b>Size:</b> half of them");
    expect(boldLabel('<a href="/x">A: b</a>')).toBe('<a href="/x">A: b</a>');
    expect(boldLabel("3 of the 170 listings give no size.")).toBe("3 of the 170 listings give no size.");
  });
  it("only the page of a country carries the styles of its blocks; the shared sheet has the pills and the buttons", () => {
    const c8 = countryCss();
    for (const c of [".ls-nav", ".ls-bands", ".ls-rank", ".ls-faq8", ".ls-cta", ".ls-sum"]) { expect(c8, c).toContain(c); expect(listingCss(), c).not.toContain(c + "{"); }
    for (const c of [".ls-pill", ".ls-btn", ".ls-facts2"]) expect(listingCss(), c).toContain(c);
    const o = { css: "A", css8: "B{}", colors: {}, updated: "2026-11-30" };
    expect(renderBody(T, en, o)).toContain("<style>AB{}</style>");
    expect(renderBody(page(en, "/homes/spain/andalusia").T, en, o)).toContain("<style>A</style>");
    // round 9: a budget page carries the country sheet and its own
    expect(renderBody(page(en, T.chips[0][1]).T, en, { ...o, css9: "C{}" })).toContain("<style>AB{}C{}</style>");
  });
});
