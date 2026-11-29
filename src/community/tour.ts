// Round 6 (29-nov-2026): what can be played for a home.
// 1. A real video of the listing (its own file, or its own YouTube / Vimeo video): only when the home's record
//    carries an address for it. Nothing is guessed or searched for.
// 2. A photo tour: the listing's own photos, shown one after the other. Never called a video.
// Pure functions, no React, so the cards can ask without loading the player.
import { listingVideo } from "@/lib/listing-media";

export type RealVideo = { kind: "file" | "youtube" | "vimeo"; src: string; watch?: string };
type HomeLike = { slug?: string; video_url?: string | null; image_urls?: string[] | null };

/** Seconds each photo stays on screen in a photo tour. */
export const TOUR_PER = 2.5;
/** A tour needs at least this many different photos, and never shows more than TOUR_MAX. */
export const TOUR_MIN = 3;
export const TOUR_MAX = 8;

const YT_HOSTS = new Set(["youtube.com", "m.youtube.com", "youtu.be", "youtube-nocookie.com"]);
const VIMEO_HOSTS = new Set(["vimeo.com", "player.vimeo.com"]);

/** The listing's real video, or nothing. Only https addresses (or a file of this site); YouTube and Vimeo become
 *  their privacy embeds (no cookie before play, no related videos), and are only ever loaded after a tap. */
export function realVideo(deal: HomeLike | null | undefined): RealVideo | undefined {
  if (!deal) return undefined;
  const raw = String(deal.video_url || listingVideo(String(deal.slug || ""))?.src || "").trim();
  if (!raw) return undefined;
  if (/^\/[^/]/.test(raw)) return { kind: "file", src: raw };
  let u: URL;
  try { u = new URL(raw); } catch { return undefined; }
  if (u.protocol !== "https:") return undefined;
  const host = u.hostname.replace(/^www\./, "").toLowerCase();
  if (YT_HOSTS.has(host)) {
    const parts = u.pathname.split("/").filter(Boolean);
    const id = host === "youtu.be" ? parts[0] : u.searchParams.get("v") || (["embed", "shorts", "live", "v"].includes(parts[0]) ? parts[1] : "");
    if (!id || !/^[\w-]{11}$/.test(id)) return undefined;
    return { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`, watch: `https://www.youtube.com/watch?v=${id}` };
  }
  if (VIMEO_HOSTS.has(host)) {
    const id = u.pathname.split("/").filter(Boolean).reverse().find((p) => /^\d{6,12}$/.test(p));
    if (!id) return undefined;
    return { kind: "vimeo", src: `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1&title=0&byline=0`, watch: `https://vimeo.com/${id}` };
  }
  return { kind: "file", src: u.toString() };
}

/** The photos a tour shows: the listing's own, each one once, in the listing's order. */
export function tourPhotos(deal: HomeLike | null | undefined): string[] {
  const seen = new Set<string>();
  for (const u of deal?.image_urls || []) {
    if (typeof u !== "string") continue;
    const s = u.trim();
    if (/^(https:\/\/|\/[^/])/.test(s)) seen.add(s);
    if (seen.size >= TOUR_MAX) break;
  }
  return [...seen];
}
export const hasTour = (deal: HomeLike | null | undefined) => tourPhotos(deal).length >= TOUR_MIN;
/** How long the photo tour of this home lasts, in whole seconds (8 photos: 20 s). */
export const tourSeconds = (deal: HomeLike | null | undefined) => Math.round(tourPhotos(deal).length * TOUR_PER);
/** Anything to play at all. */
export const canPlay = (deal: HomeLike | null | undefined) => !!realVideo(deal) || hasTour(deal);

/** The homes of a list that go in the "quick tours" row: real videos first, then the ones with most photos to
 *  show (at least `min`), keeping the order of the list (the ranking) inside each group. */
export function tourRow<T extends HomeLike>(rows: T[], max = 12, min = 5): T[] {
  const ok = rows.filter((r) => r && r.slug && (realVideo(r) || tourPhotos(r).length >= min));
  return [...ok.filter((r) => realVideo(r)), ...ok.filter((r) => !realVideo(r))].slice(0, max);
}
