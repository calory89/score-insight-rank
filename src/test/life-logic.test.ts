import { describe, expect, it } from "vitest";
import data from "@/data/wb-countries.json";
import { priceRatio, sameLife, plrOf, defaultHome } from "@/community/lifeLogic";
const W: any = (data as any).countries;

describe("living there (ideas 24, 25, 30)", () => {
  it("has every country of today's homes", () => {
    for (const c of ["Spain", "Bolivia", "Czech Republic", "Turkey", "Egypt", "United States", "Paraguay"]) expect(W[c], c).toBeTruthy();
  });
  it("compares everyday prices", () => {
    expect(priceRatio({ iso2: "A", plr: 0.8, plr_year: 2025 }, { iso2: "B", plr: 0.4, plr_year: 2025 })).toBe(50);
    expect(priceRatio({ iso2: "A", plr: 0.8, plr_year: 2025 }, { iso2: "B", plr: 0.4, plr_year: 2020 })).toBeNull();
    const r = priceRatio(W.Spain, W.Bolivia)!; expect(r).toBeGreaterThan(30); expect(r).toBeLessThan(90);
  });
  it("turns a monthly spend into the same life there", () => {
    expect(sameLife(2000, { iso2: "A", plr: 0.8, plr_year: 2025 }, { iso2: "B", plr: 0.4, plr_year: 2025 })).toBe(1000);
    expect(sameLife(0, W.Spain, W.Bolivia)).toBeNull();
  });
  it("drops stale price levels", () => expect(plrOf({ iso2: "AR", plr: 0.45, plr_year: 2021 })).toBeNull());
  it("guesses the home country only from the language", () => { expect(defaultHome(true)).toBe("Spain"); expect(defaultHome(false)).toBe("United States"); });
});
