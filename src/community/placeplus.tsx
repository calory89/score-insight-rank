// 4-dic-2026 (Carlos, ideas 26, 27, 28, 31): "the place" on a home page. The weather right now and last year's
// climate month by month (Open-Meteo), how far the nearest hospital and beach are (OpenStreetMap), photos taken near
// the town by real people (Wikimedia Commons, with author and licence) and a 3D look in Google Earth. Each part loads
// only when it comes near the screen, and hides itself when its source has nothing.
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { isEs } from "@/lib/lang";
import { monthly, lastYear, sky, nearest, photos, earthHref, type Month, type Photo } from "./placeLogic";
import "./placeplus.css";

const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function Climate({ m, es, year }: { m: Month[]; es: boolean; year: number }) {
  const W = 336, H = 150, top = 14, base = 112, bw = W / 12;
  const maxRain = Math.max(30, ...m.map((x) => x.rain));
  const tMin = Math.min(...m.map((x) => x.lo)) - 2, tMax = Math.max(...m.map((x) => x.hi)) + 2;
  const y = (v: number) => base - ((v - tMin) / (tMax - tMin || 1)) * (base - top);
  const line = (k: "hi" | "lo") => m.map((x, i) => `${(i + 0.5) * bw},${y(x[k])}`).join(" ");
  const names = es ? MES : MON;
  const warm = m.reduce((a, b) => (b.hi > a.hi ? b : a)), cold = m.reduce((a, b) => (b.lo < a.lo ? b : a)), wet = m.reduce((a, b) => (b.rain > a.rain ? b : a));
  const total = m.reduce((s, x) => s + x.rain, 0);
  return (
    <figure className="pp-climate">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={es ? `Clima de ${year}: temperaturas y lluvia por mes` : `Climate in ${year}: temperatures and rain by month`}>
        {m.map((x, i) => { const h = (x.rain / maxRain) * 60; return <rect key={i} className="pp-rain" x={i * bw + 4} y={base - h} width={bw - 8} height={h} rx={2}><title>{`${names[i]}: ${x.rain} mm`}</title></rect>; })}
        <polyline className="pp-hi" points={line("hi")} />
        <polyline className="pp-lo" points={line("lo")} />
        {m.map((x, i) => <text key={i} className="pp-mon" x={(i + 0.5) * bw} y={H - 22} textAnchor="middle">{names[i]}</text>)}
        {m.map((x, i) => <text key={"t" + i} className="pp-temp" x={(i + 0.5) * bw} y={y(x.hi) - 5} textAnchor="middle">{x.hi}°</text>)}
      </svg>
      <figcaption>
        <span className="pp-key pp-key-hi">{es ? "Máxima media" : "Average high"}</span> <span className="pp-key pp-key-lo">{es ? "Mínima media" : "Average low"}</span> <span className="pp-key pp-key-rain">{es ? "Lluvia del mes" : "Rain in the month"}</span>
        <p>{es
          ? `En ${year}: el mes más caluroso fue ${names[warm.m]} (${warm.hi}° de máxima media), el más frío ${names[cold.m]} (${cold.lo}° de mínima) y el más lluvioso ${names[wet.m]} (${wet.rain} mm). En todo el año llovieron ${total} mm.`
          : `In ${year}: the warmest month was ${names[warm.m]} (${warm.hi}° average high), the coldest ${names[cold.m]} (${cold.lo}° average low) and the wettest ${names[wet.m]} (${wet.rain} mm). ${total} mm of rain fell in the whole year.`}</p>
      </figcaption>
    </figure>
  );
}

function Inner({ slug }: { slug: string }) {
  const es = isEs();
  const [pt, setPt] = useState<{ lat: number; lng: number; approx: boolean } | null>(null);
  const [now, setNow] = useState<{ t: number; code: number; wind: number } | null>(null);
  const [clim, setClim] = useState<Month[]>([]);
  const [near, setNear] = useState<Record<string, { km: number; name: string }>>({});
  const [pics, setPics] = useState<Photo[]>([]);
  const yr = lastYear();

  useEffect(() => {
    let on = true;
    setPt(null); setNow(null); setClim([]); setNear({}); setPics([]);
    (supabase.rpc as any)("community_nearby", { p_slug: slug }).then(({ data }: any) => {
      if (on && data && typeof data.lat === "number" && typeof data.lng === "number") setPt({ lat: data.lat, lng: data.lng, approx: !!data.approx });
    }).catch(() => {});
    return () => { on = false; };
  }, [slug]);

  useEffect(() => {
    if (!pt) return;
    let on = true;
    const ll = `latitude=${pt.lat.toFixed(3)}&longitude=${pt.lng.toFixed(3)}`;
    fetch(`https://api.open-meteo.com/v1/forecast?${ll}&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto`).then((r) => r.json()).then((j) => {
      const c = j?.current; if (on && c && typeof c.temperature_2m === "number") setNow({ t: Math.round(c.temperature_2m), code: Number(c.weather_code), wind: Math.round(Number(c.wind_speed_10m) || 0) });
    }).catch(() => {});
    fetch(`https://archive-api.open-meteo.com/v1/archive?${ll}&start_date=${yr.start}&end_date=${yr.end}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`).then((r) => r.json()).then((j) => { if (on) setClim(monthly(j?.daily)); }).catch(() => {});
    fetch(`https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=geosearch&ggscoord=${pt.lat.toFixed(4)}%7C${pt.lng.toFixed(4)}&ggsradius=10000&ggsnamespace=6&ggslimit=30&prop=imageinfo&iiprop=url%7Cmime%7Cextmetadata&iiurlwidth=320`).then((r) => r.json()).then((j) => { if (on) setPics(photos(j?.query?.pages)); }).catch(() => {});
    if (!pt.approx) {
      const q = `[out:json][timeout:20];(nwr(around:40000,${pt.lat},${pt.lng})[amenity=hospital];nwr(around:40000,${pt.lat},${pt.lng})[natural=beach];);out center tags 200;`;
      const ask = (host: string) => fetch(`https://${host}/api/interpreter`, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" } }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
      ask("overpass-api.de").catch(() => ask("overpass.kumi.systems")).then((j) => {
        if (on) setNear(nearest(pt, j?.elements || [], (e) => (e.tags?.amenity === "hospital" ? "hospital" : e.tags?.natural === "beach" ? "beach" : null)));
      }).catch(() => {});
    }
    return () => { on = false; };
  }, [pt?.lat, pt?.lng, pt?.approx]);

  if (!pt) return null;
  const kmTxt = (v: number) => (v < 1 ? (es ? "menos de 1 km" : "under 1 km") : `${Math.round(v)} km`);
  const hasAny = now || clim.length || pics.length || near.hospital || near.beach;
  return (
    <section className="pp" aria-labelledby="pp-h">
      <h2 id="pp-h">{es ? "Cómo es el sitio" : "What the place is like"}</h2>
      {now && <p className="pp-now"><b>{now.t}°</b> {sky(now.code, es)}{now.wind ? (es ? ` · viento ${now.wind} km/h` : ` · wind ${now.wind} km/h`) : ""} <small>{es ? "ahora mismo en la zona" : "right now in the area"}</small></p>}
      {clim.length === 12 && <Climate m={clim} es={es} year={yr.year} />}
      {(near.hospital || near.beach) && (
        <ul className="pp-near">
          {near.hospital && <li><span>{es ? "Hospital más cercano" : "Nearest hospital"}{near.hospital.name ? ` · ${near.hospital.name}` : ""}</span><b>{kmTxt(near.hospital.km)}</b></li>}
          {near.beach && <li><span>{es ? "Playa más cercana" : "Nearest beach"}{near.beach.name ? ` · ${near.beach.name}` : ""}</span><b>{kmTxt(near.beach.km)}</b></li>}
        </ul>
      )}
      {pics.length > 0 && (
        <div className="pp-pics">
          <h3>{es ? "Fotos de la zona hechas por gente de allí y viajeros" : "Photos of the area by locals and travellers"}</h3>
          <ul>{pics.map((p) => (
            <li key={p.page}><a href={p.page} target="_blank" rel="noopener noreferrer nofollow"><img src={p.thumb} alt={p.title} loading="lazy" decoding="async" width={160} height={120} /></a><small>{p.author} · {p.licence}</small></li>
          ))}</ul>
        </div>
      )}
      <p className="pp-links"><a className="hunt-secondary" href={earthHref(pt.lat, pt.lng)} target="_blank" rel="noopener noreferrer nofollow">{es ? "Ver la zona en 3D (Google Earth)" : "See the area in 3D (Google Earth)"}</a></p>
      {hasAny && <p className="hunt-fine">{es ? "Fuentes: " : "Sources: "}<a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>{es ? ` (tiempo actual y datos diarios de ${yr.year})` : ` (weather now and daily records of ${yr.year})`}, <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>{es ? " (hospitales y playas, en línea recta desde la zona)" : " (hospitals and beaches, straight line from the area)"}, <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>{es ? " (fotos a menos de 10 km, no de esta casa)" : " (photos within 10 km, not of this home)"}.</p>}
    </section>
  );
}

export default function PlacePlus({ deal }: { deal: { slug: string } }) {
  return <Inner slug={deal.slug} />;
}
