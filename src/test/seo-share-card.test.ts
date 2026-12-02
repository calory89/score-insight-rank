// SEO block 13 (2-dic-2026): the share card completed after the templates (seo/tech/shareCard.ts) and the price said
// once in a home's description (seo/polishMeta.ts dedupePrice).
import { describe, it, expect } from "vitest";
import { withShareCard } from "../../seo/tech/shareCard";
import { dedupePrice, polishDesc } from "../../seo/polishMeta";

const page = (head: string) => `<!doctype html><html><head><title>Homes in Spain · RealHunt</title>${head}</head><body><div id="root"></div></body></html>`;

describe("share card", () => {
  it("adds the image description, twitter tags and the card type when they are missing", () => {
    const h = withShareCard({ lang: "en", html: page(`<meta property="og:title" content="Homes in Spain · RealHunt" /><meta property="og:description" content="A &quot;list&quot;." /><meta property="og:image" content="https://realhunt.co/a.jpg" />`) });
    expect(h).toContain('<meta property="og:image:alt" content="Homes in Spain" />');
    expect(h).toContain('<meta name="twitter:image" content="https://realhunt.co/a.jpg" />');
    expect(h).toContain('<meta name="twitter:image:alt" content="Homes in Spain" />');
    expect(h).toContain('<meta name="twitter:title" content="Homes in Spain · RealHunt" />');
    expect(h).toContain('<meta name="twitter:description" content="A &quot;list&quot;." />');
    expect(h).toContain('<meta name="twitter:card" content="summary_large_image" />');
  });
  it("keeps what is there and adds nothing twice", () => {
    const once = withShareCard({ lang: "en", html: page(`<meta property="og:title" content="A" /><meta property="og:image" content="x.jpg" /><meta property="og:image:alt" content="The photo" />`) });
    expect(withShareCard({ lang: "en", html: once })).toBe(once);
    expect(once).toContain('<meta name="twitter:image:alt" content="The photo" />');
  });
  it("keeps the 1200x630 size only on our own share cards", () => {
    const dims = `<meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />`;
    const photo = withShareCard({ lang: "en", html: page(`<meta property="og:image" content="https://realhunt.co/finds/a-0.webp" />${dims}`) });
    expect(photo).not.toContain("og:image:width");
    const card = withShareCard({ lang: "en", html: page(`<meta property="og:image" content="https://realhunt.co/top/bali/og.jpg" />${dims}`) });
    expect(card).toContain('og:image:width" content="1200"');
    expect(withShareCard({ lang: "en", html: page(`<meta property="og:image" content="https://realhunt.co/og/deal/x.jpg?v=3" />${dims}`) })).toContain("og:image:height");
  });
  it("points og:url at the canonical and names the twin language", () => {
    const h = withShareCard({ lang: "es", html: page(`<link rel="canonical" href="https://realhunt.co/es/a" /><meta property="og:url" content="https://realhunt.co/a" /><link rel="alternate" hreflang="en" href="https://realhunt.co/a" />`) });
    expect(h).toContain('<meta property="og:url" content="https://realhunt.co/es/a"');
    expect(h).toContain('<meta property="og:locale:alternate" content="en_US" />');
  });
  it("shares an article as an article, with its dates", () => {
    const ld = `<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","headline":"X","datePublished":"2026-11-02","dateModified":"2026-11-20"}</script>`;
    const h = withShareCard({ lang: "en", html: page(`<meta property="og:type" content="website" />${ld}`) });
    expect(h).toContain('<meta property="og:type" content="article"');
    expect(h).toContain('<meta property="article:published_time" content="2026-11-02" />');
    expect(h).toContain('<meta property="article:modified_time" content="2026-11-20" />');
  });
});

describe("a price said once", () => {
  it("drops the rounded price of the title when the exact one follows", () => {
    expect(dedupePrice("198 m² family villa near the Limfjord for under €80k for €79,800. Ranum, North Jutland.")).toBe("198 m² family villa near the Limfjord for €79,800. Ranum, North Jutland.");
    expect(dedupePrice("Renovated two-room flat for €39,000 in Saint-Étienne for €39,000. Loire.")).toBe("Renovated two-room flat in Saint-Étienne for €39,000. Loire.");
    expect(dedupePrice("Casa por menos de 80.000 € por 79.800 €. Ranum.")).toBe("Casa por 79.800 €. Ranum.");
  });
  it("leaves a single price alone", () => {
    expect(dedupePrice("Village house in Terque for €79,500. Almería, Spain.")).toBe("Village house in Terque for €79,500. Almería, Spain.");
    expect(polishDesc("Fjord-view villa with a big garden in Thy for €66k for €65,900. Thy, Denmark.", { lang: "en", kind: "deal", title: "x" })).not.toMatch(/€66k/);
  });
});
