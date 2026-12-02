// Conversion block 9/30 (2-dic-2026): one small share row for pages that had no way to pass them on (Top 100 index and
// lists, the extension page). Share opens the phone's own share sheet; where there is none it copies the link. WhatsApp
// and email open with an editable text. Every shared link carries utm_source=share&utm_medium=<channel> so visits that
// come from a share can be told apart in analytics. Nothing is sent to RealHunt's servers.
import { useState } from "react";
import { Check, Link2, Mail, MessageCircle, Share2 } from "lucide-react";
import { t } from "./i18n";

export function shareLink(url: string, medium: string) {
  try { const u = new URL(url, location.origin); u.searchParams.set("utm_source", "share"); u.searchParams.set("utm_medium", medium); return u.toString(); }
  catch { return url; }
}

export function shareEvent(place: string, method: string) {
  try { (window as any).gtag?.("event", "share", { method, content_type: place }); } catch { /* no analytics */ }
  try { (window as any).clarity?.("event", `share_${place}_${method}`); } catch { /* ignore */ }
  try { window.dispatchEvent(new Event("rh-ix")); } catch { /* ignore */ }
}

export async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* old browser or no permission */ }
  try {
    const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch { return false; }
}

export function ShareRow({ title, text, url, place, label }: { title: string; text: string; url?: string; place: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const base = url || (typeof location !== "undefined" ? location.origin + location.pathname : "https://realhunt.co/");
  const native = typeof navigator !== "undefined" && !!(navigator as any).share;
  const copy = async () => { if (await copyText(shareLink(base, "copy"))) { setCopied(true); shareEvent(place, "copy"); setTimeout(() => setCopied(false), 2500); } };
  const share = async () => {
    if (!native) { copy(); return; }
    try { await (navigator as any).share({ title, text, url: shareLink(base, "native") }); shareEvent(place, "native"); } catch { /* closed by the person */ }
  };
  return (
    <div className="rh-share" role="group" aria-label={label || t("Share this page")}>
      {native && <button type="button" className="rh-share-b" onClick={share}><Share2 size={15} aria-hidden="true" /> {t("Share")}</button>}
      <a className="rh-share-b" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${shareLink(base, "whatsapp")}`)}`} target="_blank" rel="noopener" onClick={() => shareEvent(place, "whatsapp")}><MessageCircle size={15} aria-hidden="true" /> WhatsApp</a>
      <a className="rh-share-b" href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n\n${shareLink(base, "email")}`)}`} onClick={() => shareEvent(place, "email")}><Mail size={15} aria-hidden="true" /> {t("Email")}</a>
      <button type="button" className="rh-share-b" onClick={copy}>{copied ? <Check size={15} aria-hidden="true" /> : <Link2 size={15} aria-hidden="true" />} <span aria-live="polite">{copied ? t("Link copied") : t("Copy link")}</span></button>
    </div>
  );
}
