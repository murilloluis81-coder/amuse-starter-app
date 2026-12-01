import { describe, expect, it } from "vitest";

import { strings } from "./strings";

describe("interface copy", () => {
  it("has a Spanish string for every English key and vice versa", () => {
    expect(Object.keys(strings.es).sort()).toEqual(Object.keys(strings.en).sort());
  });

  it("keeps the same placeholders in both languages", () => {
    const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(strings.en) as (keyof typeof strings.en)[]) {
      expect(vars(strings.es[key]), key).toEqual(vars(strings.en[key]));
    }
  });
});
