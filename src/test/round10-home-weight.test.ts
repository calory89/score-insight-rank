// Round 10 (30-nov-2026): the home page went over its weight limit on a first visit because photos far below the
// screen were fetched while the list was still growing. These checks keep the fix in place.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
const read = (p: string) => fs.readFileSync(p, "utf8");

describe("round 10: photos far down the home page wait until they are near the screen", () => {
  it("cards from the seventh on hold their photo back", () => {
    const cards = read("src/community/homecards.tsx");
    expect(cards).toMatch(/useNear<HTMLImageElement>\(pos <= 6\)/);
    expect(cards).toMatch(/src=\{near \? thumb\(img\) : BLANK\}/);
    expect(cards).toMatch(/srcSet=\{near \? cardSrcSet\(img\) : undefined\}/);
  });
  it("the first cards still load at once and the first one keeps its priority", () => {
    const cards = read("src/community/homecards.tsx");
    expect(cards).toMatch(/loading=\{pos <= 3 \? "eager" : "lazy"\}/);
    expect(cards).toMatch(/fetchPriority=\{pos === 1 \? "high" : "auto"\}/);
  });
  it("the row of tours and the best home of each country wait too", () => {
    expect(read("src/community/round06.tsx")).toMatch(/<NearThumb src=\{img\} now=\{n < 3\} \/>/);
    expect(read("src/community/scores.tsx")).toMatch(/<NearThumb src=\{r\.image_urls\[0\]\}/);
  });
  it("without IntersectionObserver every photo loads as before", () => {
    expect(read("src/community/nearimg.ts")).toMatch(/now \|\| typeof IntersectionObserver === "undefined"/);
  });
  it("a photo that is held back shows a blank pixel, never its alt text or a broken image", () => {
    const near = read("src/community/nearimg.ts");
    expect(near).toMatch(/export const BLANK = "data:image\/gif;base64,/);
    expect(read("src/community/thumbimg.tsx")).toMatch(/onError=\{\(e\) => \{ if \(near\) onThumbError/);
  });
  it("the weight limit of the home page was not raised", () => {
    expect(JSON.parse(read("seo/tech/perf-budget.json")).live.home.kb).toBe(2000);
  });
});
