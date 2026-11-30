// Round 8 (30-nov-2026): the country pages, /homes/<country>. What this file adds to the page that
// seo/listings/page.ts writes, for the languages that have the words (English and Spanish): a line of numbers under
// the title, a row of links to the sections that stays in view, tiles that lead somewhere, the price bands as a
// block with the share of the list each one holds, a shorter first list on phones, the regions with a bar for their
// homes, the two numbers a foreign buyer asks first on top of the costs, questions that open and close, long lists
// of searches folded, and buttons at the end. Every number is one the page already had; nothing is invented here.
import type { Pack } from "./pack";
import type { Text } from "./page";

export type W8 = {
  nav: string; numbers: string; regions: string; faq: string; more: string;
  homes(n: string): string; from(v: string): string; median(v: string): string;
  share(pct: number): string; moreHomes(n: number): string; allRegions(n: number): string; all(n: number): string; less: string;
};
const EN: W8 = {
  nav: "On this page", numbers: "In numbers", regions: "Regions", faq: "Questions", more: "More searches",
  homes: (n) => `${n} homes`, from: (v) => `from ${v}`, median: (v) => `median ${v}`,
  share: (p) => (p < 1 ? "under 1% of the list" : `${p}% of the list`), moreHomes: (n) => `Show ${n} more homes`, allRegions: (n) => `Show all ${n} regions`, all: (n) => `Show all ${n}`, less: "Show fewer",
};
const ES: W8 = {
  nav: "En esta página", numbers: "En cifras", regions: "Regiones", faq: "Preguntas", more: "Más búsquedas",
  homes: (n) => `${n} viviendas`, from: (v) => `desde ${v}`, median: (v) => `mediana ${v}`,
  share: (p) => (p < 1 ? "menos del 1 % de la lista" : `${p} % de la lista`), moreHomes: (n) => `Ver ${n} viviendas más`, allRegions: (n) => `Ver las ${n} regiones`, all: (n) => `Ver las ${n}`, less: "Ver menos",
};
export const words8 = (lang: string): W8 | null => (lang === "en" ? EN : lang === "es" ? ES : null);
/** Only the page of a whole country, never its numbered pages, its regions or its price bands. */
export const isCountryPage = (T: Text) => /^\/homes\/[^/]+$/.test(T.path) && T.kpi.length > 0;

const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
type Href = (p: string) => string;
export const PHONE_CARDS = 10, REGION_ROWS = 12, MORE_LINKS = 10;

/** The link of the section on screen gets aria-current. It waits for the page to be read whole (the sections come
 * after this script); written once into the page, nothing stored, nothing sent. */
export const NAV_JS = `(function(){try{var m=document.currentScript.closest('[data-ls]');function go(){var n=m&&m.querySelector('.ls-nav');if(!n)return;var a=[].slice.call(n.querySelectorAll('a')),s=a.map(function(x){return m.querySelector(x.getAttribute('href'))}),on=-1,t=0;function set(i){if(i===on)return;on=i;a.forEach(function(x,j){if(j===i){x.setAttribute('aria-current','true');if(n.scrollWidth>n.clientWidth)n.scrollLeft=x.offsetLeft-n.clientWidth/2+x.offsetWidth/2}else x.removeAttribute('aria-current')})}function see(){t=0;if(!n.isConnected)return;var b=-1;s.forEach(function(h,i){if(h&&h.getBoundingClientRect().top<140)b=i});set(b)}window.addEventListener('scroll',function(){if(!t)t=window.requestAnimationFrame(see)},{passive:true});see()}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()}catch(e){}})()`;
/** Fold and unfold: the button names what it holds (aria-controls) and says which state it is in. */
export const OPEN_JS = "var t=document.getElementById(this.getAttribute('aria-controls'));if(!t)return;var on=t.hasAttribute('data-cut');if(on)t.removeAttribute('data-cut');else t.setAttribute('data-cut','');this.setAttribute('aria-expanded',on?'true':'false');var l=this.getAttribute(on?'data-on':'data-off');if(l)this.textContent=l";
const ALL_JS = "var m=this.closest('[data-ls]');m.setAttribute('data-ls-all','');this.remove()";

/** Under the title: how many homes, from how much, and the median, in one line; then the links to the sections. */
export function head8(T: Text, P: Pack, w: W8): string {
  const v = (k: string) => T.kpi.find(([x]) => x === k)?.[1] || "";
  const sum = [w.homes(v(P.kpi.homes)), v(P.kpi.from) ? w.from(v(P.kpi.from)) : "", v(P.kpi.median) ? w.median(v(P.kpi.median)) : ""].filter(Boolean);
  // in the order of the page, so the link of the section on screen is the one that lights up
  const links: [string, string][] = [];
  if (T.chips.length > 1) links.push(["#budget", P.more.budget]);
  links.push(["#homes", P.kpi.homes]);
  if (T.facts.length) links.push(["#facts", w.numbers]);
  if (T.regionTable.length) links.push(["#regions", w.regions]);
  if (T.costsTitle) links.push(["#costs", P.n20.costs]);
  if (T.faq.length) links.push(["#faq", w.faq]);
  if (T.more.length) links.push(["#more", w.more]);
  return `<p class="ls-sum">${sum.map((x, i) => (i ? `<span>${esc(x)}</span>` : `<b>${esc(x)}</b>`)).join(" ")}</p>`
    + `<nav class="ls-nav" aria-label="${esc(w.nav)}">${links.map(([h, l]) => `<a href="${h}">${esc(l)}</a>`).join("")}</nav><script>${NAV_JS}</script>`;
}

/** The tiles: the ones that have somewhere to go are links; the date of the data becomes a line under them. */
export function kpi8(T: Text, P: Pack, href: Href): string {
  const cheapest = T.rows[0];
  const tiles = T.kpi.filter(([k]) => k !== P.n20.asOf).map(([k, v]) => {
    const to = k === P.kpi.from && cheapest ? esc(href(`/deal/${cheapest.slug}`)) : k === P.kpi.homes || k === P.kpi.score ? "#homes" : (k === P.n20.costs || k === P.n20.foreign) && T.costsTitle ? "#costs" : k === P.kpi.median && T.regionTable.length ? "#regions" : "";
    const cls = [to ? "is-link" : "", k === P.n20.foreign ? (v === P.n20.free ? "is-ok" : "is-warn") : ""].filter(Boolean).join(" ");
    return `<div${cls ? ` class="${cls}"` : ""}><dt>${esc(k)}</dt><dd>${to ? `<a href="${to}">${esc(v)}</a>` : esc(v)}</dd></div>`;
  });
  const asOf = T.kpi.find(([k]) => k === P.n20.asOf);
  return `<dl class="ls-kpi">${tiles.join("")}</dl>`
    + (asOf ? `<p class="ls-note ls-asof">${esc(asOf[0])} ${esc(asOf[1])}. <a href="${esc(href("/how-we-check-homes"))}">${esc(P.t2!.howChosenLink)}</a></p>` : "");
}

/** The price bands as a block: each one says how many homes it holds and which share of the list that is. */
export function bands8(T: Text, P: Pack, w: W8, href: Href): string {
  const total = T.t2?.total || 0;
  return `<h2 id="budget">${esc(P.more.budget)}</h2><nav class="ls-bands" aria-label="${esc(P.more.budget)}">` + T.chips.map(([text, path, n]) => {
    const pct = total && n != null ? Math.min(100, Math.round((n / total) * 100)) : 0;
    return `<a href="${esc(href(path))}"><b>${esc(text)}</b><span>${n != null ? esc(w.homes(String(n))) : ""}${total && n != null ? ` · ${esc(w.share(pct))}` : ""}</span><i style="--w:${Math.max(pct, 2)}%"></i></a>`;
  }).join("") + `</nav>`;
}

/** Phones: the first ten homes, and a button for the other twenty (they are in the page all along). */
export const moreHomes8 = (T: Text, w: W8) => (T.cards.length > PHONE_CARDS ? `<button type="button" class="ls-btn ls-allbtn" onclick="${esc(ALL_JS)}">${esc(w.moreHomes(T.cards.length - PHONE_CARDS))}</button>` : "");

/** The regions: a bar behind the number of homes, and the long tables folded after twelve rows. */
export function regions8(T: Text, P: Pack, w: W8, href: Href): string {
  const max = Math.max(1, ...T.regionTable.map(([, , n]) => n)); const cut = T.regionTable.length > REGION_ROWS + 3;
  return `<h2 id="regions">${esc(T.regionsTitle)}</h2><div class="ls-tw"><table class="ls-ct ls-rt" id="ls-rt"${cut ? " data-cut" : ""}><thead><tr><th scope="col">${esc(P.n20.region)}</th><th scope="col" class="ls-n">${esc(P.kpi.homes)}</th><th scope="col" class="ls-n">${esc(P.kpi.median)}</th></tr></thead><tbody>`
    + T.regionTable.map(([n, p, k, m]) => `<tr><th scope="row">${p ? `<a href="${esc(href(p))}">${esc(n)}</a>` : esc(n)}</th><td class="ls-n ls-bar" style="--w:${Math.max(3, Math.round((k / max) * 100))}%">${k}</td><td class="ls-n">${esc(m)}</td></tr>`).join("") + `</tbody></table></div>`
    + (cut ? `<button type="button" class="ls-btn ls-openbtn" aria-controls="ls-rt" aria-expanded="false" data-on="${esc(w.less)}" data-off="${esc(w.allRegions(T.regionTable.length))}" onclick="${esc(OPEN_JS)}">${esc(w.allRegions(T.regionTable.length))}</button>` : "");
}

/** On top of the costs: what they add to the price and whether a foreigner can buy, as two tiles. */
export function costs8(T: Text, P: Pack): string {
  const two = T.kpi.filter(([k]) => k === P.n20.costs || k === P.n20.foreign);
  return two.length ? `<dl class="ls-kpi ls-kpi2">${two.map(([k, v]) => `<div${k === P.n20.foreign ? ` class="${v === P.n20.free ? "is-ok" : "is-warn"}"` : ""}><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : "";
}

/** Questions that open and close; the first one starts open. The answers are in the page either way. */
export const faq8 = (faq: [string, string][], answer: (x: string) => string) => `<div class="ls-faq ls-faq8">${faq.map(([q, x], i) => `<details${i === 0 ? " open" : ""}><summary><h3>${esc(q)}</h3></summary><p>${esc(answer(x))}</p></details>`).join("")}</div>`;

/** The lists of other searches: a group with many links shows its first ones and a button for the rest. */
export function more8(T: Text, w: W8, a: (l: Text["more"][number][1][number]) => string): string {
  return `<div class="ls-more">${T.more.map(([l, links], i) => {
    const cut = links.length > MORE_LINKS + 3;
    return `<p id="ls-more-${i}"${cut ? " data-cut" : ""}><b>${esc(l)}</b> ${links.map(a).join(" ")}`
      + (cut ? ` <button type="button" class="ls-btn ls-openbtn" aria-controls="ls-more-${i}" aria-expanded="false" data-on="${esc(w.less)}" data-off="${esc(w.all(links.length))}" onclick="${esc(OPEN_JS)}">${esc(w.all(links.length))}</button>` : "") + `</p>`;
  }).join("")}</div>`;
}

/** The end of the page: the alert and the filter as buttons, the map next to them, the rest as links. */
export function foot8(T: Text, P: Pack, href: Href): string {
  const [alert, filter, ...rest] = T.footLinks; const map = T.t2?.map;
  const b = (l: [string, string, number?] | undefined, cls: string) => (l ? `<a class="ls-btn ${cls}" href="${esc(href(l[1]))}">${esc(l[0])}</a>` : "");
  return `<p class="ls-cta">${b(alert, "is-primary")}${b(filter, "")}${map ? b([P.t2!.map, map], "") : ""}</p>`
    + `<p class="ls-links">${rest.map(([t, p]) => `<a href="${esc(href(p))}">${esc(t)}</a>`).join(" · ")}</p>`;
}

/** "Size: half of them..." -> the words before the colon in bold, when the sentence starts with a short label. */
export const boldLabel = (html: string) => html.replace(/^([^<:.]{2,28}): /, "<b>$1:</b> ");
