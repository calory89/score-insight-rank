import { useLocation, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { isEs, esPlace } from "@/lib/lang";
import { RecentHomes, TOP5 } from "@/community/nav-b15";

// Shown for paths that are not a page. The server already answers these with noindex.
const COUNTRIES: [string, string][] = [["spain", "Spain"], ["italy", "Italy"], ["denmark", "Denmark"], ["sweden", "Sweden"], ["france", "France"], ["united-states", "United States"], ["japan", "Japan"], ["greece", "Greece"]];

const NotFound = () => {
  const location = useLocation();
  const [q, setQ] = useState("");
  // bloque 15: en español escrito aquí (antes dependía del diccionario) y con las casas vistas hace poco
  const es = isEs();
  useEffect(() => { document.title = es ? "Página no encontrada · RealHunt" : "Page not found · RealHunt"; }, [location.pathname]);
  return (
    <main className="min-h-[70vh] flex items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-xl">
        <p className="text-sm font-semibold text-muted-foreground">404</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{es ? "Esta página no existe, pero las casas sí." : "This page does not exist, but the homes do."}</h1>
        <p className="mt-3 text-muted-foreground">{es ? "Puede que el enlace sea viejo o tenga una errata. Busca un sitio o empieza por uno de estos." : "The link may be old or mistyped. Search for a place, or start from one of these."}</p>
        <form className="mt-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); window.location.href = (es ? "/es/?q=" : "/?q=") + encodeURIComponent(q.trim()); }}>
          <label htmlFor="nf-q" className="sr-only">{es ? "Busca un país, pueblo o región" : "Search a country, town or region"}</label>
          <input id="nf-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={es ? "Busca un país, pueblo o región" : "Search a country, town or region"} type="search" enterKeyHint="search" className="min-h-11 flex-1 min-w-0 rounded-xl border border-input bg-background px-4 text-base" />
          <button className="min-h-11 rounded-xl bg-primary px-5 font-semibold text-primary-foreground">{es ? "Buscar" : "Search"}</button>
        </form>
        <div className="mt-8"><RecentHomes max={6} small /></div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link to="/" className="inline-flex min-h-11 items-center rounded-full border border-input px-4 text-sm font-medium">{es ? "Las mejores casas" : "Best homes"}</Link>
          <Link to="/new" className="inline-flex min-h-11 items-center rounded-full border border-input px-4 text-sm font-medium">{es ? "Casas nuevas" : "New homes"}</Link>
          {/* 2-dic-2026 (bloque 5): las secciones grandes también, para que un enlace viejo no sea un callejón sin salida */}
          <Link to="/top" className="inline-flex min-h-11 items-center rounded-full border border-input px-4 text-sm font-medium">Top 100</Link>
          <Link to="/map" className="inline-flex min-h-11 items-center rounded-full border border-input px-4 text-sm font-medium">{es ? "Mapa" : "Map"}</Link>
          <a href={es ? "/es/rentals" : "/rentals"} className="inline-flex min-h-11 items-center rounded-full border border-input px-4 text-sm font-medium">{es ? "Alquileres" : "Rentals"}</a>
          <Link to="/guide" className="inline-flex min-h-11 items-center rounded-full border border-input px-4 text-sm font-medium">{es ? "Guías de compra" : "Buying guides"}</Link>
          {COUNTRIES.map(([k, l]) => <Link key={k} to={`/homes/${k}`} className="inline-flex min-h-11 items-center rounded-full border border-input px-4 text-sm font-medium">{es ? esPlace(l) : l}</Link>)}
          {TOP5.map(([k, n]) => <Link key={k} to={`/top/${k}`} className="inline-flex min-h-11 items-center rounded-full border border-input px-4 text-sm font-medium">{es ? `Top 100 ${n}` : `${n} Top 100`}</Link>)}
          <Link to="/sitemap" className="inline-flex min-h-11 items-center rounded-full border border-input px-4 text-sm font-medium">{es ? "Mapa del sitio" : "Site map"}</Link>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
