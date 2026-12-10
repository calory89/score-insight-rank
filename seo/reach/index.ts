// Reach (15-nov-2026): what makes the site easy to read, quote and find outside Google's ten blue links.
// AI assistants and answer engines, feeds and aggregators, Google Discover/News/Images, Bing and the engines that use
// its index. Ideas 691-780 and 911-940 of the organic list. What the owner has to do by hand: docs/seo/owner-steps.md.
//
// Three entry points, in the order the build runs them:
//   writeReach()   from seo/prerender.ts (English run), before the Spanish twins: the five pages under /research
//                  (seo/reach/pages.ts), the data files (seo/reach/data.ts) and the feeds (seo/reach/feeds.ts).
//   finishReach()  from the end of seo/prerender.ts, when every page is on disk and before seo/polish.ts: links to
//                  the new pages from /research and /for-ai, the company address on /contact.
//   reachAfter()   a Vite plugin placed after seo/polish.ts, when it is known which pages are indexable: llms.txt in
//                  each language, machine-readable dates, the news and video sitemaps, robots.txt, releases.json.
import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { localizeRows } from "../../src/community/seo2data";
import { LICENSE, ORG, SITE, type Lang, type PageFn } from "../assetsKit";
import { countryFacts, writeDataFiles, type Row } from "./data";
import { videoLd, withVideo, writeFeeds, writeSpecialSitemaps, type Post } from "./feeds";
import { REACH_PAGES, writeReachPages } from "./pages";
import { portalDirectory } from "./portals";
import { writeHomesJsonl } from "./more";
import { htmlToText, writeLlmsByCountry, wrongLanguageLines } from "../llmsFull";
import { builtAt, changedToday, checkLlmsUrls, countryOrder, fileReport, FILE_NOTES, figuresPdf, fixLlmsHead, insertBefore, intentSections, llmsFullSize, scoreRange, writeAnswers, writeDataReadme, writeOpenData } from "./ai";
import { siteCounts } from "../listings/counts";
import { median } from "../listings/facts";
import { esPlace } from "../../src/lib/lang";
import { isGone } from "../../src/community/n9/status";
import { TRUST_PAGES } from "../trustPages";

export type ReachCtx = { root: string; page: PageFn; rows: Row[]; dest: Record<string, any>; guides: Record<string, any>; today: string; image: string };
const readJson = (f: string, d: any = {}) => { const p = path.resolve(process.cwd(), f); try { return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : d; } catch { return d; } };
/** 10-dic-2026: every research article, newest first, with its one-line summary, so an assistant can cite the study itself. */
function researchSection(lang: "en" | "es", ok: (u: string) => boolean): string {
  const posts = (readJson(lang === "es" ? "src/data/blog-es.json" : "src/data/blog.json", []) as any[])
    .filter((p) => p?.slug && /^[a-z0-9-]+$/.test(p.slug)).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const base = lang === "es" ? `${SITE}/es/blog/` : `${SITE}/blog/`;
  const lines = posts.filter((p) => ok(base + p.slug)).map((p) => `- [${String(p.title).replace(/[\[\]]/g, "")}](${base}${p.slug}) (${p.date}): ${String(p.desc || "").replace(/\s+/g, " ").trim()}`);
  if (!lines.length) return "";
  return (lang === "es" ? "## Estudios y artículos\n\nCada artículo usa solo casas y cifras de RealHunt, con la fecha de los datos.\n\n" : "## Research articles\n\nEach article uses only RealHunt homes and figures, dated.\n\n") + lines.join("\n") + "\n\n";
}
/** The company behind the site, as printed on its legal pages (src/lib/rh.ts COMPANY). */
export const COMPANY = { legalName: "Equinox Investment Group LLC", street: "30 N Gould St Ste N", city: "Sheridan", region: "WY", postalCode: "82801", country: "US", countryName: "United States" };

export function writeReach(c: ReachCtx): { pages: number; files: number } {
  const rows = c.rows.filter((r) => r?.slug && r.price_eur > 0);
  const has = (p: string) => fs.existsSync(path.join(c.root, p.replace(/^\/+/, ""), "index.html"));
  const destEs = localizeRows(c.dest, readJson("src/data/destinations-es.json")), guidesEs = localizeRows(c.guides, readJson("src/data/guides-es.json"));
  const facts: Record<Lang, ReturnType<typeof countryFacts>> = { en: countryFacts(rows, c.dest, c.guides, has), es: countryFacts(rows, destEs, guidesEs, has) };
  const files = writeDataFiles(c.root, facts, rows, c.today) + (writeHomesJsonl(c.root, rows, c.today) ? 1 : 0);
  const pages = writeReachPages({ root: c.root, page: c.page, rows, facts, portals: portalDirectory(), today: c.today, image: c.image, has });
  return { pages, files };
}

const edit = (root: string, rel: string, fn: (h: string) => string): boolean => { const f = path.join(root, rel); if (!fs.existsSync(f)) return false; const a = fs.readFileSync(f, "utf8"); const b = fn(a); if (b !== a) fs.writeFileSync(f, b); return b !== a; };

/** Runs when every page and every Spanish twin is on disk, before seo/polish.ts reads them. */
export function finishReach(root: string, rows: Row[], today: string) {
  const out = { linked: 0, feeds: 0, contact: 0, dated_posts: 0, weekly_post_linked: 0 };
  const has = (p: string) => fs.existsSync(path.join(root, p.replace(/^\/+/, ""), "index.html"));
  // feeds are written here because the Spanish ones only carry homes and posts whose Spanish page exists
  out.feeds = writeFeeds({ root, rows: rows.filter((r) => r?.slug && r.price_eur > 0), posts: readJson("src/data/blog.json", []), postsEs: readJson("src/data/blog-es.json", []), today, has }).length;

  // the data hub lists the new pages, so they are two clicks from the front page in both languages
  const names: Record<Lang, [string, string, string][]> = {
    en: [["property-portals", "Property portals by country", "a directory with a link to each one"], ["country-facts", "Key facts for buying a home, country by country", "dated sentences and a fact sheet per country"], ["open-data", "Open data", "the files, their licence and how to read them"], ["data-changelog", "What changed in the data", "homes added day by day"], ["find-homes", "Find homes by country and price", "a search with an address you can share"]],
    es: [["property-portals", "Portales inmobiliarios por país", "un directorio con el enlace de cada uno"], ["country-facts", "Datos clave para comprar casa, país por país", "frases con fecha y una hoja de datos por país"], ["open-data", "Datos abiertos", "los archivos, su licencia y cómo leerlos"], ["data-changelog", "Novedades en los datos", "las casas añadidas día a día"], ["find-homes", "Buscar casas por país y precio", "una búsqueda con una dirección que se puede compartir"]],
  };
  for (const [lang, base] of [["en", ""], ["es", "es/"]] as [Lang, string][]) {
    const pre = lang === "es" ? "/es" : "";
    const list = names[lang].filter(([s]) => has(`${base}research/${s}`));
    if (!list.length) continue;
    const block = `<section data-reach-more><h2>${lang === "es" ? "Directorios, archivos y registro de datos" : "Directories, files and the data log"}</h2><ul>${list.map(([s, n, d]) => `<li><a href="${pre}/research/${s}">${n}</a>: ${d}</li>`).join("")}</ul></section>`;
    if (edit(root, `${base}research/index.html`, (h) => (h.includes("data-reach-more") ? h : h.replace(/(<script src="\/rh-assets\.js" defer><\/script><\/main>)/, () => block + `<script src="/rh-assets.js" defer></script></main>`)))) out.linked++;
    const ai = `<p data-reach-ai>${lang === "es"
      ? `Además: un archivo por país con sus datos clave y todas sus casas (<a href="/data/countries/index.json">/data/countries/index.json</a>), la descripción de todos los archivos en <a href="/openapi.json">/openapi.json</a>, el <a href="${pre}/research/property-portals">directorio de portales por país</a>, las <a href="${pre}/research/country-facts">frases con fecha de cada país</a> y la guía de <a href="${pre}/research/open-data">datos abiertos</a>. El índice en español está en <a href="/es/llms.txt">/es/llms.txt</a>.`
      : `Also: one file per country with its key facts and every home (<a href="/data/countries/index.json">/data/countries/index.json</a>), a description of every file at <a href="/openapi.json">/openapi.json</a>, the <a href="/research/property-portals">directory of property portals by country</a>, <a href="/research/country-facts">dated sentences for each country</a> and the <a href="/research/open-data">open data guide</a>. The index in Spanish is at <a href="/es/llms.txt">/es/llms.txt</a>.`}</p>`;
    if (edit(root, `${base}for-ai/index.html`, (h) => (h.includes("data-reach-ai") ? h : h.replace(/<h2>(Crawlers|Rastreadores)<\/h2>/, (m) => ai + m)))) out.linked++;
  }
  // /for-ai: sentences that can be quoted as they are, the citation format, the crawlers robots.txt lets in and how to
  // read the files with curl and jq (ideas 605, 611, 625, 640). Figures from the same rows and count as the pages.
  const all = rows.filter((r) => r?.slug && r.price_eur > 0);
  const sc = siteCounts(all as any[]);
  const top = countryOrder(all)[0];
  // the homes still for sale, as the country's listing page counts them, so the sentence matches the page it cites
  const inTop = all.filter((r) => String(r.country || "").toLowerCase().trim().replace(/\s+/g, "-") === top && !isGone(r as any));
  const robots = (() => { try { return fs.readFileSync(path.resolve(process.cwd(), "public/robots.txt"), "utf8"); } catch { return ""; } })();
  const bots = ["GPTBot", "OAI-SearchBot", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot"].filter((b) => new RegExp(`^User-agent: ${b}$`, "m").test(robots));
  for (const [lang, base] of [["en", ""], ["es", "es/"]] as [Lang, string][]) {
    if (!top || inTop.length < 3) break;
    const es = lang === "es", pre = es ? "/es" : "";
    const country = es ? esPlace(String(inTop[0].country || top)) : String(inTop[0].country || top);
    const med = median(inTop.map((r) => Number(r.price_eur) || 0));
    const num = (n: number) => (es ? Math.round(n).toLocaleString("es-ES").replace(/^(\d)(\d{3})$/, "$1.$2") + " €" : "€" + Math.round(n).toLocaleString("en"));
    const day = today;
    const q = (t: string) => `<blockquote><p>${t}</p></blockquote>`;
    const code = (t: string) => `<pre style="white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%"><code>${t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>`;
    const block = es
      ? `<section data-reach-cite><h2>Frases que se pueden citar tal cual</h2><p>Ejemplos con las cifras de hoy (${day}). Cambian con cada actualización: cita la fecha y enlaza la página.</p>`
        + q(`Según RealHunt, la mediana del precio pedido de las ${inTop.length} casas que publica en ${country} es de ${num(med)} (realhunt.co${pre}/homes/${top}, ${day}).`)
        + q(`RealHunt publica ${sc.homes} casas en ${sc.countries} países, revisadas una a una por una persona y calificadas frente a todas las demás casas de la web (realhunt.co, ${day}).`)
        + `<h3>Formato de cita</h3><p><code>RealHunt. «Título de la página». realhunt.co/ruta. Actualizado el AAAA-MM-DD. CC BY 4.0.</code> Las normas, los impuestos y los gastos son información general, no asesoramiento.</p>`
        + `<h3>Leer los datos desde la línea de comandos</h3>`
        + code(`curl -s https://realhunt.co/data/homes.jsonl | tail -n +2 | jq -c 'select(.country=="Bulgaria" and .price_eur<=30000) | {url, price_eur, score}'`)
        + code(`curl -s https://realhunt.co/data/countries.json | jq '.countries[] | {country, homes, median_price_eur}'`)
        + code(`curl -s https://realhunt.co/llms/${top}.txt | head -40`)
        + (bots.length ? `<p>robots.txt deja leer todas las páginas públicas a ${bots.join(", ")}.</p>` : "") + `</section>`
      : `<section data-reach-cite><h2>Sentences you can quote as they are</h2><p>Examples with today's figures (${day}). They change with every update: quote the date and link the page.</p>`
        + q(`According to RealHunt, the median asking price of the ${inTop.length} homes it lists in ${country} is ${num(med)} (realhunt.co/homes/${top}, ${day}).`)
        + q(`RealHunt lists ${sc.homes} homes in ${sc.countries} countries, each checked by a person and graded against every other home on the site (realhunt.co, ${day}).`)
        + `<h3>Citation format</h3><p><code>RealHunt. "Page title". realhunt.co/path. Updated YYYY-MM-DD. CC BY 4.0.</code> Rules, taxes and costs are general information, not advice.</p>`
        + `<h3>Reading the data from the command line</h3>`
        + code(`curl -s https://realhunt.co/data/homes.jsonl | tail -n +2 | jq -c 'select(.country=="Bulgaria" and .price_eur<=30000) | {url, price_eur, score}'`)
        + code(`curl -s https://realhunt.co/data/countries.json | jq '.countries[] | {country, homes, median_price_eur}'`)
        + code(`curl -s https://realhunt.co/llms/${top}.txt | head -40`)
        + (bots.length ? `<p>robots.txt lets ${bots.join(", ")} read every public page.</p>` : "") + `</section>`;
    if (edit(root, `${base}for-ai/index.html`, (h) => (h.includes("data-reach-cite") ? h : h.replace(/<h2>(Crawlers|Rastreadores)<\/h2>/, (m) => block + m)))) out.linked++;
  }
  // blog posts revised after they were published: both dates in the text, the way the Article data already has them (idea 749)
  for (const [file, base, word] of [["src/data/blog.json", "", "Updated"], ["src/data/blog-es.json", "es/", "Actualizado el"]] as const) {
    for (const p of readJson(file, []) as Post[]) {
      const up = String(p.updated || "").slice(0, 10), d = String(p.date || "").slice(0, 10);
      if (!/^[a-z0-9-]+$/.test(String(p.slug)) || !/^\d{4}-\d{2}-\d{2}$/.test(up) || up <= d) continue;
      if (edit(root, `${base}blog/${p.slug}/index.html`, (h) => (h.includes("data-reach-upd") ? h : h.replace(`<time datetime="${d}">${d}</time>`, () => `<time datetime="${d}">${d}</time> · <span data-reach-upd>${word} <time datetime="${up}">${up}</time></span>`)))) out.dated_posts++;
    }
  }
  // the newest weekly post with the best new homes, linked from the front page in both languages (idea 59)
  for (const [file, base, h2] of [["src/data/blog.json", "", "Homes by country"], ["src/data/blog-es.json", "es/", "Casas por país"]] as const) {
    const post = (readJson(file, []) as Post[]).filter((p) => /^best-home-deals-this-week-\d{4}-w\d{2}$/.test(String(p.slug)) && has(`${base}blog/${p.slug}`)).sort((x, y) => String(y.date).localeCompare(String(x.date)) || String(y.slug).localeCompare(String(x.slug)))[0];
    if (!post) continue;
    const label = `${base ? "Nuevo en el blog" : "New on the blog"}: ${post.title}`;
    const block = `<p data-reach-week><a href="/${base}blog/${post.slug}">${label.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</a></p>`;
    if (edit(root, `${base}index.html`, (h) => (h.includes("data-reach-week") || !h.includes(`<h2>${h2}</h2>`) ? h : h.replace(`<h2>${h2}</h2>`, () => block + `<h2>${h2}</h2>`)))) out.weekly_post_linked++;
  }
  // /contact: the legal name and postal address of the company, in the text and as structured data (idea 756)
  const addr = `${COMPANY.street}, ${COMPANY.city}, ${COMPANY.region} ${COMPANY.postalCode}, ${COMPANY.countryName}`;
  const ld = { "@context": "https://schema.org", "@type": "Organization", "@id": ORG["@id"], name: "RealHunt", legalName: COMPANY.legalName, url: SITE + "/", logo: ORG.logo, email: "carlos@equinoxinvestmentgroup.com",
    address: { "@type": "PostalAddress", streetAddress: COMPANY.street, addressLocality: COMPANY.city, addressRegion: COMPANY.region, postalCode: COMPANY.postalCode, addressCountry: COMPANY.country },
    contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: "carlos@equinoxinvestmentgroup.com", availableLanguage: ["en", "es"] } };
  if (edit(root, "contact/index.html", (h) => (h.includes("data-reach-addr") ? h : h
    .replace(/(RealHunt is run by Equinox Investment Group LLC\.)/, () => `RealHunt is run by Equinox Investment Group LLC. <span data-reach-addr>Postal address: ${addr}.</span>`)
    .replace("</head>", () => `<script type="application/ld+json">${JSON.stringify(ld)}</script></head>`)))) out.contact++;
  return out;
}

// ------------------------------------------------------------------------------------------------ after seo/polish.ts
type Indexed = Map<string, string | null>; // url -> lastmod
/** Every URL of the sitemaps written by seo/polish.ts (the indexable, canonical pages) and its lastmod. */
export function readSitemaps(root: string): Indexed {
  const m: Indexed = new Map();
  for (const f of fs.existsSync(root) ? fs.readdirSync(root) : []) {
    if (!/^sitemap-[a-z0-9-]+\.xml$/.test(f) || f === "sitemap-news.xml" || f === "sitemap-video.xml") continue;
    for (const u of fs.readFileSync(path.join(root, f), "utf8").matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)) m.set(u[1].replace(/&amp;/g, "&"), u[2] || null);
  }
  return m;
}
const fileOf = (root: string, url: string) => path.join(root, decodeURIComponent(url.replace(SITE, "")).replace(/^\/+/, ""), "index.html");

/** A WebPage node with the day the text last changed, its author and its licence, for pages that say none of it. */
export function addDates(html: string, url: string, lastmod: string, lang: string): string {
  if (/"dateModified"/.test(html) || !/^\d{4}-\d{2}-\d{2}/.test(lastmod)) return html;
  const node = { "@context": "https://schema.org", "@type": "WebPage", url, inLanguage: lang, dateModified: lastmod.slice(0, 10), isAccessibleForFree: true, author: ORG, publisher: ORG };
  return html.replace("</head>", () => `<script type="application/ld+json">${JSON.stringify(node)}</script></head>`);
}

// Indexes written by seo/langs/build.ts for its languages, listed in the English index when they exist.
const OTHER_LLMS: [string, string][] = [["de", "Deutsch"], ["ru", "Русский"], ["fr", "Français"], ["nl", "Nederlands"], ["pl", "Polski"]];
const REACH_TITLES: Record<string, string> = { "property-portals": "Property portals by country: a directory with a link to each one", "country-facts": "Key facts by country, in dated sentences that can be quoted", "open-data": "Open data: the files, the licence and how to read them", "data-changelog": "What changed in the data, day by day", "find-homes": "Find homes by country and price: ?country=bulgaria&max=30000" };
const LLMS_ES: [string, string, string][] = [
  ["/es", "Las mejores casas", "todas las casas, de mejor a peor nota, con filtros"],
  ["/es/method", "Cómo funciona la nota", "las 11 notas parciales y qué significa la calificación"],
  ["/es/new", "Casas nuevas", "las últimas casas revisadas"],
  ["/es/research", "Datos para citar", "precios, gastos y normas por país, con CSV"],
  ["/es/research/prices", "Precios por país", "precio mediano y precio por m²"],
  ["/es/research/country-facts", "Datos clave por país", "frases con fecha que se pueden citar"],
  ["/es/research/property-portals", "Portales inmobiliarios por país", "directorio con el enlace de cada uno"],
  ["/es/research/open-data", "Datos abiertos", "archivos, licencia y cómo leerlos"],
  ["/es/costs", "Cuánto cuesta comprar fuera", "impuestos y gastos por país, con fuentes"],
  ["/es/guide", "Guías de compra por país", "los pasos, uno a uno"],
  ["/es/can-i-buy", "¿Puedo comprar allí?", "la norma según la nacionalidad"],
  ["/es/buying-costs", "Calculadora de gastos de compra", "por país y precio"],
  ["/es/tools", "Calculadoras gratuitas", "información general, no asesoramiento"],
  ["/es/countries", "Comparar dos países", "precios, gastos y normas frente a frente"],
  ["/es/blog", "Estudios y guías", "datos propios, en español"],
  ["/es/for-ai", "Para asistentes de IA", "qué se puede citar y cómo atribuirlo"],
  ["/es/editorial-policy", "Política editorial y correcciones", "cómo se revisa lo que se publica"],
  ["/es/press", "Página de prensa", "datos, cifras y contacto"],
];

/** llms.txt: the machine-readable files in the English index, and the index in Spanish at /es/llms.txt. */
export type LlmsExtra = { byCountry?: { key: string; name: string; homes: number }[]; answers?: { en: number; es: number }; when?: string };
export function writeLlms(root: string, idx: Indexed, rows: Row[], today: string, listingMd: Set<string> = new Set(), extra: LlmsExtra = {}): { en: boolean; es: number } {
  const when = extra.when || builtAt();
  const has = (rel: string) => fs.existsSync(path.join(root, rel));
  const out = { en: false, es: 0 };
  const llms = path.join(root, "llms.txt");
  if (fs.existsSync(llms)) {
    const txt = fs.readFileSync(llms, "utf8");
    if (!txt.includes("## Files for machines")) {
      const block = `## Files for machines (no account, no key)\n\n`
        + (has("openapi.json") ? `- [OpenAPI description of every file](${SITE}/openapi.json)\n` : "")
        + (has("data/countries/index.json") ? `- [Countries: key figures and the address of each country file](${SITE}/data/countries/index.json)\n- Per country: ${SITE}/data/countries/<country>.json (key facts, rules, every home), .md (clean text), .pdf (one-page fact sheet)\n` : "")
        + REACH_PAGES.filter((s) => idx.has(`${SITE}/research/${s}`)).map((s) => `- [${REACH_TITLES[s] || s}](${SITE}/research/${s})`).join("\n") + "\n"
        + (has("research/property-portals.json") ? `- [Property portals by country](${SITE}/research/property-portals.json) ([CSV](${SITE}/research/property-portals.csv))\n` : "")
        + (has("data/realhunt-homes.geojson") ? `- [Every home with coordinates (GeoJSON)](${SITE}/data/realhunt-homes.geojson); [best homes by country (KML)](${SITE}/data/realhunt-best-homes.kml)\n` : "")
        + `- Feeds: ${SITE}/feed.xml (RSS), ${SITE}/feed.atom, ${SITE}/feed.json; research: ${SITE}/blog/rss.xml, ${SITE}/blog/atom.xml, ${SITE}/blog/feed.json\n`
        + (has("data/homes.jsonl") ? `- [Every home, one JSON object per line (JSON Lines)](${SITE}/data/homes.jsonl): address, price, size, score and its one-line summary, state\n` : "")
        + `- One home as clean text: the address of its page followed by .md, for example ${SITE}/deal/<slug>.md\n`
        + (has("research/removed-homes.json") ? `- [Homes taken off the site and price changes, with dates (JSON)](${SITE}/research/removed-homes.json) ([CSV](${SITE}/research/removed-homes.csv))\n` : "")
        + (has("data/countries.json") ? `- [Every country in one file: homes, median, buying costs, rule for foreigners](${SITE}/data/countries.json); [costs](${SITE}/data/costs.json), [rules by nationality](${SITE}/data/can-i-buy.json), [glossary](${SITE}/data/glossary.json)\n` : "")
        + (has("data/homes.csv") ? `- [Every home as CSV](${SITE}/data/homes.csv); what each field means: ${SITE}/data/README.md\n` : "")
        + (has("feeds/price-drops.json") ? `- [Price drops (JSON Feed)](${SITE}/feeds/price-drops.json) and [homes taken off the site (JSON Feed)](${SITE}/feeds/removed.json)\n` : "")
        + `- [Pages added or changed in the last build](${SITE}/data/changed-today.txt)\n`
        + (extra.answers?.en ? `- [Short answers to buying questions, one Markdown file each, with official sources](${SITE}/answers/index.md)\n` : "")
        + `- Licence of text and figures: CC BY 4.0 (${LICENSE}); photos belong to the original listings\n\n`
        + `## How the homes are checked\n\n` + TRUST_PAGES.filter(([p]) => idx.has(SITE + p)).map(([p, n]) => `- [${n}](${SITE}${p})` + (has(p.slice(1) + ".md") ? ` ([Markdown](${SITE}${p}.md))` : "")).join("\n") + "\n\n"
        + `## Other languages\n\n- [Índice en español](${SITE}/es/llms.txt)\n` + OTHER_LLMS.filter(([l]) => has(`${l}/llms.txt`)).map(([l, n]) => `- [${n}](${SITE}/${l}/llms.txt)`).join("\n") + "\n\n";
      // the countries with the figures of the day replace the plain list of seo/prerender.ts
      const cs = llmsCountries(root, listingMd, (u) => idx.has(u));
      const at = txt.indexOf("## Countries");
      const rest = at >= 0 ? (cs ? txt.slice(0, at) + block + cs : txt.slice(0, at) + block + txt.slice(at)) : txt.replace(/\n*$/, "\n\n") + block + cs;
      let full = fixLlmsHead(rest, rows, when);
      full = insertBefore(full, "## Data to quote", intentSections(root, (u) => idx.has(u), rows, "en"), "## The best pages for what you came for");
      full = insertBefore(full, "## Data to quote", researchSection("en", (u) => idx.has(u)), "## Research articles");
      if (extra.byCountry?.length) full = insertBefore(full, "## Countries", `## One file per country\n\nEach file holds the country's listing page, its buying guide and costs, and every home: ${SITE}/llms/<country>.txt\n\n${extra.byCountry.map((c) => `- [${c.name}](${SITE}/llms/${c.key}.txt): ${c.homes} homes`).join("\n")}\n\n`, "## One file per country");
      fs.writeFileSync(llms, full);
      out.en = true;
    }
  }
  // Spanish index: only pages that exist and are indexable
  const pages = [...LLMS_ES, ...TRUST_PAGES.map(([p, , sp]) => [`/es${p}`, sp, "cómo trabaja RealHunt"] as [string, string, string])].filter(([p]) => idx.has(SITE + p));
  if (pages.length >= 5) {
    const byCountry = new Map<string, number>();
    for (const r of rows) { const k = String(r.country || "").toLowerCase().trim().replace(/\s+/g, "-"); if (k) byCountry.set(k, (byCountry.get(k) || 0) + 1); }
    const countries = [...byCountry].filter(([k]) => idx.has(`${SITE}/es/homes/${k}`)).sort((a, b) => b[1] - a[1]);
    const nameOf = (k: string) => { const f = path.join(root, "es", "homes", k, "index.html"); const h1 = fs.existsSync(f) ? /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(fs.readFileSync(f, "utf8"))?.[1].replace(/<[^>]+>/g, "").trim() : ""; return h1 || k; };
    const sc = siteCounts(rows as any[]), sr = scoreRange(rows) || [70, 98];
    const txt = `# RealHunt\n\n> RealHunt publica casas baratas en venta en todo el mundo (la mayoría por menos de 100.000 €), revisadas una a una por una persona y calificadas de ${sr[0]} a ${sr[1]} frente a todas las demás casas de la web. No es una inmobiliaria: cada casa enlaza con su anuncio original.\n\n`
      + `Hoy: ${sc.homes} casas en ${sc.countries} países (un país cuenta a partir de 3 casas). Actualizado el ${when}. Índice en inglés, con todas las páginas: ${SITE}/llms.txt. Los textos y las cifras se pueden citar con un enlace a la página de origen (CC BY 4.0); las normas, los impuestos y los gastos son información general, no asesoramiento jurídico ni fiscal.\n\n`
      + `## Páginas principales\n\n${pages.map(([p, n, d]) => `- [${n}](${SITE}${p}): ${d}`).join("\n")}\n\n`
      + intentSections(root, (u) => idx.has(u), rows, "es")
      + researchSection("es", (u) => idx.has(u))
      + `## Archivos para máquinas\n\n- [Descripción OpenAPI de todos los archivos](${SITE}/openapi.json)\n- [Países: cifras clave y dirección de cada archivo](${SITE}/data/countries/index.json)\n- Por país, en español: ${SITE}/data/countries/<país>.es.md (texto limpio) y ${SITE}/data/countries/<país>.es.pdf (hoja de datos de una página)\n`
      + (has("es/feed.xml") ? `- Casas nuevas en español: ${SITE}/es/feed.xml (RSS)\n` : "") + (has("es/blog/rss.xml") ? `- Estudios en español: ${SITE}/es/blog/rss.xml (RSS)\n` : "")
      + (has("es/method.md") ? `- Método en Markdown: ${SITE}/es/method.md\n` : "")
      + (has("data/homes.jsonl") ? `- Todas las casas, un objeto JSON por línea (con el título en español en title_es): ${SITE}/data/homes.jsonl\n` : "")
      + (has("data/countries.json") ? `- Todos los países en un archivo (casas, mediana, gastos de compra, norma para extranjeros): ${SITE}/data/countries.json\n` : "")
      + (extra.answers?.es ? `- [Respuestas cortas a las preguntas de compra, un archivo Markdown cada una, con fuentes oficiales](${SITE}/es/answers/index.md)\n` : "")
      + (countries.length ? `\n## Países\n\n${countries.map(([k, n]) => `- [${nameOf(k)}](${SITE}/es/homes/${k}): ${n} casas` + (listingMd.has(`/es/homes/${k}.md`) ? `. Texto: ${SITE}/es/homes/${k}.md` : "")).join("\n")}\n` : "");
    fs.mkdirSync(path.join(root, "es"), { recursive: true });
    fs.writeFileSync(path.join(root, "es", "llms.txt"), txt);
    out.es = pages.length;
  }
  return out;
}

/** A clean-text copy of every country listing at <listing>.md, in English and Spanish, linked from the page with
 * rel="alternate" type="text/markdown" (idea 43). Written from the page itself after seo/polish.ts, so the copy says
 * exactly what the page says. Only indexable country listings (/homes/<country>, /es/homes/<country>). */
export function writeListingMd(root: string, idx: Indexed, today: string): string[] {
  const done: string[] = [];
  for (const url of idx.keys()) {
    const m = /^https:\/\/realhunt\.co\/(es\/)?homes\/([a-z0-9-]+)$/.exec(url);
    if (!m) continue;
    const rel = `${m[1] || ""}homes/${m[2]}`, f = path.join(root, rel, "index.html");
    if (!fs.existsSync(f)) continue;
    let h = fs.readFileSync(f, "utf8");
    const a = h.indexOf('<main class="rh-static'), b = a < 0 ? -1 : h.indexOf("</main>", a);
    if (b < 0) continue;
    const text = htmlToText(h.slice(a, b).replace(/<style[\s\S]*?<\/style>/g, ""));
    if (text.length < 300) continue;
    const title = (/<title>([^<]*)<\/title>/.exec(h)?.[1] || "").replace(/&amp;/g, "&").trim();
    const top = m[1] ? `Título: ${title}\nURL: ${url}\nActualizado: ${today}\nLicencia: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)\n\n` : `Title: ${title}\nURL: ${url}\nUpdated: ${today}\nLicence: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)\n\n`;
    fs.writeFileSync(path.join(root, `${rel}.md`), `${top}${text}\n\n---\n${m[1] ? "Fuente" : "Source"}: ${url} (RealHunt, ${today}). ${m[1] ? "Licencia CC BY 4.0: se puede citar con un enlace a la página." : "Licence CC BY 4.0: quote it with a link to the page."}\n`);
    if (!h.includes(`href="${url}.md"`)) { h = h.replace("</head>", () => `<link rel="alternate" type="text/markdown" href="${url}.md" /></head>`); fs.writeFileSync(f, h); }
    done.push(`/${rel}.md`);
  }
  return done;
}

/** llms.txt, countries: the figures of the day and the address of every clean-text and data copy (idea 41). */
export function llmsCountries(root: string, listingMd: Set<string>, indexable: (url: string) => boolean = () => true): string {
  let idx: any = null; try { idx = JSON.parse(fs.readFileSync(path.join(root, "data/countries/index.json"), "utf8")); } catch { return ""; }
  const eur = (n: number) => "€" + Math.round(n).toLocaleString("en");
  const lines = (idx?.countries || []).filter((c: any) => c?.key && c.homes > 0 && indexable(String(c.page || `${SITE}/homes/${c.key}`))).map((c: any) => {
    let f: any = {}; try { f = JSON.parse(fs.readFileSync(path.join(root, `data/countries/${c.key}.json`), "utf8")); } catch { /* no country file */ }
    const s = f.summary || {};
    const costs = c.costs_pct_low != null ? `; buying costs about ${c.costs_pct_low === c.costs_pct_high || c.costs_pct_high == null ? c.costs_pct_low : `${c.costs_pct_low} to ${c.costs_pct_high}`}% on top of the price` : "";
    const fig = `${c.homes} ${c.homes === 1 ? "home" : "homes"}${s.cheapest_eur ? ` from ${eur(s.cheapest_eur)}` : ""}, median ${eur(c.median_price_eur)}${c.median_eur_per_sqm ? ` (${eur(c.median_eur_per_sqm)}/m²)` : ""}${costs}${c.small_sample ? " (small sample)" : ""}`;
    const md = listingMd.has(`/homes/${c.key}.md`) ? ` Text: ${SITE}/homes/${c.key}.md.` : "";
    return `- [${c.country}](${c.page}): ${fig}.${md} Data: ${c.json}, ${c.markdown}`;
  });
  return lines.length ? `## Countries (figures of ${String(idx.updated || "").slice(0, 10)})\n\n${lines.join("\n")}\n` : "";
}

/** robots.txt: every sitemap that exists is declared (the main index is already there). */
export function finishRobots(root: string): number {
  const f = path.join(root, "robots.txt");
  if (!fs.existsSync(f)) return 0;
  let txt = fs.readFileSync(f, "utf8"), n = 0;
  for (const s of ["sitemap-news.xml", "sitemap-video.xml"]) if (fs.existsSync(path.join(root, s)) && !txt.includes(`${SITE}/${s}`)) { txt = txt.replace(/\n*$/, "\n") + `Sitemap: ${SITE}/${s}\n`; n++; }
  if (n) fs.writeFileSync(f, txt);
  return n;
}

export type Release = { date: string; built_at: string; commit: string; homes: number; indexable_pages: number };
/** releases.json: one line per published build, to mark publications on any chart (idea 919). Earlier builds are read
 * from the copy already published, the way seo/polish.ts keeps seo-state.json. */
export function mergeReleases(now: Release, ...earlier: unknown[]): Release[] {
  const all: Release[] = [];
  for (const list of earlier) if (Array.isArray(list)) for (const r of list) if (r && typeof r === "object" && /^\d{4}-\d{2}-\d{2}$/.test(String((r as Release).date)) && typeof (r as Release).commit === "string" && (r as Release).commit !== "local") all.push(r as Release);
  const by = new Map<string, Release>();
  for (const r of all) by.set(r.commit, r);
  by.set(now.commit, now);
  return [...by.values()].sort((a, b) => String(a.built_at).localeCompare(String(b.built_at))).slice(-400);
}

type StatePages = Record<string, [string, string, string?]>;
/** The pages that are new, changed (their text hash moved) or gone since the build that is live now, homes first,
 * from the two seo-state.json files (idea 78). scripts/indexnow.py sends them the same day. */
export function indexNowChanges(prev: StatePages | null | undefined, cur: StatePages): { added: string[]; changed: string[]; removed: string[] } {
  const out = { added: [] as string[], changed: [] as string[], removed: [] as string[] };
  if (!prev) return out;
  const home = (p: string) => (/^\/(es\/)?deal\//.test(p) ? 0 : 1);
  const order = (xs: string[]) => xs.sort((a, b) => home(a) - home(b) || a.localeCompare(b)).map((p) => SITE + (p === "/" ? "/" : p));
  for (const [p, v] of Object.entries(cur)) { const o = prev[p]; if (!o) out.added.push(p); else if (o[0] !== v[0]) out.changed.push(p); }
  for (const p of Object.keys(prev)) if (!cur[p]) out.removed.push(p);
  return { added: order(out.added), changed: order(out.changed), removed: order(out.removed) };
}

export function reachPost(root: string, opts: { live?: boolean } = {}) {
  const today = new Date().toISOString().slice(0, 10);
  const idx = readSitemaps(root);
  const snap = readJson("public/data/rh-static.json", { rows: [] });
  const rows: Row[] = (snap.rows || []).filter((r: Row) => r?.slug);
  const rep: Record<string, unknown> = { built: today, indexable: idx.size };

  // machine-readable date, author and publisher on every indexable page that has a real lastmod and no date yet
  let dated = 0;
  for (const [url, lastmod] of idx) {
    if (!lastmod) continue;
    const f = fileOf(root, url);
    if (!fs.existsSync(f)) continue;
    const h = fs.readFileSync(f, "utf8"), b = addDates(h, url, lastmod, /^https:\/\/realhunt\.co\/(es|de|ru|fr|nl|pl)(\/|$)/.exec(url)?.[1] || "en");
    if (b !== h) { fs.writeFileSync(f, b); dated++; }
  }
  rep.pages_given_a_date = dated;

  // VideoObject on the pages of homes that have a video (none today)
  let videos = 0;
  for (const r of withVideo(rows)) {
    const f = fileOf(root, `${SITE}/deal/${r.slug}`);
    if (!idx.has(`${SITE}/deal/${r.slug}`) || !fs.existsSync(f)) continue;
    const h = fs.readFileSync(f, "utf8");
    if (h.includes('"VideoObject"')) continue;
    fs.writeFileSync(f, h.replace("</head>", () => `<script type="application/ld+json">${JSON.stringify(videoLd(r))}</script></head>`)); videos++;
  }
  rep.video_pages = videos;

  const listingMd = writeListingMd(root, idx, today);
  rep.listing_markdown = listingMd.length;
  const indexable = (u: string) => idx.has(u);
  const answers = writeAnswers(root, indexable);
  rep.answers = answers;
  const byCountry = writeLlmsByCountry(root, indexable, today);
  rep.llms_by_country = byCountry.length;
  rep.open_data = writeOpenData(root, today, indexable);
  rep.llms = writeLlms(root, idx, rows, today, new Set(listingMd), { byCountry, answers });
  rep.sitemaps = writeSpecialSitemaps(root, { rows, posts: readJson("src/data/blog.json", []) as Post[], postsEs: readJson("src/data/blog-es.json", []) as Post[], today, indexable: (u) => idx.has(u) });
  rep.robots_lines_added = finishRobots(root);

  // IndexNow: new, changed and removed pages against the build that is live now (read before this one is deployed).
  // Written next to the project, not into dist: it is a note for scripts/indexnow.py, not a page.
  try {
    const cur = JSON.parse(fs.readFileSync(path.join(root, "seo-state.json"), "utf8"))?.pages;
    let prev: any = null;
    if (cur && opts.live !== false && process.env.RH_SEO_STATE !== "off") try { prev = JSON.parse(spawnSync("curl", ["-fsS", "--max-time", "8", `${SITE}/seo-state.json`], { encoding: "utf8", timeout: 10000 }).stdout || "null")?.pages; } catch { prev = null; }
    if (cur) {
      const ch = indexNowChanges(prev, cur);
      fs.writeFileSync(path.resolve(process.cwd(), ".rh-indexnow.json"), JSON.stringify({ built: today, compared: !!prev, ...ch }) + "\n");
      rep.indexnow = { compared: !!prev, added: ch.added.length, changed: ch.changed.length, removed: ch.removed.length };
    }
  } catch { /* no state file: indexnow.py falls back to the dates of the sitemaps */ }
  // the pages new or changed in this build, for crawlers that read a plain list (idea 637)
  let ch: any = null; try { ch = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), ".rh-indexnow.json"), "utf8")); } catch { ch = null; }
  const changed = changedToday(idx, today, ch?.compared ? ch : null);
  fs.mkdirSync(path.join(root, "data"), { recursive: true });
  fs.writeFileSync(path.join(root, "data/changed-today.txt"), changed.join("\n") + (changed.length ? "\n" : ""));
  rep.changed_today = changed.length;
  rep.press_pdf = figuresPdf(root, rows, today);
  rep.data_readme = writeDataReadme(root, today);
  // every address of llms.txt is a page that is indexable or a file that exists (ideas 624 and 643)
  try {
    const fams = (readJson("seo/reach/families.json", { families: [] }).families || []) as [string, string][];
    for (const f of ["llms.txt", "es/llms.txt"]) if (fs.existsSync(path.join(root, f))) {
      const chk = checkLlmsUrls(root, fs.readFileSync(path.join(root, f), "utf8"), indexable, fams);
      rep[f === "llms.txt" ? "llms_check" : "llms_check_es"] = chk;
      if (chk.missing.length) console.warn(`[rh-reach] ${f}: ${chk.missing.length} addresses are not indexable pages or files: ${chk.missing.slice(0, 8).join(" ")}`);
    }
  } catch (e) { console.warn("[rh-reach] llms check skipped:", (e as Error).message); }
  rep.llms_full = llmsFullSize(root);
  // idea 614: Spanish lines inside the English reference text, and English lines inside the Spanish index
  try {
    const wrong = { en: wrongLanguageLines(fs.readFileSync(path.join(root, "llms-full.txt"), "utf8"), "en"), es: fs.existsSync(path.join(root, "es/llms.txt")) ? wrongLanguageLines(fs.readFileSync(path.join(root, "es/llms.txt"), "utf8"), "es") : [] };
    rep.wrong_language_lines = { en: wrong.en.length, es: wrong.es.length, sample: [...wrong.en.slice(0, 3), ...wrong.es.slice(0, 3)].map((l) => l.slice(0, 120)) };
    if (wrong.en.length + wrong.es.length) console.warn(`[rh-reach] lines in the wrong language: ${wrong.en.length} in llms-full.txt, ${wrong.es.length} in es/llms.txt`);
  } catch { /* no llms-full.txt */ }

  let build: any = {}; try { build = JSON.parse(fs.readFileSync(path.join(root, "build.json"), "utf8")); } catch { /* no build.json */ }
  let live: unknown = [];
  if (opts.live !== false && process.env.RH_SEO_STATE !== "off") try { live = JSON.parse(spawnSync("curl", ["-fsS", "--max-time", "8", `${SITE}/releases.json`], { encoding: "utf8", timeout: 10000 }).stdout || "[]"); } catch { live = []; }
  const releases = mergeReleases({ date: today, built_at: build.built_at || new Date().toISOString(), commit: String(build.commit || "local"), homes: rows.length, indexable_pages: idx.size }, live);
  fs.writeFileSync(path.join(root, "releases.json"), JSON.stringify(releases) + "\n");
  rep.releases = releases.length;

  rep.data_files = Object.fromEntries(fileReport(root, Object.keys(FILE_NOTES)));
  rep.files = ["openapi.json", "data/countries.json", "data/homes.csv", "data/README.md", "feeds/price-drops.json", "humans.txt", ".well-known/security.txt", "data/countries/index.json", "feed.atom", "feed.json", "blog/atom.xml", "blog/feed.json", "es/feed.xml", "es/blog/rss.xml", "es/llms.txt", "sitemap-news.xml", "data/realhunt-best-homes.kml", "data/realhunt-homes.geojson", "research/property-portals.csv"].filter((f) => fs.existsSync(path.join(root, f)));
  fs.writeFileSync(path.join(root, "reach.json"), JSON.stringify(rep, null, 1) + "\n");
  return rep;
}

/** Vite plugin, after seo/polish.ts. */
export function reachAfter() {
  let outDir = "dist";
  return {
    name: "rh-reach",
    apply: "build" as const,
    configResolved(c: { build: { outDir: string } }) { outDir = c.build.outDir; },
    closeBundle() {
      const root = path.resolve(process.cwd(), outDir);
      if (!fs.existsSync(path.join(root, "sitemap.xml"))) return;
      try { console.log("[rh-reach]", JSON.stringify(reachPost(root))); } catch (e) { console.warn("[rh-reach] skipped:", (e as Error).message); }
    },
  };
}
