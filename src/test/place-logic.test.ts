import { describe, expect, it } from "vitest";
import { monthly, lastYear, sky, nearest, photos, earthHref } from "@/community/placeLogic";

describe("the place block (ideas 26-31)", () => {
  it("averages a year of daily records by month", () => {
    const time: string[] = [], hi: number[] = [], lo: number[] = [], rain: number[] = [];
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) { time.push(`2025-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`); hi.push(10 + m); lo.push(m); rain.push(1); }
    const out = monthly({ time, temperature_2m_max: hi, temperature_2m_min: lo, precipitation_sum: rain });
    expect(out).toHaveLength(12);
    expect(out[0]).toEqual({ m: 0, hi: 11, lo: 1, rain: 28 });
    expect(monthly({ time: time.slice(0, 40), temperature_2m_max: hi, temperature_2m_min: lo })).toEqual([]);
  });
  it("takes the whole year before", () => expect(lastYear(new Date("2026-12-04"))).toEqual({ start: "2025-01-01", end: "2025-12-31", year: 2025 }));
  it("names the sky", () => { expect(sky(0, true)).toBe("Despejado"); expect(sky(63, false)).toBe("Rain"); expect(sky(999, false)).toBe(""); });
  it("finds the nearest of each kind", () => {
    const n = nearest({ lat: 0, lng: 0 }, [{ lat: 0, lon: 0.5, tags: { amenity: "hospital", name: "Far" } }, { center: { lat: 0, lon: 0.1 }, tags: { amenity: "hospital", name: "Near" } }, { lat: 0, lon: 0.2, tags: { natural: "beach" } }], (e) => (e.tags.amenity ? "hospital" : "beach"));
    expect(n.hospital.name).toBe("Near"); expect(Math.round(n.hospital.km)).toBe(11); expect(n.beach.name).toBe("");
  });
  it("keeps photos with a licence and drops maps", () => {
    const pg = (title: string, mime = "image/jpeg", lic = "CC BY-SA 4.0") => ({ title, imageinfo: [{ thumburl: "t/" + title, descriptionurl: "d/" + title, mime, extmetadata: { LicenseShortName: { value: lic }, Artist: { value: "<a href='x'>Ana</a>" } } }] });
    const out = photos({ 1: pg("File:Plaza.jpg"), 2: pg("File:Locator map of town.jpg"), 3: pg("File:Logo.svg", "image/svg+xml"), 4: pg("File:Church.jpg", "image/jpeg", "") });
    expect(out.map((p) => p.title)).toEqual(["Plaza"]);
    expect(out[0].author).toBe("Ana");
  });
  it("links Google Earth", () => expect(earthHref(41.1, 2.2)).toContain("earth.google.com/web/@41.10000,2.20000"));
});
