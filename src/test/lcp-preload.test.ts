// Round 40 (3-dic-2026): the most important image of a prerendered page is asked for from the top of <head>.
import { expect, it } from "vitest";
import { withLcpPreload } from "../../seo/lcpPreload";

const shell = '<html lang="en"><head><title>x</title>\n<link rel="preconnect" href="https://realhunt-media.pages.dev" />\n<link rel="stylesheet" href="/a.css"></head><body><div id="root"></div></body></html>';

it("preloads the fetchpriority=high image right after the connection to the photo host", () => {
  const h = withLcpPreload(shell, '<p>x</p><img src="https://realhunt-media.pages.dev/t/a.webp" srcset="https://realhunt-media.pages.dev/t/a.webp 480w, https://realhunt-media.pages.dev/a.webp 800w" sizes="40vw" fetchpriority="high" alt="" /><img src="b.webp" loading="lazy" />');
  const tag = '<link rel="preload" as="image" href="https://realhunt-media.pages.dev/t/a.webp" imagesrcset="https://realhunt-media.pages.dev/t/a.webp 480w, https://realhunt-media.pages.dev/a.webp 800w" imagesizes="40vw" fetchpriority="high" />';
  expect(h).toContain(tag);
  expect(h.indexOf(tag)).toBeLessThan(h.indexOf('rel="stylesheet"'));
  expect(h).not.toContain('href="b.webp"');
});

it("adds nothing when no image is marked as the most important", () => {
  expect(withLcpPreload(shell, '<img src="b.webp" loading="lazy" />')).toBe(shell);
});
