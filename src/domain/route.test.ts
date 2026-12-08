import { describe, expect, it } from "vitest";

import {
  artworks,
  DEMO_COLLECTION_ID,
  DEMO_START_ROOM,
  edges,
  samplePlans,
  timingRules,
} from "@/data/demo/collection";
import { defaultPreferences } from "@/data/quiz-config";
import {
  buildGraph,
  planRoute,
  replaceStop,
  shortenRemaining,
  shortestMinutes,
  type RouteCatalogue,
} from "./route";
import type { Preferences, RoutePlan } from "./types";

const catalogue: RouteCatalogue = {
  collectionId: DEMO_COLLECTION_ID,
  startRoomId: DEMO_START_ROOM,
  artworks,
  edges,
  mode: "graph",
};

const prefs = (p: Partial<Preferences>): Preferences => ({ ...defaultPreferences, ...p });

function plan(p: Partial<Preferences>): RoutePlan {
  const result = planRoute(prefs(p), catalogue, timingRules, samplePlans);
  if (!result.ok) throw new Error(`expected a plan, got ${result.reason}`);
  return { ...result.plan, id: "r1", createdAt: "2026-12-01" };
}

describe("room graph", () => {
  it("adds intermediate rooms instead of teleporting", () => {
    const g = buildGraph(edges);
    expect(shortestMinutes(g, "E", "D")).toBe(4);
    expect(shortestMinutes(g, "D", "A")).toBe(3);
    expect(shortestMinutes(g, "A", "Z")).toBeNull();
  });
});

describe("declared demo plans (docs/DEMO_CONTENT.md)", () => {
  it("balanced 60 → 42 viewing + 4 walking + 6 buffer = 52", () => {
    const r = plan({ pace: "balanced", minutes: 60 });
    expect(r.stops.map((s) => s.artworkId)).toEqual(["d01", "d02", "d04", "d06", "d08", "d10"]);
    expect(r.breakdown).toEqual({
      viewing: 42,
      walking: 4,
      buffer: 6,
      total: 52,
      walkingKnown: true,
    });
  });

  it("quick 30 → 26", () => {
    const r = plan({ pace: "quick", minutes: 30 });
    expect(r.stops.map((s) => s.artworkId)).toEqual(["d02", "d05", "d07", "d10"]);
    expect(r.breakdown).toEqual({
      viewing: 16,
      walking: 4,
      buffer: 6,
      total: 26,
      walkingKnown: true,
    });
  });

  it("contemplative 60 → 50", () => {
    const r = plan({ pace: "contemplative", minutes: 60 });
    expect(r.stops.map((s) => s.artworkId)).toEqual(["d01", "d04", "d08", "d10"]);
    expect(r.breakdown).toEqual({
      viewing: 40,
      walking: 4,
      buffer: 6,
      total: 50,
      walkingKnown: true,
    });
  });

  it("5 minutes does not generate a route", () => {
    const r = planRoute(prefs({ minutes: 5 }), catalogue, timingRules, samplePlans);
    // Cheapest single stop at balanced pace: 1 walk + 7 viewing + 6 buffer.
    expect(r).toEqual({ ok: false, reason: "no-fit", minimumMinutes: 14 });
  });
});

describe("fixture matching", () => {
  it("interest changes alter the selection and every total fits the budget", () => {
    const people = plan({ surpriseMe: false, interests: ["people"], minutes: 60 });
    const landscape = plan({ surpriseMe: false, interests: ["landscape"], minutes: 60 });
    expect(people.stops.map((s) => s.artworkId)).not.toEqual(
      landscape.stops.map((s) => s.artworkId),
    );
    for (const r of [people, landscape]) {
      const { viewing, walking, buffer, total } = r.breakdown;
      expect(viewing + walking + buffer).toBe(total);
      expect(total).toBeLessThanOrEqual(60);
    }
  });

  it("rejects invalid input", () => {
    const r = planRoute(
      prefs({ surpriseMe: false, interests: [], minutes: 0 }),
      catalogue,
      timingRules,
    );
    expect(r).toEqual({ ok: false, reason: "invalid", issues: ["minutes", "interests"] });
  });
});

describe("route changes", () => {
  it("replacing d02 picks d03 in the same room and keeps the timing", () => {
    const r = plan({ pace: "balanced", minutes: 60 });
    const result = replaceStop(r, 1, catalogue, timingRules);
    expect(result.ok && result.replacementId).toBe("d03");
    expect(result.ok && result.plan.breakdown.total).toBe(52);
  });

  it("does not replace a visited stop", () => {
    const r = plan({ pace: "balanced", minutes: 60 });
    r.stops[0] = { ...r.stops[0]!, status: "visited" };
    expect(replaceStop(r, 0, catalogue, timingRules)).toEqual({
      ok: false,
      reason: "not-replaceable",
    });
  });

  it("shortening keeps completed stops and trims only future ones", () => {
    const r = plan({ pace: "balanced", minutes: 60 });
    r.stops = r.stops.map((s, i) =>
      i < 2 ? { ...s, status: i === 0 ? "visited" : "skipped" } : s,
    );
    // From room A: d04 (1 + 7) and d06 (0 + 7) fit 15 minutes; d08 would need 8 more.
    const result = shortenRemaining(r, 15, "A", catalogue, timingRules);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.plan.stops.map((s) => s.artworkId)).toEqual(["d01", "d02", "d04", "d06"]);
    expect(result.removed).toEqual(["d08", "d10"]);
    expect(result.plan.stops[0]?.status).toBe("visited");
  });

  it("offers to finish when nothing else fits", () => {
    const r = plan({ pace: "balanced", minutes: 60 });
    expect(shortenRemaining(r, 3, "E", catalogue, timingRules)).toEqual({
      ok: false,
      reason: "nothing-fits",
    });
  });
});
