import { describe, expect, it } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import { writeFeeds, countryGroups } from "../../seo/reach/feeds";

const row = (i: number, country: string) => ({ slug: `h${country[0]}${i}`, country, title: `House ${i}`, price_eur: 50000 + i, nota: 92, publish_at: `2026-12-0${i + 1}T10:00:00Z`, image_urls: [] }) as any;

describe("one RSS feed per country (list of 1,000, item 240)", () => {
  it("groups homes by the slug of their country page", () => {
    const g = countryGroups([row(1, "United Kingdom"), row(2, "Denmark")]);
    expect([...g.keys()].sort()).toEqual(["denmark", "united-kingdom"]);
  });
  it("writes /feeds/<country>.xml only with 3+ homes and a country page, and names it in that page", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "rhf-"));
    fs.mkdirSync(path.join(root, "homes", "denmark"), { recursive: true });
    fs.writeFileSync(path.join(root, "homes", "denmark", "index.html"), "<html><head><title>x</title></head><body></body></html>");
    const rows = [row(1, "Denmark"), row(2, "Denmark"), row(3, "Denmark"), row(1, "Peru")];
    const has = (p: string) => fs.existsSync(path.join(root, p.replace(/^\/+/, ""), "index.html"));
    const done = writeFeeds({ root, rows, posts: [], postsEs: [], today: "2026-12-07", has });
    expect(done).toContain("feeds/denmark.xml");
    expect(done).not.toContain("feeds/peru.xml");
    const xml = fs.readFileSync(path.join(root, "feeds", "denmark.xml"), "utf8");
    expect(xml).toContain("<title>RealHunt: new homes in Denmark</title>");
    expect((xml.match(/<item>/g) || []).length).toBe(3);
    expect(fs.readFileSync(path.join(root, "homes", "denmark", "index.html"), "utf8")).toContain('href="https://realhunt.co/feeds/denmark.xml"');
  });
});
