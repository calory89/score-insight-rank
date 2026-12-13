import { describe, expect, it } from "vitest";
import { buildTranslator } from "@/lib/lang";

// 14-dic-2026: Spanish home texts already write "€58.148"; the page showed "58,15 €".
describe("euro amounts in texts that are already Spanish", () => {
  const t = buildTranslator([]);
  it("keeps dotted thousands as thousands", () => {
    expect(t("Precio solicitado aproximadamente €58.148, aproximadamente €176/m².")).toContain("58.148 €");
    expect(t("Precio solicitado aproximadamente €58.148, aproximadamente €176/m².")).not.toContain("58,15");
    expect(t("Unos €1.250.000 en total.")).toContain("1.250.000 €");
  });
  it("still turns English amounts into Spanish format", () => {
    expect(t("From €95,000.")).toContain("95.000 €");
    expect(t("Rent €12.50 a night")).toContain("12,5 €");
  });
});
