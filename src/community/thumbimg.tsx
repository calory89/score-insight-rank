// <img> for a home photo shown small (cards, lists, podiums): loads the 480 px thumbnail and falls back to the
// original photo if the thumbnail is not there yet. See src/lib/thumbs.ts.
import type { ImgHTMLAttributes } from "react";
import { thumb, onThumbError } from "@/lib/thumbs";
import { useNear, BLANK } from "./nearimg";

export function ThumbImg({ src, onError, decoding = "async", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return <img {...props} decoding={decoding} src={thumb(src)} onError={(e) => { if (!onThumbError(e.currentTarget, src)) onError?.(e); }} />;
}

/** A small photo that is only asked for when it is near the screen (round 10, see nearimg.ts). */
export function NearThumb({ src, now, wait = 600, alt = "", width = 240, height = 320, ...props }: ImgHTMLAttributes<HTMLImageElement> & { now: boolean; wait?: number }) {
  const [ref, near] = useNear<HTMLImageElement>(now, wait);
  return <img {...props} ref={ref} alt={alt} width={width} height={height} loading="lazy" decoding="async" src={near ? thumb(src) : BLANK} onError={(e) => { if (near) onThumbError(e.currentTarget, src); }} />;
}
