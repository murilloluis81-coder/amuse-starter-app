import { describe, expect, it } from "vitest";
import { madridDateTime, operaVisit, recommendOpera, exhibitionStatus } from "./opera-visit";
import { mergeOperaCollection, operaData, OPERA_ID } from "@/data/opera";

describe("Opera Gallery visits", () => {
  it("offers the longest fitting 30-minute guide during opening hours", () => {
    const r = operaVisit("2026-12-09", "14:00", 30);
    expect(r.guide?.id).toBe("opera-atchugarry-30");
  });
  it("offers 15 minutes when only 20 minutes remain before closing", () => {
    const r = operaVisit("2026-12-09", "19:40", 30);
    expect(r.remaining).toBe(20);
    expect(r.guide?.id).toBe("opera-atchugarry-15");
  });
  it("applies public holidays before weekly opening hours", () => {
    const r = operaVisit("2026-12-08", "14:00", 30);
    expect(r.reason).toBe("holiday");
    expect(r.guide).toBeUndefined();
  });
  it("uses the general guide after an exhibition ends", () => {
    const r = operaVisit("2026-12-14", "14:00", 30);
    expect(r.exhibition).toBeUndefined();
    expect(r.guide?.id).toBe("opera-general-15");
  });
  it("keeps an explicitly chosen other venue", () => {
    expect(
      recommendOpera({
        branch: "known",
        venueId: "prado",
        minutes: 30,
        visitDate: "2026-12-09",
        visitTime: "14:00",
      }),
    ).toBeUndefined();
    expect(
      recommendOpera({
        branch: "help",
        venueId: "prado",
        minutes: 30,
        visitDate: "2026-12-09",
        visitTime: "14:00",
      }),
    ).toBeUndefined();
  });
  it("includes both exhibition closing days", () => {
    expect(operaVisit("2026-12-12", "11:00", 30).guide?.id).toBe("opera-atchugarry-30");
    expect(operaVisit("2027-02-13", "11:00", 30).guide?.id).toBe("opera-baldeweg-30");
    expect(exhibitionStatus("2027-01-14", "2027-02-13", "2027-01-13")).toBe("Upcoming");
    expect(exhibitionStatus("2027-01-14", "2027-02-13", "2027-02-14")).toBe("Past");
  });
  it("allows date-only guidance but excludes closed or too-short slots", () => {
    expect(operaVisit("2026-12-09", null, 30).guide?.duration_minutes).toBe(30);
    expect(operaVisit("2026-12-13", null, 30).guide).toBeUndefined();
    expect(operaVisit("2026-12-09", "20:00", 30).guide).toBeUndefined();
    expect(operaVisit("2026-12-09", "19:50", 30).guide).toBeUndefined();
  });
  it("uses Madrid dates across UTC midnight and winter/summer offsets", () => {
    expect(madridDateTime(new Date("2026-12-08T23:30:00Z"))).toEqual({
      date: "2026-12-09",
      time: "00:30",
    });
    expect(madridDateTime(new Date("2027-06-08T12:00:00Z")).time).toBe("14:00");
  });
  it("restricts quick recommendations to 15–45 minutes", () => {
    const d = { branch: "help", venueId: null, visitDate: "2026-12-09", visitTime: "14:00" };
    expect(recommendOpera({ ...d, minutes: 15 })?.guide?.duration_minutes).toBe(15);
    expect(recommendOpera({ ...d, minutes: 45 })?.guide?.duration_minutes).toBe(30);
    expect(recommendOpera({ ...d, minutes: 14 })).toBeUndefined();
    expect(recommendOpera({ ...d, minutes: 46 })).toBeUndefined();
  });
  it("merges idempotently and preserves links", () => {
    const original = { ...mergeOperaCollection([])[0]!, sourceIds: ["existing-link"] };
    const merged = mergeOperaCollection(mergeOperaCollection([original]));
    expect(merged.filter((c) => c.id === OPERA_ID)).toHaveLength(1);
    expect(merged[0]?.sourceIds).toContain("existing-link");
  });
  it("keeps guide arithmetic and references grounded in supplied records", () => {
    for (const g of operaData.visit_guides) {
      expect(g.steps.reduce((n, s) => n + s.minutes, 0)).toBe(g.duration_minutes);
      for (const id of g.steps.flatMap((s) => s.suggested_artwork_ids))
        expect(operaData.artworks.some((a) => a.id === id)).toBe(true);
    }
  });
  it("does not claim holiday availability for unknown years or invalid inputs", () => {
    expect(operaVisit("2028-01-10", "14:00", 30).reason).toBe("unknown-calendar");
    expect(operaVisit("2026-02-30", "14:00", 30).guide).toBeUndefined();
    expect(operaVisit("2026-12-09", "25:00", 30).guide).toBeUndefined();
  });
});
