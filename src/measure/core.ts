// Pure helpers of the measurement module (no window, no storage), so they can be tested and reused.
import families from "../../seo/reach/families.json";

const RULES: [string, RegExp][] = (families.families as string[][]).map(([name, re]) => [name, new RegExp(re)]);
// Language folders of the site: Spanish (seo/es.ts) and the listing pages of seo/langs.
const LANG = /^\/(es|de|ru|fr|nl|pl)(?=\/|$)/;
export const stripEs = (path: string) => path.replace(LANG, "") || "/";
export const langOf = (path: string) => LANG.exec(path)?.[1] || "en";
/** The family of a page (front, home, country, listing, guide...): the unit every report is grouped by. */
export function familyOf(path: string): string {
  const p = stripEs(String(path || "/").replace(/[?#].*$/, "").replace(/\/+$/, "") || "/");
  for (const [name, re] of RULES) if (re.test(p)) return name;
  return "app";
}

export type Source = { kind: "ai" | "search" | "social" | "direct" | "internal" | "other"; source: string };
// Hosts are matched on their end, so chat.openai.com and www.perplexity.ai both count.
const AI: [RegExp, string][] = [
  [/(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$|(^|\.)openai\.com$/, "chatgpt"], [/(^|\.)perplexity\.ai$/, "perplexity"], [/(^|\.)claude\.ai$/, "claude"],
  [/^gemini\.google\.com$|^bard\.google\.com$/, "gemini"], [/^copilot\.microsoft\.com$|(^|\.)copilot\.com$/, "copilot"], [/(^|\.)you\.com$/, "you"], [/(^|\.)phind\.com$/, "phind"],
  [/^chat\.mistral\.ai$/, "mistral"], [/(^|\.)meta\.ai$/, "meta-ai"], [/(^|\.)deepseek\.com$/, "deepseek"], [/(^|\.)grok\.com$/, "grok"],
];
const SEARCH: [RegExp, string][] = [
  [/(^|\.)google\.[a-z.]{2,6}$/, "google"], [/(^|\.)bing\.com$/, "bing"], [/(^|\.)duckduckgo\.com$/, "duckduckgo"], [/(^|\.)yandex\.[a-z.]{2,6}$|^ya\.ru$/, "yandex"], [/(^|\.)ecosia\.org$/, "ecosia"],
  [/^search\.brave\.com$/, "brave"], [/(^|\.)qwant\.com$/, "qwant"], [/(^|\.)startpage\.com$/, "startpage"], [/(^|\.)baidu\.com$/, "baidu"], [/(^|\.)naver\.com$/, "naver"], [/(^|\.)seznam\.cz$/, "seznam"],
  [/(^|\.)yahoo\.[a-z.]{2,6}$/, "yahoo"], [/(^|\.)kagi\.com$/, "kagi"], [/(^|\.)mojeek\.com$/, "mojeek"], [/(^|\.)yep\.com$/, "yep"],
];
const SOCIAL: [RegExp, string][] = [
  [/(^|\.)x\.com$|(^|\.)twitter\.com$|^t\.co$/, "x"], [/(^|\.)facebook\.com$|^fb\.me$/, "facebook"], [/(^|\.)instagram\.com$/, "instagram"], [/(^|\.)linkedin\.com$|^lnkd\.in$/, "linkedin"],
  [/(^|\.)reddit\.com$/, "reddit"], [/(^|\.)youtube\.com$|^youtu\.be$/, "youtube"], [/(^|\.)pinterest\.[a-z.]{2,6}$/, "pinterest"], [/(^|\.)tiktok\.com$/, "tiktok"], [/^t\.me$|(^|\.)telegram\.org$/, "telegram"], [/(^|\.)whatsapp\.com$|^wa\.me$/, "whatsapp"],
];
const find = (host: string, list: [RegExp, string][]) => { for (const [re, name] of list) if (name && re.test(host)) return name; return ""; };

/** Where a visit came from, as a kind and a short fixed name. Never the address of the page it came from. */
export function classifySource(referrer: string, search: string, ownHost = "realhunt.co"): Source {
  let utm = "";
  try { utm = (new URLSearchParams(search || "").get("utm_source") || "").toLowerCase().replace(/^www\./, ""); } catch { utm = ""; }
  // ChatGPT and others add utm_source=<their host> to the links they show, and often send no referrer
  if (utm) { const ai = find(utm, AI); if (ai) return { kind: "ai", source: ai }; }
  let host = "";
  try { host = referrer ? new URL(referrer).hostname.toLowerCase().replace(/^www\./, "") : ""; } catch { host = ""; }
  if (!host) return { kind: "direct", source: utm && /^[a-z0-9_.-]{1,30}$/.test(utm) ? "utm" : "none" };
  if (host === ownHost || host.endsWith("." + ownHost)) return { kind: "internal", source: "self" };
  const ai = find(host, AI); if (ai) return { kind: "ai", source: ai };
  const se = find(host, SEARCH); if (se) return { kind: "search", source: se };
  const so = find(host, SOCIAL); if (so) return { kind: "social", source: so };
  return { kind: "other", source: "other" };
}

/** What a search with no results was about, without sending what the person typed: the country it names, if it
 * names one of ours, and nothing else. (src/lib/rh.ts: search strings are never sent.) */
export function emptySearchKind(q: string, countries: string[]): string {
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z ]+/g, " ").replace(/\s+/g, " ").trim();
  const text = ` ${norm(String(q || ""))} `;
  if (text.trim().length < 2) return "empty";
  for (const c of countries) { const n = norm(c); if (n.length >= 4 && text.includes(` ${n} `)) return "country:" + n.replace(/ /g, "-"); }
  return "other";
}

/** Events of the app (src/lib/rh.ts track) that say a visit was worth something, and their name in the reports. */
export const VALUE_EVENTS: Record<string, string> = { original_listing_opened: "listing_click", open_post: "listing_click", alert: "alert_created", newsletter: "newsletter_signup", community_save: "home_saved", favorite: "home_saved", want_this: "wants_home", share: "share", auth_confirmed: "account_created" };

/** 7-dic-2026 (list of 1,000, items 627 and 628): a script error, as a short label without personal data. Keeps the
 * error's kind and a short message with every address, number and quoted text taken out, plus the browser family.
 * Returns null for errors that are not ours to fix (browser extensions, cross-origin "Script error."). */
export function errorLabel(message: string, source: string, ua: string): { kind: string; msg: string; browser: string } | null {
  const m = String(message || "").trim();
  const src = String(source || "");
  if (!m || /^Script error\.?$/i.test(m)) return null;
  if (/^(chrome|moz|safari|safari-web)-extension:/i.test(src)) return null;
  if (src && !/realhunt|^\/|^$/i.test(src.replace(/^https?:\/\/(www\.)?/i, "").split("/")[0] + "/") && !/^https?:\/\/(www\.)?realhunt\.co/i.test(src)) return null;
  const kind = /^([A-Z][A-Za-z]*Error)\b/.exec(m)?.[1] || "Error";
  const msg = m.replace(/^[A-Z][A-Za-z]*Error:\s*/, "").replace(/https?:\/\/\S+/g, "<url>").replace(/(["'`])[^"'`]*\1/g, "<text>").replace(/\d+/g, "#").slice(0, 90);
  const u = String(ua || "");
  const browser = /Edg\//.test(u) ? "edge" : /SamsungBrowser/.test(u) ? "samsung" : /Firefox\//.test(u) ? "firefox" : /CriOS|Chrome\//.test(u) ? "chrome" : /Safari\//.test(u) ? "safari" : "other";
  return { kind, msg, browser };
}
