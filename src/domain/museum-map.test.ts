import { describe, expect, it } from "vitest";

import {
  cityView,
  countriesWithCities,
  eligibleVisits,
  formatScore,
  groupScores,
  isValidRating,
  manualMuseumKey,
  museumScores,
  sortGroups,
  summary,
  type MapVisit,
  type MuseumPlace,
} from "./museum-map";

const place = (key: string, name: string, city = "Madrid", countryCode = "ES", category: MuseumPlace["category"] = "art"): MuseumPlace => ({
  key, name, city, countryCode, category, collectionId: null,
});
const prado = place("prado", "Prado");
const reina = place("reina", "Reina Sofía");
const man = place("man", "Museo Arqueológico Nacional", "Madrid", "ES", "history");
let n = 0;
const visit = (museum: MuseumPlace, rating: number | null, shared = false): MapVisit => ({
  id: `v${++n}`, museum, rating, shared, visitedOn: null, createdAt: "2026-01-01", source: "manual", sample: false,
});

const visits = [visit(prado, 10), visit(prado, 9, true), visit(reina, 9, true), visit(man, 8)];
const label = (k: string) => k;

describe("museum map rankings", () => {
  it("averages a museum's rated visits (Prado 10 + 9 = 9.5)", () => {
    const p = museumScores(visits).find((m) => m.museum.key === "prado");
    expect(p?.score).toBe(9.5);
    expect(p?.visits).toHaveLength(2);
  });

  it("averages museum scores, each museum once, for a city (Madrid 8.8)", () => {
    const c = cityView(visits, "ES", "madrid");
    expect(formatScore(c.score)).toBe("8.8");
    expect(c.museums.map((m) => m.museum.key)).toEqual(["prado", "reina", "man"]);
  });

  it("averages a category within the viewer's visits (Madrid Art 9.3)", () => {
    const art = groupScores(visits, "category", label).find((g) => g.key === "art");
    expect(formatScore(art?.score ?? null)).toBe("9.3");
    expect(art?.museumCount).toBe(2);
  });

  it("a friend sees only shared visits: 2 museums, Madrid 9.0", () => {
    const friend = eligibleVisits(visits, "friend");
    expect(summary(friend).museums).toBe(2);
    expect(formatScore(cityView(friend, "ES", "madrid").score)).toBe("9.0");
  });

  it("counts unrated museums but leaves them out of the average and sorts unrated groups last", () => {
    const tate = place("tate", "Tate Modern", "London", "GB");
    const vs = [...visits, visit(tate, null)];
    expect(summary(vs)).toEqual({ museums: 4, cities: 2, countries: 2 });
    const countries = sortGroups(groupScores(vs, "country", label), "rating");
    expect(countries.map((g) => [g.key, g.score === null])).toEqual([["ES", false], ["GB", true]]);
    expect(countriesWithCities(vs).map((c) => c.code).sort()).toEqual(["ES", "GB"]);
  });

  it("sorts by most museums when asked, breaking ties by score", () => {
    const louvre = place("louvre", "Louvre", "Paris", "FR");
    const g = sortGroups(groupScores([...visits, visit(louvre, 10)], "country", label), "count");
    expect(g.map((x) => x.key)).toEqual(["ES", "FR"]);
  });

  it("drops a country when its only visit stops being shared", () => {
    const louvre = place("louvre", "Louvre", "Paris", "FR");
    const lv = visit(louvre, 9, true);
    expect(countriesWithCities(eligibleVisits([...visits, lv], "friend")).map((c) => c.code)).toContain("FR");
    const unshared = { ...lv, shared: false };
    expect(countriesWithCities(eligibleVisits([...visits, unshared], "friend")).map((c) => c.code)).not.toContain("FR");
  });

  it("one country with two cities lists both; spelling variants resolve to the same city", () => {
    const bcn = place("macba", "MACBA", "Barcelona");
    const c = countriesWithCities([...visits, visit(bcn, 8)]).find((x) => x.code === "ES");
    expect(c?.cities.map((x) => x.slug).sort()).toEqual(["barcelona", "madrid"]);
    expect(manualMuseumKey("Museo  Prado", "MADRID", "es")).toBe(manualMuseumKey("museo prado", "Madrid", "ES"));
    expect(cityView([visit(place("x", "X", "Mahón"), 7)], "ES", "mao").museums).toHaveLength(1);
  });

  it("accepts only whole ratings from 1 to 10", () => {
    expect([0, 1, 10, 11, 5.5].map(isValidRating)).toEqual([false, true, true, false, false]);
  });
});
