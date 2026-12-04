// 4-dic-2026 (Carlos, ideas 24, 25, 30): living in the home's country next to the buyer's own, from World Bank data
// (src/data/wb-countries.json, each figure with its year). Price level = PPP for household consumption divided by the
// market exchange rate (US = 1): how much the same everyday basket costs in a common currency.
export type WB = { iso2: string; plr?: number; plr_year?: number; hom?: number; hom_year?: number; net?: number; net_year?: number };

/** A price level only when it is recent enough to mean something (prices move fast where inflation is high). */
export const plrOf = (c: WB | undefined, minYear = 2022): number | null => (c && typeof c.plr === "number" && (c.plr_year || 0) >= minYear && c.plr > 0 ? c.plr : null);

/** Everyday prices there as a percentage of prices at home: 57 means the same things cost 57 % there. */
export function priceRatio(home: WB | undefined, there: WB | undefined): number | null {
  const a = plrOf(home), b = plrOf(there);
  return a && b ? Math.round((b / a) * 100) : null;
}

/** The monthly amount there that buys what `salary` buys at home (same currency). */
export function sameLife(salary: number, home: WB | undefined, there: WB | undefined): number | null {
  const a = plrOf(home), b = plrOf(there);
  if (!a || !b || !(salary > 0)) return null;
  const v = salary * (b / a);
  return v >= 1000 ? Math.round(v / 10) * 10 : Math.round(v);
}

/** The buyer's country guessed only from the page language, until they pick one. */
export const defaultHome = (es: boolean) => (es ? "Spain" : "United States");
