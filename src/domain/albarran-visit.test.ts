import { describe, expect, it } from "vitest";
import {
  AB_MADRID_ID,
  AB_MAO_ID,
  albarranCollections,
  mergeAlbarranCollections,
} from "@/data/albarran";
import { allCollections, getCollection } from "@/data/catalogue";
import { albarranVisit, recommendAlbarran } from "./albarran-visit";
import { inDestination, resolveDestination } from "./destination";
import type { Collection, SurveyDraft } from "./types";

const draft = (over: Partial<SurveyDraft> = {}): SurveyDraft => ({
  branch: "help",
  venueId: null,
  minutes: 30,
  knowledge: "some" as SurveyDraft["knowledge"],
  styles: [],
  subjects: [],
  exploration: "balanced" as SurveyDraft["exploration"],
  favourite: "",
  theme: null,
  mood: null,
  goal: null,
  lang: "en",
  ...over,
});

describe("Albarrán Bourdais import", () => {
  it("keeps Madrid and Maó as two separate venues", () => {
    const ids = allCollections.filter((c) => c.id.includes("albarran")).map((c) => c.id);
    expect(ids.sort()).toEqual([AB_MADRID_ID, AB_MAO_ID]);
    expect(getCollection(AB_MADRID_ID)?.venue?.address).toContain("Barquillo");
    expect(getCollection(AB_MAO_ID)?.venue?.address).toContain("Maó");
  });
  it("importing twice creates no duplicates", () => {
    const once = mergeAlbarranCollections(allCollections).collections;
    const twice = mergeAlbarranCollections(once).collections;
    expect(twice.length).toBe(allCollections.length);
    expect(twice.filter((c) => c.id === AB_MAO_ID)).toHaveLength(1);
  });
  it("matches an existing record by city and address and keeps its link", () => {
    const old: Collection = {
      ...albarranCollections[0]!,
      id: "old-barquillo",
      city: "Madrid",
      sourceIds: ["legacy-src"],
      venue: {
        ...albarranCollections[0]!.venue!,
        address: "Calle del Barquillo, 13, Madrid",
        url: "https://old.example/ab",
      },
    };
    const { collections, legacyIds } = mergeAlbarranCollections([old]);
    expect(collections.map((c) => c.id).sort()).toEqual([AB_MADRID_ID, AB_MAO_ID]);
    expect(legacyIds).toEqual({ "old-barquillo": AB_MADRID_ID });
    const m = collections.find((c) => c.id === AB_MADRID_ID)!;
    expect(m.venue?.url).toBe("https://old.example/ab");
    expect(m.sourceIds).toContain("legacy-src");
  });
});

describe("destination filter", () => {
  it("reads Maó, Mahón and Menorca as the Maó destination", () => {
    for (const t of ["Maó", "Mahón", "Menorca"]) expect(resolveDestination(t)).toBe("mao");
    expect(inDestination(getCollection(AB_MAO_ID)!, "Mahón")).toBe(true);
    expect(inDestination(getCollection(AB_MAO_ID)!, "madrid")).toBe(false);
    expect(inDestination(getCollection(AB_MADRID_ID)!, null)).toBe(true);
  });
});

describe("visit timing", () => {
  it("a Maó visit cannot span the afternoon closure", () => {
    // Tuesday 2026-12-15, 13:45: only 15 minutes before the 14:00 break.
    expect(albarranVisit(AB_MAO_ID, "2026-12-15", "13:45", 30).guide?.duration_minutes).toBe(15);
    expect(albarranVisit(AB_MAO_ID, "2026-12-15", "13:50", 30).reason).toBe("too-short");
    expect(albarranVisit(AB_MAO_ID, "2026-12-15", "15:00", 30).reason).toBe("between-sessions");
    expect(albarranVisit(AB_MAO_ID, "2026-12-15", "18:00", 30).guide?.duration_minutes).toBe(30);
  });
  it("Madrid prefers the exhibition guide while Comte is on view, closed on Mondays", () => {
    expect(albarranVisit(AB_MADRID_ID, "2026-12-15", "11:00", 30).guide?.id).toBe(
      "ab-guide-comte-30",
    );
    expect(albarranVisit(AB_MADRID_ID, "2027-01-12", "11:00", 30).guide?.id).toBe(
      "ab-guide-madrid-15",
    );
    expect(albarranVisit(AB_MADRID_ID, "2026-12-14", "11:00", 30).reason).toBe("closed");
    expect(albarranVisit(AB_MADRID_ID, "2026-12-08", "11:00", 30).reason).toBe("confirm-date");
  });
  it("exhibition status follows the selected date; past shows stay archived", () => {
    const r = albarranVisit(AB_MAO_ID, "2026-12-15", null, 30);
    expect(r.current).toBeUndefined();
    expect(r.exhibitions.every((e) => e.status === "Past")).toBe(true);
    expect(albarranVisit(AB_MAO_ID, "2026-07-01", null, 30).current?.id).toBe("ab-mao-heroes-2026");
  });
});

describe("survey recommendation", () => {
  const now = new Date("2026-12-15T10:00:00Z"); // 11:00 in Madrid, Tuesday
  it("recommends Madrid for Madrid visitors, never Maó automatically", () => {
    expect(recommendAlbarran(AB_MADRID_ID, draft(), now)?.guide).toBeDefined();
    expect(recommendAlbarran(AB_MAO_ID, draft({ destination: "mao" }), now)).toBeUndefined();
    expect(recommendAlbarran(AB_MADRID_ID, draft({ destination: "mao" }), now)).toBeUndefined();
  });
  it("keeps the visitor's existing venue choice", () => {
    expect(
      recommendAlbarran(AB_MADRID_ID, draft({ venueId: "madrid-opera-gallery" }), now),
    ).toBeUndefined();
  });
});
