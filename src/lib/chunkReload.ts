// 1-dic-2026 (block 2/30, errors): after each publish the old hashed files in /assets are gone, so a visitor who
// still has the previous page open gets "Failed to fetch dynamically imported module" the next time a lazy part
// loads (cookie banner, email box, command palette...), and the error screen showed instead of the page.
// One quiet reload picks up the new build. Same session key and 60 s guard as the route loader in App.tsx, so a
// file that is really missing never loops.
export const CHUNK_ERR = /dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk [\w-]+ failed|Unable to preload CSS/i;

export const isChunkError = (e: unknown): boolean => {
  const m = e && typeof e === "object" && "message" in e ? String((e as { message: unknown }).message) : String(e ?? "");
  return CHUNK_ERR.test(m);
};

/** Reload once per minute at most. True when a reload was started. */
export function reloadForNewBuild(): boolean {
  try {
    const k = "rh_chunk_reload", last = Number(sessionStorage.getItem(k) || 0);
    if (Date.now() - last > 60000) { sessionStorage.setItem(k, String(Date.now())); location.reload(); return true; }
  } catch { /* storage blocked: show the normal error screen */ }
  return false;
}
