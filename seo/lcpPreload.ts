// 3-dic-2026 (round 40, speed): the image a prerendered page marks as most important (fetchpriority="high", the first
// card or the first photo) is asked for from the top of <head>, next to the connection to the photo host, instead of
// when the parser reaches it 40-50 KB into the page. On /homes/spain it waited ~3 s on a slow phone. Pure, tested in
// src/test/lcp-preload.test.ts; used by renderHtml in seo/prerender.ts.
const PC = '<link rel="preconnect" href="https://realhunt-media.pages.dev" />';
export function withLcpPreload(html: string, body: string | undefined): string {
  const img = body ? /<img\b[^>]*\bfetchpriority="high"[^>]*>/.exec(body)?.[0] : undefined;
  if (!img) return html;
  const at = (k: string) => new RegExp(`\\s${k}="([^"]*)"`).exec(img)?.[1];
  const src = at("src"), set = at("srcset"), sizes = at("sizes");
  if (!src) return html;
  const tag = `<link rel="preload" as="image" href="${src}"${set ? ` imagesrcset="${set}"` : ""}${set && sizes ? ` imagesizes="${sizes}"` : ""} fetchpriority="high" />`;
  return html.includes(PC) ? html.replace(PC, () => PC + tag) : html.replace("</head>", () => tag + "</head>");
}
