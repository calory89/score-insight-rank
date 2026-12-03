// Round 43 (3-dic-2026): six new countries kept their English names in German, French, Dutch, Polish and Russian
// titles ("Häuser zum Kauf in Finland"). Every country with homes needs its name in every language's pack.
import { expect, it } from "vitest";
import { listingRows } from "../../seo/listings/build";
import { COUNTRY as DE } from "../../seo/listings/pack.de";
import { COUNTRY as FR } from "../../seo/listings/pack.fr";
import { COUNTRY as NL } from "../../seo/listings/pack.nl";
import { COUNTRY as PL } from "../../seo/listings/pack.pl";
import { COUNTRY as RU } from "../../seo/listings/pack.ru";

it("every country with homes has its name in de, fr, nl, pl and ru", () => {
  const countries = [...new Set(listingRows().map((r: any) => String(r.country || "")).filter(Boolean))];
  for (const [lang, map] of Object.entries({ de: DE, fr: FR, nl: NL, pl: PL, ru: RU })) {
    expect(countries.filter((c) => !map[c]), lang).toEqual([]);
  }
});
