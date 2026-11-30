// Round 9 (30-nov-2026): the budget pages (/homes/<country>/under-<n>, /cheap-houses/under-<n> and the other pages
// whose address carries a budget), the rest of the /cheap-houses family and the /cheap-houses page itself. What this
// file adds to the page that seo/listings/page.ts writes, in English and Spanish: the numbers and the row of section
// links under the title, the budgets as a ladder with the step you are on, a step down and a step up after the
// homes, tiles that lead somewhere, how much of the budget each home takes in the table, the all-in sentence as a
// box, and buttons at the end. Every number is one the page already had (the counts of the budget links, the
// prices of its homes); nothing is invented here.
import type { Pack } from "./pack";
import type { Text, Link } from "./page";
import { type W8, NAV_JS, OPEN_JS, isCountryPage } from "./round08";

export type W9 = {
  compare: string; here: string; step: string; searches: string; countries: string; allHomes: string;
  homes(n: number): string; more(n: number): string; lower(label: string): string; raise(label: string): string;
  ofBudget(pct: number): string; barNote(cap: string): string; allOf(c: string, n: number): string; alert: string; map: string; byCountry: string;
};
const EN: W9 = {
  compare: "Compare", here: "This page", step: "Change the budget", searches: "Searches", countries: "Countries", allHomes: "Homes",
  homes: (n) => `${n} ${n === 1 ? "home" : "homes"}`, more: (n) => `${n} more ${n === 1 ? "home" : "homes"}`,
  lower: (l) => `Lower: ${l.charAt(0).toLowerCase()}${l.slice(1)}`, raise: (l) => `Raise it: ${l.charAt(0).toLowerCase()}${l.slice(1)}`,
  ofBudget: (p) => `${p}% of the budget`, barNote: (cap) => `The bar under each price shows how much of ${cap} it takes.`,
  allOf: (c, n) => `All ${n} homes in ${c}`, alert: "Email me new cheap homes", map: "See every home on the map", byCountry: "Homes by country",
};
const ES: W9 = {
  compare: "Comparar", here: "Esta página", step: "Cambia el presupuesto", searches: "Búsquedas", countries: "Países", allHomes: "Viviendas",
  homes: (n) => `${n} ${n === 1 ? "vivienda" : "viviendas"}`, more: (n) => `${n} ${n === 1 ? "vivienda" : "viviendas"} más`,
  lower: (l) => `Bajar: ${l.charAt(0).toLowerCase()}${l.slice(1)}`, raise: (l) => `Subir: ${l.charAt(0).toLowerCase()}${l.slice(1)}`,
  ofBudget: (p) => `${p} % del presupuesto`, barNote: (cap) => `La barra bajo cada precio muestra qué parte de ${cap} se lleva.`,
  allOf: (c, n) => `Las ${n} viviendas de ${c}`, alert: "Avísame por correo de casas baratas nuevas", map: "Ver todas las viviendas en el mapa", byCountry: "Viviendas por país",
};
export const words9 = (lang: string): W9 | null => (lang === "en" ? EN : lang === "es" ? ES : null);

/** A page with a budget in its address, or one of the /cheap-houses family; never the page of a whole country
 * (round 8 has that one) and never a numbered page. */
export const isBudgetPage = (T: Text) => !isCountryPage(T) && T.kpi.length > 0 && !/\/page\/\d+$/.test(T.path) && (/\/under-\d/.test(T.path) || /-under-\d/.test(T.path) || T.path.startsWith("/cheap-houses/"));
/** The budget in euros when the address ends in one ("/under-100000", "...-under-50000-in-italy"); 0 for pounds and dollars. */
export const euroCap = (path: string) => { const m = /under-(\d+)(?:-in-[a-z-]+)?$/.exec(path); return m ? Number(m[1]) : 0; };

const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
type Href = (p: string) => string;

/** Under the title: how many homes, from how much and the median in one line, then the links to the sections. */
export function head9(T: Text, P: Pack, w8: W8, w: W9): string {
  const v = (k: string) => T.kpi.find(([x]) => x === k)?.[1] || "";
  const sum = [w8.homes(v(P.kpi.homes)), v(P.kpi.from) ? w8.from(v(P.kpi.from)) : "", v(P.kpi.median) ? w8.median(v(P.kpi.median)) : ""].filter(Boolean);
  const links: [string, string][] = [];
  if (T.chips.length > 1) links.push(["#budget", P.more.budget]);
  links.push(["#homes", P.kpi.homes], ["#compare", w.compare]);
  if (T.facts.length) links.push(["#facts", w8.numbers]);
  if (T.costsTitle) links.push(["#costs", P.n20.costs]);
  if (T.faq.length) links.push(["#faq", w8.faq]);
  if (T.more.length) links.push(["#more", w8.more]);
  return `<p class="ls-sum">${sum.map((x, i) => (i ? `<span>${esc(x)}</span>` : `<b>${esc(x)}</b>`)).join(" ")}</p>`
    + `<nav class="ls-nav" aria-label="${esc(w8.nav)}">${links.map(([h, l]) => `<a href="${h}">${esc(l)}</a>`).join("")}</nav><script>${NAV_JS}</script>`;
}

/** The tiles: "From" opens the cheapest home, the count and the top score go to the list, the price per m² to the table. */
export function kpi9(T: Text, P: Pack, href: Href): string {
  const cheapest = T.rows[0];
  return `<dl class="ls-kpi">${T.kpi.map(([k, v]) => {
    const to = k === P.kpi.from && cheapest ? esc(href(`/deal/${cheapest.slug}`)) : k === P.kpi.homes || k === P.kpi.score ? "#homes" : k === P.kpi.ppsqm || k === P.kpi.size ? "#compare" : "";
    return `<div${to ? ' class="is-link"' : ""}><dt>${esc(k)}</dt><dd>${to ? `<a href="${to}">${esc(v)}</a>` : esc(v)}</dd></div>`;
  }).join("")}</dl>`;
}

/** The budgets as a ladder: a card per budget with its homes and a bar (the widest is the budget with most homes);
 * the one of this page is marked. */
export function bands9(T: Text, P: Pack, w: W9, href: Href): string {
  const max = Math.max(1, ...T.chips.map(([, , n]) => n || 0));
  return `<h2 id="budget">${esc(P.more.budget)}</h2><nav class="ls-bands ls-ladder" aria-label="${esc(P.more.budget)}">` + T.chips.map(([text, path, n]) => {
    const cur = path === T.path;
    return `<a href="${esc(href(path))}"${cur ? ' aria-current="page"' : ""}><b>${esc(text)}</b><span>${n != null ? esc(w.homes(n)) : ""}${cur ? ` · ${esc(w.here)}` : ""}</span><i style="--w:${Math.max(2, Math.round(((n || 0) / max) * 100))}%"></i></a>`;
  }).join("") + `</nav>`;
}

/** After the homes: one step down and one step up, with what each one holds. The step up says how many homes it adds
 * (the count of the next budget minus the count of this one: every home of this page is on the next one). */
export function step9(T: Text, w: W9, href: Href): string {
  const i = T.chips.findIndex(([, p]) => p === T.path); if (i < 0) return "";
  const down = T.chips[i - 1], up = T.chips[i + 1]; const here = T.chips[i][2] || 0;
  const add = up && up[2] != null ? up[2] - here : 0;
  if (!down && !(up && add > 0)) return "";
  return `<nav class="ls-step" aria-label="${esc(w.step)}"><b>${esc(w.step)}</b>`
    + (down ? `<a class="ls-btn" href="${esc(href(down[1]))}"><span>${esc(w.lower(down[0]))}</span><small>${esc(w.homes(down[2] || 0))}</small></a>` : "")
    + (up && add > 0 ? `<a class="ls-btn is-primary" href="${esc(href(up[1]))}"><span>${esc(w.raise(up[0]))}</span><small>${esc(w.more(add))}</small></a>` : "") + `</nav>`;
}

/** The share of the budget a price takes, for the bar behind it in the table (2 to 100). */
export const capShare = (price: number, cap: number) => (cap > 0 && price > 0 ? Math.max(2, Math.min(100, Math.round((price / cap) * 100))) : 0);

/** The end of the page: the alert in orange, then the filter, the whole country and the map as buttons; the rest as links. */
export function foot9(T: Text, P: Pack, href: Href): string {
  const is = (re: RegExp) => T.footLinks.find(([, p]) => re.test(p));
  const alert = is(/^\/alerts/), filter = is(/^\/\?/), country = is(/^\/homes\/[^/]+$/); const map = T.t2?.map;
  const used = new Set([alert, filter, country].filter(Boolean));
  const b = (l: Link | [string, string] | undefined, cls: string) => (l ? `<a class="ls-btn ${cls}" href="${esc(href(l[1]))}">${esc(l[0])}</a>` : "");
  const rest = T.footLinks.filter((l) => !used.has(l));
  return `<p class="ls-cta">${b(alert, "is-primary")}${b(filter, "")}${b(country, "")}${map ? b([P.t2!.map, map], "") : ""}</p>`
    + (rest.length ? `<p class="ls-links">${rest.map(([t, p]) => `<a href="${esc(href(p))}">${esc(t)}</a>`).join(" · ")}</p>` : "");
}

// ---- the /cheap-houses page (seo/listings/build.ts hub)
export type HubItem = { label: string; path: string; n: number };
/** A group of budgets as cards with a bar (the widest is the one with most homes). */
export const hubBands = (label: string, list: HubItem[], w: W9) => {
  if (!list.length) return "";
  const max = Math.max(1, ...list.map((x) => x.n));
  return `<h3 class="ls-h3">${esc(label)}</h3><nav class="ls-bands" aria-label="${esc(label)}">${list.map((x) => `<a href="${esc(x.path)}"><b>${esc(x.label)}</b><span>${esc(w.homes(x.n))}</span><i style="--w:${Math.max(2, Math.round((x.n / max) * 100))}%"></i></a>`).join("")}</nav>`;
};
export const HUB_LINKS = 12;
/** A group of searches as chips; a long group shows its first twelve and a button for the rest. */
export const hubChips = (id: string, label: string, list: HubItem[], w8: W8) => {
  if (!list.length) return "";
  const cut = list.length > HUB_LINKS + 3;
  return `<p id="${esc(id)}"${cut ? " data-cut" : ""}>${label ? `<b>${esc(label)}</b> ` : ""}${list.map((x) => `<a class="ls-chip" href="${esc(x.path)}">${esc(x.label)} <small>${x.n}</small></a>`).join(" ")}`
    + (cut ? ` <button type="button" class="ls-btn ls-openbtn" aria-controls="${esc(id)}" aria-expanded="false" data-on="${esc(w8.less)}" data-off="${esc(w8.all(list.length))}" onclick="${esc(OPEN_JS)}">${esc(w8.all(list.length))}</button>` : "") + `</p>`;
};
/** The row of countries that stays at the top of the screen. */
export const hubNav = (label: string, links: [string, string][]) => `<nav class="ls-nav" aria-label="${esc(label)}">${links.map(([h, l]) => `<a href="${esc(h)}">${esc(l)}</a>`).join("")}</nav><script>${NAV_JS}</script>`;
