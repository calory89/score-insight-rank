import { Link } from "react-router-dom";
import { ShieldCheck, FileSearch } from "lucide-react";

const RHFooter = () => (
  <footer className="border-t border-hairline bg-paper">
    <div className="max-w-[1140px] mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-hairline bg-surface text-[12px] text-ink-muted">
          <FileSearch size={13} className="text-[#D4420C]" aria-hidden="true" />
          No black box, every number sourced
        </span>
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-hairline bg-surface text-[12px] text-ink-muted">
          <ShieldCheck size={13} className="text-[#1E6B4F]" aria-hidden="true" />
          GDPR-friendly, we never sell your data
        </span>
      </div>
      <nav aria-label="About RealHunt" className="flex flex-wrap items-center gap-x-6 gap-y-0 md:gap-y-2 md:justify-end text-[13px] text-ink-soft [&>a]:py-2.5 md:[&>a]:py-1">
        <Link to="/method" className="hover:text-ink transition-colors">Method</Link>
        <Link to="/pricing" className="hover:text-ink transition-colors">Pricing</Link>
        <Link to="/for-agents" className="hover:text-ink transition-colors">For Agents</Link>
        <Link to="/legal/terms" className="hover:text-ink transition-colors">Terms</Link>
        <Link to="/legal/privacy" className="hover:text-ink transition-colors">Privacy</Link>
        <Link to="/about" className="hover:text-ink transition-colors">About</Link>
        <a href="mailto:carlos@equinoxinvestmentgroup.com" className="hover:text-ink transition-colors">Contact</a>
      </nav>
    </div>
    {/* 2-dic-2026 (bloque 5, navegación): una fila con las secciones grandes, para seguir mirando casas al llegar al final */}
    <nav aria-label="Explore RealHunt" className="border-t border-hairline">
      <div className="max-w-[1140px] mx-auto px-6 py-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-ink-soft [&>a]:py-1.5">
        <span className="font-medium text-ink">Keep exploring:</span>
        <Link to="/" className="hover:text-ink transition-colors">All homes</Link>
        <Link to="/top" className="hover:text-ink transition-colors">Top 100</Link>
        <Link to="/map" className="hover:text-ink transition-colors">Map</Link>
        <Link to="/homes" className="hover:text-ink transition-colors">Homes by country</Link>
        <Link to="/new-builds" className="hover:text-ink transition-colors">New builds</Link>
        <a href="/rentals" className="hover:text-ink transition-colors">Rentals</a>
        <Link to="/guide" className="hover:text-ink transition-colors">Buying guides</Link>
        <Link to="/tools" className="hover:text-ink transition-colors">Calculators</Link>
        <Link to="/extension" className="hover:text-ink transition-colors">Score any home</Link>
      </div>
      {/* bloque 15: los cinco Top 100 por destino también desde las páginas con el pie viejo (/deals, /pricing, /sell...) */}
      <div className="max-w-[1140px] mx-auto px-6 pb-5 -mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-ink-soft [&>a]:py-1.5">
        <span className="font-medium text-ink">Top 100 new builds:</span>
        {[["bali", "Bali"], ["phuket", "Phuket"], ["tulum", "Tulum"], ["batumi", "Batumi"], ["samui", "Koh Samui"]].map(([k, n]) => <Link key={k} to={`/top/${k}`} className="hover:text-ink transition-colors">{n}</Link>)}
      </div>
    </nav>
    <div className="border-t border-hairline">
      <div className="max-w-[1140px] mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[12px] text-ink-soft">
        <div className="flex items-center gap-3">
          <span className="font-display text-[16px] text-ink leading-none">RealHunt</span>
          <span>·</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
        <span>Made with rigor in <span role="img" aria-label="Spain">🇪🇸</span> · realhunt.co</span>
      </div>
    </div>
  </footer>
);

export default RHFooter;
