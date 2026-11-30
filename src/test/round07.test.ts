// Round 7 (29-nov-2026): the count sentence, what a sort is called, and the recent searches kept on the device.
import { describe, it, expect, beforeEach } from "vitest";
import { resultsLabel, sortSaid, pushRecent, dropRecent, recentSearches, filterCount } from "@/community/round07";

describe("search and filters, round 7", () => {
  beforeEach(() => localStorage.clear());
  it("says the count as a sentence, singular and plural, with the countries", () => {
    expect(resultsLabel(1, "")).toBe("1 home");
    expect(resultsLabel(1234, "Spain")).toBe("1,234 homes in Spain");
    expect(resultsLabel(7, "Spain,Italy,Greece")).toBe("7 homes in Spain, Italy and Greece");
  });
  it("names every sort, and nothing for one it does not know", () => {
    expect(sortSaid("price_asc")).toBe("cheapest first");
    expect(sortSaid("nonsense")).toBe("");
  });
  it("keeps the last five searches, newest first, without repeats", () => {
    for (const s of ["a1", "b2", "c3", "d4", "e5", "f6", "B2 "]) pushRecent(s);
    expect(recentSearches()).toEqual(["B2", "f6", "e5", "d4", "c3"]);
    expect(dropRecent("f6")).toEqual(["B2", "e5", "d4", "c3"]);
    expect(pushRecent(" ")).toEqual(["B2", "e5", "d4", "c3"]);
  });
  it("counts the filters that are on, not the sort", () => {
    expect(filterCount({ country: "Spain,Italy", min_beds: 3, sort: "price_asc" })).toBe(3);
    expect(filterCount({ sort: "new" })).toBe(0);
  });
});
