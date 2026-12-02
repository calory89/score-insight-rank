import { describe, it, expect } from "vitest";
import { withEs } from "@/lib/esPath";

describe("Spanish URLs leave other languages alone (block 12)", () => {
  it("does not put /es in front of the German, French, Dutch, Polish and Russian pages", () => {
    for (const l of ["de", "fr", "nl", "pl", "ru"]) {
      expect(withEs(`/${l}`)).toBe(`/${l}`);
      expect(withEs(`/${l}/homes/spain`)).toBe(`/${l}/homes/spain`);
    }
  });
  it("still prefixes pages whose name only starts with those letters", () => {
    expect(withEs("/deal/x")).toBe("/es/deal/x");
    expect(withEs("/france")).toBe("/es/france");
    expect(withEs("/press")).toBe("/es/press");
  });
});
