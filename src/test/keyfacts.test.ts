import { describe, expect, it } from "vitest";
import { keyFacts, barPlace } from "@/community/keyfactsLogic";
import { fmtDay, dateLocale } from "@/lib/dates";

describe("key facts row on a home page", () => {
  it("shows size, price per m², bedrooms and score when all are known", () => {
    const f = keyFacts({ price_eur: 249000, sqm: 108, bedrooms: 2 }, 84);
    expect(f.map((x) => x.k)).toEqual(["sqm", "per", "beds", "score"]);
    expect(f[0].value).toBe("108 m²");
    expect(f[1].value).toBe("€2,306");
    expect(f[2].value).toBe("2");
    expect(f[3].value).toBe("84");
  });
  it("leaves out a tile whose number is missing, never invents one", () => {
    expect(keyFacts({ price_eur: 90000, sqm: null, bedrooms: null }, null)).toEqual([]);
    expect(keyFacts({ price_eur: null, sqm: 80, bedrooms: 0 }).map((x) => x.k)).toEqual(["sqm", "beds"]);
    expect(keyFacts({ price_eur: 90000, sqm: 0, bedrooms: 3 }, 0).map((x) => x.k)).toEqual(["beds"]);
  });
});

describe("place in the phone action bar", () => {
  it("is the town and the country, not the cut full location", () => {
    expect(barPlace({ location_name: "Balatonlelle, Somogy (Lake Balaton)", country: "Hungary" })).toBe("Balatonlelle, Hungary");
    expect(barPlace({ location_name: "Arcidosso (Grosseto), Tuscany", country: "Italy" })).toBe("Arcidosso, Italy");
  });
  it("falls back sensibly", () => {
    expect(barPlace({ location_name: "", country: "Spain" })).toBe("Spain");
    expect(barPlace({ location_name: "Malta", country: "Malta" })).toBe("Malta");
    expect(barPlace({ location_name: "Peglio", country: null })).toBe("Peglio");
  });
});

describe("dates in the language of the page", () => {
  it("uses Spanish on Spanish pages and English elsewhere", () => {
    expect(dateLocale("es")).toBe("es-ES");
    expect(dateLocale("en")).toBe("en-GB");
    expect(fmtDay("2026-11-20", { lang: "en" })).toBe("20 Nov 2026");
    expect(fmtDay("2026-11-20", { lang: "es" })).toBe("20 nov 2026");
    expect(fmtDay("2026-11-20", { lang: "es", long: true })).toBe("20 de noviembre de 2026");
    expect(fmtDay("2026-11-20", { lang: "en", long: true })).toBe("20 November 2026");
  });
  it("gives nothing for bad input", () => {
    expect(fmtDay(null)).toBe("");
    expect(fmtDay("not a date")).toBe("");
  });
});

describe("square feet for US and UK homes (list of 1,000, idea 45)", () => {
  it("adds the size in square feet only where buyers read it", () => {
    expect(keyFacts({ price_eur: 200000, sqm: 150, bedrooms: 3, country: "United States" })[0]).toMatchObject({ k: "sqm", value: "150 m²", sqft: 1615 });
    expect(keyFacts({ price_eur: 200000, sqm: 90, country: "United Kingdom" })[0].sqft).toBe(969);
    expect(keyFacts({ price_eur: 200000, sqm: 150, country: "Spain" })[0].sqft).toBeUndefined();
  });
});

import { plotSqm, plotLabel, oneRoom } from "@/community/keyfactsLogic";
describe("plot from the listing text (list of 1,000, item 187)", () => {
  it("reads m² plots and hectares, and leaves sizes alone", () => {
    expect(plotSqm("A villa on a 1,520 m² plot near Balle")).toBe(1520);
    expect(plotSqm("It sits on a plot of 9,200 m² in green surroundings")).toBe(9200);
    expect(plotSqm("202 m² over two floors on 5.7 hectares of land")).toBe(57000);
    expect(plotSqm("A house of 155 m² with a garage")).toBeNull();
  });
  it("adds a plot tile only when the plot is bigger than the home", () => {
    const f = keyFacts({ price_eur: 60000, sqm: 220, title: "Farmhouse", why_great: "220 m² on a 9,200 m² plot outside Fjerritslev." });
    const p = f.find((x) => x.k === "plot");
    expect(p?.value).toBe("9,200 m²");
    expect(p?.pitches).toBe(1.3);
  });
});

describe("words under the key facts (7-dic-2026)", () => {
  it("names the plot and, for a big one, the football pitches, in English and in Spanish", () => {
    expect(plotLabel(undefined, false)).toBe("Plot");
    expect(plotLabel(undefined, true)).toBe("Parcela");
    expect(plotLabel(2.1, false)).toBe("Plot, about 2.1 football pitches");
    expect(plotLabel(2.1, true)).toBe("Parcela, unos 2,1 campos de fútbol");
    expect(plotLabel(1, false)).toBe("Plot, about one football pitch");
    expect(plotLabel(1, true)).toBe("Parcela, como un campo de fútbol");
    expect(plotLabel(0.8, false)).toBe("Plot, about 0.8 of a football pitch");
    expect(plotLabel(0.8, true)).toBe("Parcela, unos 0,8 campos de fútbol");
  });
  it("says Bedroom and Bathroom for one", () => {
    expect(oneRoom("beds", false)).toBe("Bedroom");
    expect(oneRoom("baths", false)).toBe("Bathroom");
    expect(oneRoom("beds", true)).toBe("Dormitorio");
    expect(oneRoom("baths", true)).toBe("Baño");
  });
});

import { savedSlugs } from "@/community/mapLogic";
describe("saved homes marked on the map (item 733)", () => {
  it("reads the slugs saved in this browser and survives bad data", () => {
    expect([...savedSlugs(JSON.stringify([{ id: "1", slug: "dk-a" }, { id: "2", slug: "es-b" }, { id: "3" }]))]).toEqual(["dk-a", "es-b"]);
    expect(savedSlugs("not json").size).toBe(0);
    expect(savedSlugs(null).size).toBe(0);
  });
});
