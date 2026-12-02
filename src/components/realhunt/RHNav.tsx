import { createPortal } from "react-dom";
import { LogoMark } from "@/components/realhunt/Logo";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Menu, X, Heart, Bell, MessageSquare, User, LogOut, ChevronDown, Briefcase, Search, MapPin } from "lucide-react";
import { fbLead } from "@/lib/fbpixel";
import AuthModal from "@/components/realhunt/AuthModal";

// 2-dic-2026 (bloque 5, navegación): las secciones grandes de la web (Top 100, mapa, países, alquileres) también en
// esta cabecera (la de /deals, /pricing, /sell...), que antes solo llevaba a la portada, guardadas y alertas.
// "ext" = HTML estático fuera de la app (public/rentals): va con <a>, no con <Link>.
// "wide" = solo en pantallas anchas (lg), para que la barra no se rompa en tabletas.
const NAV_ITEMS: { to: string; label: string; ext?: boolean; wide?: boolean }[] = [
  { to: "/", label: "Explore" },
  { to: "/top", label: "Top 100" },
  { to: "/map", label: "Map" },
  { to: "/homes", label: "Countries", wide: true },
  { to: "/rentals", label: "Rentals", ext: true, wide: true },
  { to: "/account/saved", label: "Saved homes" },
];
const DEALS_PATHS = ["/", "/lake-como", "/find", "/ecobeachcity", "/account", "/saved", "/country", "/from", "/fit", "/map", "/swipe", "/guide", "/sell", "/legal", "/compare-homes", "/c/", "/network"];
const MENU = [["/account/profile", "Profile", User], ["/account/saved", "Saved homes", Heart], ["/account/alerts", "Alerts", Bell], ["/account/requests", "My requests", MessageSquare], ["/network/app", "Developer panel", Briefcase]] as const;

const RHNav = () => {
  const { user } = useAuth();
  const location = useLocation();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [auth, setAuth] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const onDeals = DEALS_PATHS.some((p) => (p === "/" ? location.pathname === "/" : location.pathname.startsWith(p)));
  const mobileItems = [{ to: "/", label: "Explore", icon: Search }, { to: "/map", label: "Map", icon: MapPin }, { to: "/account/saved", label: "Saved", icon: Heart }, { to: "/account/alerts", label: "Alerts", icon: Bell }];
  const isActive = (to: string) => to === "/" ? location.pathname === "/" || ["/find/", "/country/", "/from/", "/swipe", "/ecobeachcity", "/lake-como"].some(p => location.pathname.startsWith(p)) : location.pathname.startsWith(to);
  const initial = (user?.user_metadata?.full_name || user?.email || "?").slice(0, 1).toUpperCase();
  const avatar = user?.user_metadata?.avatar_url as string | undefined;

  useEffect(() => { setOpen(false); setMenu(false); }, [location.pathname]);
  useEffect(() => { const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); }; document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h); }, []);
  const signOut = async () => { await supabase.auth.signOut(); nav("/"); };

  return (
    <header className="sticky top-0 z-40 bg-paper/85 backdrop-blur-md border-b border-hairline">
      <nav aria-label="Main" className="max-w-[1240px] mx-auto flex items-center justify-between px-4 md:px-6 h-14 md:h-16">
        <Link to="/" className="inline-flex items-center gap-2.5 font-display text-[22px] tracking-tight text-ink leading-none"><LogoMark />RealHunt</Link>

        <div className="hidden md:flex items-center gap-5 lg:gap-6 text-[14px]">
          {NAV_ITEMS.map((item) => item.ext ? <a key={item.to} href={item.to} className={`transition-colors text-ink-muted hover:text-ink${item.wide ? " hidden lg:inline" : ""}`}>{item.label}</a> : <Link key={item.to} to={item.to} aria-current={isActive(item.to) ? "page" : undefined} className={`transition-colors ${isActive(item.to) ? "text-ink font-medium" : "text-ink-muted hover:text-ink"}${item.wide ? " hidden lg:inline" : ""}`}>{item.label}</Link>)}

          {!onDeals && <Link to={user ? "/app" : "/auth/sign-up"} onClick={() => { if (!user) fbLead({ content_name: "open_the_app", source: "nav_desktop" }); }} className="rh-btn-primary !px-5 !py-2.5 !text-[14px]">Open the app →</Link>}
          {user ? (
            <div className="relative" ref={menuRef}>
              <button type="button" onClick={() => setMenu((v) => !v)} aria-label="Account menu" aria-haspopup="menu" aria-expanded={menu} className="inline-flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-hairline bg-white hover:border-ink">
                {avatar ? <img src={avatar} alt="" className="h-8 w-8 rounded-full object-cover" referrerPolicy="no-referrer" /> : <span className="h-8 w-8 rounded-full bg-ink text-paper inline-flex items-center justify-center text-[13px] font-medium">{initial}</span>}
                <ChevronDown size={14} className="text-ink-muted" aria-hidden="true" />
              </button>
              {menu && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-hairline bg-white shadow-xl p-2 z-50">
                  <p className="px-3 py-2 text-[12px] text-ink-muted truncate">{user.email}</p>
                  {MENU.map(([to, l, I]) => <Link key={to} to={to} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[14px] hover:bg-paper"><I size={15} className="text-ink-muted" /> {l}</Link>)}
                  <Link to="/network" className="flex items-center gap-2.5 px-3 py-2 text-[13px] text-ink-muted hover:text-ink">For developers</Link>
                  <button onClick={signOut} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[14px] hover:bg-paper text-left"><LogOut size={15} className="text-ink-muted" /> Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <button onClick={() => setAuth(true)} className="px-4 py-2 rounded-full border border-ink text-[14px] font-medium hover:bg-ink hover:text-paper transition-colors">Sign in</button>
          )}
        </div>

        <div className="md:hidden flex items-center gap-1.5">

          {user ? <Link to="/account/saved" aria-label="Account" className="p-1">{avatar ? <img src={avatar} alt="" className="h-8 w-8 rounded-full object-cover" referrerPolicy="no-referrer" /> : <span className="h-8 w-8 rounded-full bg-ink text-paper inline-flex items-center justify-center text-[13px]">{initial}</span>}</Link> : <button onClick={() => setAuth(true)} className="px-4 min-h-10 inline-flex items-center rounded-full border border-ink text-[14px] font-medium">Sign in</button>}
          <button type="button" className="p-2.5 -mr-2.5 text-ink" onClick={() => setOpen((v) => !v)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="rh-nav-mobile">{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </nav>

      {open && (
        <div id="rh-nav-mobile" className="md:hidden border-t border-hairline bg-paper">
          <div className="max-w-[1240px] mx-auto px-4 py-4 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => item.ext ? <a key={item.to} href={item.to} className="py-3 text-ink text-[15px] hairline-b">{item.label}</a> : <Link key={item.to} to={item.to} className="py-3 text-ink text-[15px] hairline-b">{item.label}</Link>)}
            <Link to="/account/alerts" className="py-3 text-ink text-[15px] hairline-b">Alerts</Link>
            {user && MENU.map(([to, l, I]) => <Link key={to} to={to} className="py-3 text-ink text-[15px] hairline-b inline-flex items-center gap-2"><I size={15} className="text-ink-muted" /> {l}</Link>)}
            {user ? <button onClick={signOut} className="py-3 text-ink text-[15px] text-left inline-flex items-center gap-2"><LogOut size={15} className="text-ink-muted" /> Sign out</button> : <button onClick={() => setAuth(true)} className="py-3 text-ink text-[15px] hairline-b text-left">Sign in</button>}
            <Link to="/network" className="pt-3 mt-2 border-t border-hairline text-[13px] text-ink-muted">For developers</Link>
            {!onDeals && <Link to={user ? "/app" : "/auth/sign-up"} className="rh-btn-primary mt-3 w-full">Open the app →</Link>}
          </div>
        </div>
      )}
      {onDeals && createPortal(<nav aria-label="Mobile navigation" className="rh-mobile-nav md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-hairline bg-white/95 backdrop-blur-md" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="grid grid-cols-4 h-16">{mobileItems.map(({ to, label, icon: Icon }) => <Link key={to} to={to} aria-current={isActive(to) ? "page" : undefined} className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${isActive(to) ? "text-sky-600" : "text-ink-muted"}`}><Icon size={21} strokeWidth={isActive(to) ? 2.3 : 1.7} /><span>{label}</span></Link>)}</div>
      </nav>, document.body)}
      <AuthModal open={auth} onClose={() => setAuth(false)} title="Sign in to RealHunt" subtitle="Free. Save homes, set alerts and get everything about any home by email." />
    </header>
  );
};

export default RHNav;

