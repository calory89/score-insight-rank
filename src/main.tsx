import "./lib/static-db";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./a11y-b8.css"; // 2-dic-2026 bloque 8: accesibilidad (zonas de toque, contraste, foco, menos movimiento)
import "./lib/perf.css";
import "./mobile-b14.css"; // 2-dic-2026 bloque 14: diseño móvil, segunda ronda (coherencia entre páginas, 40 px, letra mínima 12 px, filas deslizables)
import "./a11y-b18.css"; // 2-dic-2026 bloque 18: accesibilidad, segunda ronda (foco no tapado, 24 px, letra 12 px, alto contraste)
import { initLang, startLang } from "./lib/lang";
import { installEsUrls, dropStaleAlternates } from "./lib/esPath";
import { isChunkError, reloadForNewBuild } from "./lib/chunkReload";
import { installCalmScroll } from "./lib/calmScroll";

// 1-dic-2026: a file of the previous build is gone after a publish -> one quiet reload (src/lib/chunkReload.ts).
window.addEventListener("vite:preloadError", (e) => { if (reloadForNewBuild()) e.preventDefault(); });
window.addEventListener("unhandledrejection", (e) => { if (isChunkError(e.reason)) reloadForNewBuild(); });

installCalmScroll(); // 7-dic-2026: no animated scrolling for visitors whose system asks for less motion
dropStaleAlternates(); // the app shell served for a path with no file of its own carries the front page's hreflang
installEsUrls(); // Spanish URLs (/es/...): links, history and canonical keep the prefix

initLang().finally(() => {
  startLang();
  createRoot(document.getElementById("root")!).render(<App />);
  // 15-nov-2026: measurement helpers (src/measure) load when the browser is idle, in their own chunk
  ((window as any).requestIdleCallback || ((cb: () => void) => setTimeout(cb, 3000)))(() => { import("./measure").then((m) => m.start()).catch(() => {}); });
});
