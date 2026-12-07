// One download of the public snapshot per page (9-nov-2026). Six modules each fetched /data/rh-static.json on
// their own (about 270 KB compressed), so a home page pulled it three times. They now share this promise.
// The object is shared: treat it as read-only (mediaDeep() returns a copy, so callers that use it are safe).
// Keep this file free of imports: importing @/lib/static-db from some callers would patch supabase.rpc twice.
// (thumbs.ts is the one exception: it imports nothing but media.ts, and it must learn which photo copies exist from
// the snapshot before any card asks for one.)
import { learnThumbs } from "./thumbs";
let rawP: Promise<any> | null = null;
const download = (): Promise<any> => fetch("/data/rh-static.json", { cache: "no-cache" }).then((r) => {
  if (!r.ok) throw new Error("static data " + r.status);
  return r.json();
});
const learn = (s: any) => { try { learnThumbs(s); } catch { /* the copies are only an optimisation */ } return s; };
// 7-dic-2026 (list of 1,000, item 1): the published snapshot carries only the lead of each long "why great" text
// ("why":"split"); the full texts are in /data/rh-static-why.json. Lists that only show cards stay light; every other
// page, and anything that reads the texts (home page, filters, search, compare), gets them first via fullTexts().
// After the visitor's first tap or key press they are fetched anyway, so a later search never waits.
const LIGHT = /^\/(es\/?)?$|^\/(es\/)?(homes|map|new)(\/|$)/;
export const lightPage = (): boolean => typeof location !== "undefined" && LIGHT.test(location.pathname);
let whyP: Promise<Record<string, string> | null> | null = null;
const whyTexts = (): Promise<Record<string, string> | null> => (whyP ||= fetch("/data/rh-static-why.json", { cache: "no-cache" })
  .then((r) => { if (!r.ok) throw new Error("why " + r.status); return r.json(); })
  .catch(() => { whyP = null; return null; }));
/** Puts the full texts into rows (in place). Rows of any copy of the snapshot can be passed. */
export function joinWhy<T extends { rows?: any[] }>(s: T): Promise<T> {
  if (!s || (s as any).why !== "split" || (s as any).whyFull) return Promise.resolve(s);
  return whyTexts().then((m) => {
    if (!m) return s;
    for (const r of s.rows || []) { const t = r && m[r.slug]; if (t) r.why_great = t; }
    (s as any).whyFull = true;
    return s;
  });
}
if (typeof window !== "undefined") {
  const early = () => { snapshotRaw().then((s) => (s && s.why === "split" ? whyTexts() : null)).catch(() => {}); };
  for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, early, { once: true, passive: true, capture: true });
}
export function snapshotRaw(): Promise<any> {
  if (rawP) return rawP;
  // index.html starts this download before the app is parsed on the pages that need it (see vite.config.ts)
  const early: Promise<any> | undefined = typeof window !== "undefined" ? (window as any).__rhSnap : undefined;
  if (early) (window as any).__rhSnap = undefined;
  return (rawP = (early ? early.catch(download) : download()).then(learn).then((s) => (lightPage() ? s : joinWhy(s))).catch((e) => { rawP = null; throw e; }));
}
