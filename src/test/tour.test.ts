import { describe, it, expect } from "vitest";
import { realVideo, tourPhotos, hasTour, tourSeconds, tourRow, canPlay } from "@/community/tour";

const pics = (n: number) => Array.from({ length: n }, (_, i) => `https://img.example/p${i}.jpg`);

describe("round 6: what can be played for a home", () => {
  it("has no video when the record has none", () => {
    expect(realVideo({ slug: "a", image_urls: pics(6) })).toBeUndefined();
    expect(realVideo(null)).toBeUndefined();
  });
  it("only accepts https addresses or files of this site", () => {
    expect(realVideo({ video_url: "javascript:alert(1)" })).toBeUndefined();
    expect(realVideo({ video_url: "http://cdn.example/v.mp4" })).toBeUndefined();
    expect(realVideo({ video_url: "//evil.example/v.mp4" })).toBeUndefined();
    expect(realVideo({ video_url: "https://cdn.example/v.mp4" })).toEqual({ kind: "file", src: "https://cdn.example/v.mp4" });
    expect(realVideo({ video_url: "/videos/x.mp4" })).toEqual({ kind: "file", src: "/videos/x.mp4" });
  });
  it("turns YouTube and Vimeo links into their privacy embeds", () => {
    for (const u of ["https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3", "https://youtu.be/dQw4w9WgXcQ", "https://www.youtube.com/shorts/dQw4w9WgXcQ", "https://m.youtube.com/embed/dQw4w9WgXcQ"]) {
      const v = realVideo({ video_url: u })!;
      expect(v.kind).toBe("youtube");
      expect(v.src.startsWith("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?")).toBe(true);
      expect(v.watch).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    }
    expect(realVideo({ video_url: "https://www.youtube.com/watch?v=short" })).toBeUndefined();
    expect(realVideo({ video_url: "https://www.youtube.com/@somechannel" })).toBeUndefined();
    const vm = realVideo({ video_url: "https://vimeo.com/channels/staff/123456789" })!;
    expect(vm).toMatchObject({ kind: "vimeo", watch: "https://vimeo.com/123456789" });
    expect(vm.src).toContain("dnt=1");
    expect(realVideo({ video_url: "https://vimeo.com/about" })).toBeUndefined();
  });
  it("builds a tour from the listing's own photos, each one once, eight at most", () => {
    expect(tourPhotos({ image_urls: [...pics(3), pics(3)[0], "", "data:image/png;base64,xx", "http://plain.example/a.jpg"] })).toEqual(pics(3));
    expect(tourPhotos({ image_urls: pics(20) })).toHaveLength(8);
    expect(hasTour({ image_urls: pics(2) })).toBe(false);
    expect(hasTour({ image_urls: pics(3) })).toBe(true);
    expect(tourSeconds({ image_urls: pics(8) })).toBe(20);
    expect(tourSeconds({ image_urls: pics(5) })).toBe(13);
    expect(canPlay({ image_urls: [] })).toBe(false);
    expect(canPlay({ image_urls: [], video_url: "https://cdn.example/v.mp4" })).toBe(true);
  });
  it("puts real videos first in the row and leaves out homes with few photos", () => {
    const rows = [
      { slug: "few", image_urls: pics(3) },
      { slug: "six", image_urls: pics(6) },
      { slug: "vid", image_urls: pics(1), video_url: "https://cdn.example/v.mp4" },
      { slug: "five", image_urls: pics(5) },
    ];
    expect(tourRow(rows).map((r) => r.slug)).toEqual(["vid", "six", "five"]);
    expect(tourRow(rows, 2).map((r) => r.slug)).toEqual(["vid", "six"]);
  });
});
