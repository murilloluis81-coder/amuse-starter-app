import { describe, expect, it } from "vitest";
import {
  mergeReinaArtworks,
  mergeReinaCollection,
  reinaCollection,
  reinaData,
  reinaRecord,
  REINA_ID,
} from "@/data/reina";
import { madridArtworks, madridCollections } from "@/data/madrid";
import { officialReinaImages } from "@/data/reina/images";
import { reinaExhibitionStatus, reinaVisit, recommendReina } from "./reina-visit";
import { defaultDraft } from "@/data/survey-config";

describe("Reina Sofía import", () => {
  it("keeps all 12 existing page IDs and adds three separate illustrated records", () => {
    const merged = mergeReinaArtworks(madridArtworks).filter((a) => a.collectionId === REINA_ID);
    expect(merged).toHaveLength(15);
    expect(merged.find((a) => a.registrationNumber === "DE00050")?.id).toBe("mad-5349304:guernica");
    expect(merged.find((a) => a.registrationNumber === "AS01985")?.id).toBe("mad-5349304:fair");
    expect(merged.filter((a) => a.id.startsWith("reina-sofia-"))).toHaveLength(3);
    expect(new Set(merged.map((a) => a.registrationNumber)).size).toBe(15);
  });

  it("is safe to repeat without duplicate pages and preserves source links", () => {
    const once = mergeReinaArtworks(madridArtworks);
    const twice = mergeReinaArtworks(once);
    expect(twice.filter((a) => a.collectionId === REINA_ID)).toHaveLength(15);
    expect(twice).toEqual(once);
    const collections = mergeReinaCollection(mergeReinaCollection(madridCollections));
    expect(collections.filter((c) => c.id === REINA_ID)).toHaveLength(1);
    expect(collections.find((c) => c.id === REINA_ID)?.sourceIds).toContain("venue-5349304");
    expect(reinaRecord(once.find((a) => a.id === "mad-5349304:fair")!)?.source_native_id).toBe(
      "AS01985",
    );
  });

  it("updates The Fair and keeps Spanish Dancer I catalogue-only", () => {
    const works = mergeReinaArtworks(madridArtworks).filter((a) => a.collectionId === REINA_ID);
    expect(works.find((a) => a.registrationNumber === "AS01985")?.roomLabel).toBe("205.11");
    const dancer = works.find((a) => a.registrationNumber === "AS11019");
    expect(dancer?.catalogueOnly).toBe(true);
    expect(dancer?.displayStatus).toBe("unavailable");
    expect(reinaCollection.id).toBe(REINA_ID);
  });

  it("keeps the two Gathering works distinct", () => {
    expect(reinaData.artworks.find((a) => a.source_native_id === "AD00129")?.artist_id).toBe(
      "santos",
    );
    expect(reinaData.artworks.find((a) => a.source_native_id === "AS00915")?.artist_id).toBe(
      "solana",
    );
  });

  it("keeps every official picture credit aligned with its catalogue artist", () => {
    for (const row of reinaData.artworks) {
      const image = officialReinaImages[row.source_native_id];
      if (!image) continue;
      const artist = reinaData.artists.find((entry) => entry.id === row.artist_id);
      expect(image.credit).toContain(artist?.name);
      expect(image.alt).toContain(artist?.name);
    }
  });

  it("gives all 15 records an image and uses the official museum lead picture", () => {
    const works = mergeReinaArtworks(madridArtworks).filter((a) => a.collectionId === REINA_ID);
    expect(works.filter((a) => a.image)).toHaveLength(15);
    expect(Object.keys(officialReinaImages)).toHaveLength(12);
    expect(officialReinaImages["DE00050"]?.sourcePage).toBe(
      "https://www.museoreinasofia.es/colecciones/obra/guernica",
    );
    expect(Object.values(officialReinaImages).every((image) => image.permissionStatus)).toBe(true);
    expect(reinaCollection.image?.sourcePage).toBe("https://www.museoreinasofia.es/");
  });
});

describe("Reina Sofía visit fitting", () => {
  it("selects the 30-minute Guernica guide when history is the visitor’s interest", () => {
    const result = reinaVisit("2026-12-09", "12:00", 30, ["history"]);
    expect(result.guide?.id).toBe("reina-guide-guernica-30");
    expect(result.available).toBe(30);
    expect(result.requiredExit).toBe("20:45");
  });

  it("closes on Tuesdays even though other weekdays use the same hours", () => {
    const result = reinaVisit("2026-12-08", "12:00", 30, ["history"]);
    expect(result.reason).toBe("closed");
    expect(result.guide).toBeUndefined();
  });

  it("uses reduced Sunday hours and blocks a guide near last admission and exit", () => {
    const near = reinaVisit("2026-12-13", "13:50", 30, ["history"]);
    expect(near.close).toBe("14:30");
    expect(near.lastAdmission).toBe("14:00");
    expect(near.requiredExit).toBe("14:15");
    expect(near.available).toBe(25);
    expect(near.reason).toBe("too-short");
    expect(near.guide).toBeUndefined();
    expect(reinaVisit("2026-12-13", "14:01", 30).reason).toBe("last-admission");
  });

  it("marks exhibitions by the selected date, including their closing day", () => {
    expect(reinaExhibitionStatus("2026-11-11", "2027-03-15", "2027-03-15")).toBe("On view");
    expect(reinaExhibitionStatus("2026-11-11", "2027-03-15", "2027-03-16")).toBe("Past");
  });

  it("offers the 45-minute Surrealism guide when that budget fits", () => {
    expect(reinaVisit("2026-12-09", "12:00", 45, ["surrealism"]).guide?.id).toBe(
      "reina-guide-surrealism-45",
    );
  });

  it("uses interests to choose between 60-minute guides", () => {
    expect(reinaVisit("2026-12-09", "12:00", 60, ["abstract_geometric"]).guide?.id).toBe(
      "reina-guide-cubism-60",
    );
    expect(reinaVisit("2026-12-09", "12:00", 90, ["surrealism"]).guide?.id).toBe(
      "reina-guide-highlights-90",
    );
  });

  it("maps survey style choices to the matching 60-minute Cubism guide", () => {
    const result = recommendReina({
      ...defaultDraft,
      branch: "help",
      minutes: 60,
      styles: ["abstract"],
      visitDate: "2026-12-09",
      visitTime: "12:00",
    });
    expect(result?.guide?.id).toBe("reina-guide-cubism-60");
  });

  it("keeps an explicitly selected different venue and recognises a previous Reina selection", () => {
    expect(
      recommendReina({ ...defaultDraft, branch: "help", venueId: "prado", minutes: 30 }),
    ).toBeUndefined();
    expect(
      recommendReina({
        ...defaultDraft,
        branch: "help",
        venueId: "mad-5349304",
        minutes: 30,
        visitDate: "2026-12-09",
        visitTime: "12:00",
      })?.guide?.id,
    ).toBe("reina-guide-guernica-30");
  });
});
