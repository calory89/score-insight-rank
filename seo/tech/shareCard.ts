// The share card of every page (og: and twitter: tags), completed after all the templates have run (2-dic-2026, SEO
// block 13). Before this, 9 of 10 page types shared without an image description, Spanish/English twins did not say
// the other language existed, articles were shared as "website" and a few pages pointed og:url somewhere else than
// their canonical. Nothing here changes what a page says; it only fills what the card leaves out.
//
//  1. og:image:alt and twitter:image:alt: the card's own title (our share images carry that title), when missing.
//  2. twitter:image when only og:image is set (X falls back, other readers of twitter: tags do not).
//  3. og:url = the canonical URL (one address per page in every share counter).
//  4. og:locale:alternate when the page has a twin in the other language (hreflang en/es).
//  5. og:type "article" with article:published_time / article:modified_time on pages whose JSON-LD is an Article.

/** The content of a meta tag as written in the HTML (still attribute-escaped), or undefined. */
const meta = (head: string, k: string) => new RegExp(`<meta (?:property|name)="${k}" content="([^"]*)"`).exec(head)?.[1];

const LOCALE = { en: "en_US", es: "es_ES" } as const;
/** Our own share cards, all 1200x630: /og-home.jpg, /og/deal/<slug>.jpg, /top/bali/og.jpg, /weather/og.jpg. */
const CARD = /^https:\/\/realhunt\.co\/(?:og-[\w-]+\.(?:jpg|png)|og\/[^"]+|(?:[\w-]+\/){1,2}og\.(?:jpg|png))(?:\?[^"]*)?$/;

function articleOf(head: string, html: string): { pub?: string; mod?: string } | null {
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let j: any; try { j = JSON.parse(m[1]); } catch { continue; }
    for (const o of (Array.isArray(j) ? j : j?.["@graph"] || [j])) {
      if (o && /^(Article|BlogPosting|NewsArticle)$/.test(String(o["@type"])) && o.datePublished) return { pub: String(o.datePublished), mod: o.dateModified ? String(o.dateModified) : undefined };
    }
  }
  void head; return null;
}

/** The page's HTML with its share card completed. */
export function withShareCard(pg: { html: string; lang: "en" | "es" }): string {
  let h = pg.html;
  const end = h.indexOf("</head>");
  if (end < 0) return h;
  const head = h.slice(0, end);
  const add: string[] = [];
  const img = meta(head, "og:image");
  const title = meta(head, "og:title") ?? /<title>([^<]*)<\/title>/.exec(head)?.[1] ?? "";
  const alt = meta(head, "og:image:alt") ?? title.replace(/\s*·\s*RealHunt$/, "").trim();
  if (img && alt && !meta(head, "og:image:alt")) add.push(`<meta property="og:image:alt" content="${alt}" />`);
  if (img && !meta(head, "twitter:image")) add.push(`<meta name="twitter:image" content="${img}" />`);
  if (img && alt && !meta(head, "twitter:image:alt")) add.push(`<meta name="twitter:image:alt" content="${alt}" />`);
  // 2b. twitter:title / twitter:description from the og: ones (the rentals pages had only og:)
  const ogd = meta(head, "og:description");
  if (title && !meta(head, "twitter:title")) add.push(`<meta name="twitter:title" content="${title}" />`);
  if (ogd && !meta(head, "twitter:description")) add.push(`<meta name="twitter:description" content="${ogd}" />`);
  if (img && !meta(head, "twitter:card")) add.push(`<meta name="twitter:card" content="summary_large_image" />`);
  // 2c. the 1200x630 size in the shared head (index.html) is only true of our share cards; a home's photo used as the
  // card (1067x800, 960 wide...) was announced as 1200x630. Without the size, Facebook and others read it from the image.
  if (img && !CARD.test(img)) h = h.replace(/<meta property="og:image:(?:width|height)" content="\d+"\s*\/?>\s*/g, "");
  // 3. og:url follows the canonical
  const canon = /<link rel="canonical" href="([^"]*)"/.exec(head)?.[1];
  const ogu = meta(head, "og:url");
  if (canon && ogu && canon !== ogu) h = h.replace(`<meta property="og:url" content="${ogu}"`, () => `<meta property="og:url" content="${canon}"`);
  // 4. the twin in the other language
  const other = pg.lang === "es" ? "en" : "es";
  if (!/og:locale:alternate/.test(head) && new RegExp(`<link rel="alternate" hreflang="${other}"`).test(head)) add.push(`<meta property="og:locale:alternate" content="${LOCALE[other]}" />`);
  // 5. articles
  const art = /<meta property="og:type" content="website"/.test(head) ? articleOf(head, h) : null;
  if (art) {
    h = h.replace(`<meta property="og:type" content="website"`, `<meta property="og:type" content="article"`);
    if (!/article:published_time/.test(head)) add.push(`<meta property="article:published_time" content="${art.pub}" />`);
    if (art.mod && !/article:modified_time/.test(head)) add.push(`<meta property="article:modified_time" content="${art.mod}" />`);
  }
  if (add.length) h = h.replace("</head>", () => add.join("") + "</head>");
  return h;
}
