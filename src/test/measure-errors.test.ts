import { describe, expect, it } from "vitest";
import { errorLabel } from "@/measure/core";
const CH = "Mozilla/5.0 (iPhone) AppleWebKit Chrome/120 Safari/537";
describe("script errors as labels without personal data (list of 1,000, items 627 and 628)", () => {
  it("keeps the kind and a short message, without addresses, quoted text or numbers", () => {
    expect(errorLabel("TypeError: Cannot read properties of undefined (reading 'price_eur')", "https://realhunt.co/assets/a.js", CH))
      .toEqual({ kind: "TypeError", msg: "Cannot read properties of undefined (reading <text>)", browser: "chrome" });
    expect(errorLabel("Failed to fetch https://realhunt.co/data/x.json?id=123", "", "Mozilla/5.0 Firefox/121")!.msg).toBe("Failed to fetch <url>");
    expect(errorLabel("ReferenceError: x is not defined", "/assets/b.js", "Mozilla/5.0 (Macintosh) Version/17 Safari/605")).toMatchObject({ kind: "ReferenceError", browser: "safari" });
  });
  it("drops errors that are not ours", () => {
    expect(errorLabel("Script error.", "", CH)).toBeNull();
    expect(errorLabel("boom", "chrome-extension://abc/content.js", CH)).toBeNull();
    expect(errorLabel("boom", "https://www.googletagmanager.com/gtag/js", CH)).toBeNull();
    expect(errorLabel("", "", CH)).toBeNull();
  });
});
