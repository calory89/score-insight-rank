import { describe, it, expect } from "vitest";
import { scaleOf, simulate, personal, medals, nearlyFree, why } from "@/community/notaLogic";

const rows = Array.from({ length: 120 }, (_, i) => ({
  slug: "h" + i, country: i < 12 ? "Bolivia" : "Spain", price_eur: 30000 + i * 1000, sqm: 80 + (i % 40) * 5,
  nota: 70 + (i % 29), dims: { price: 100 - (i % 100), value: 50 + (i % 50), space: i % 100, condition: 65, extras: 50 + (i % 40) },
}));

describe("notaLogic", () => {
  it("scale goes from the lowest to the highest average", () => {
    const s = scaleOf(rows)!; expect(s.lo).toBeLessThan(s.hi);
  });
  it("simulator at 0% keeps the grade and a cheaper price never lowers it", () => {
    const h = rows[50];
    expect(simulate(rows, h, 0)!.grade).toBe(h.nota);
    expect(simulate(rows, h, -0.3)!.grade).toBeGreaterThanOrEqual(h.nota);
    expect(simulate(rows, h, -0.3)!.price).toBe(Math.round(h.price_eur * 0.7));
  });
  it("own weights: ignoring everything but price follows the price part", () => {
    const cheap = personal(rows, rows[0], { price: 3, value: 0, space: 0, condition: 0, extras: 0 })!;
    const dear = personal(rows, rows[99], { price: 3, value: 0, space: 0, condition: 0, extras: 0 })!;
    expect(cheap).toBeGreaterThan(dear);
  });
  it("medals are only the ones the home holds", () => {
    const m = medals(rows, rows[0]).map((x) => x.k);
    expect(m).toContain("cheapest-country");
    expect(medals(rows, rows[5]).map((x) => x.k)).not.toContain("cheapest-country");
  });
  it("nearly free = lowest 5% of price per m² in the world", () => {
    const byPpm = [...rows].sort((a, b) => a.price_eur / a.sqm - b.price_eur / b.sqm);
    expect(nearlyFree(rows, byPpm[0])).toBe(true);
    expect(nearlyFree(rows, byPpm[100])).toBe(false);
  });
  it("why gives three sentences with the grade, in Spanish and English, without em dashes", () => {
    for (const es of [true, false]) { const w = why(rows[10], 60, es); expect(w).toHaveLength(3); expect(w[0]).toContain(String(rows[10].nota)); expect(w.join(" ")).not.toContain("—"); }
  });
});
