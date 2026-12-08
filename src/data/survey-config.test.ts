import { describe, expect, it } from "vitest";

import {
  artworks,
  DEMO_COLLECTION_ID,
  DEMO_START_ROOM,
  edges,
  samplePlans,
  timingRules,
} from "@/data/demo/collection";
import { planRoute } from "@/domain/route";
import { defaultDraft, steps, toPreferences, updateStyleSelection } from "./survey-config";

const catalogue = {
  collectionId: DEMO_COLLECTION_ID,
  startRoomId: DEMO_START_ROOM,
  artworks,
  edges,
  mode: "graph" as const,
};
const plan = (patch: Partial<typeof defaultDraft>) =>
  planRoute(toPreferences({ ...defaultDraft, ...patch }), catalogue, timingRules, samplePlans);

describe("survey → planner mapping", () => {
  it("open answers keep the declared sample totals", () => {
    const totals = [
      plan({ exploration: "balanced", minutes: 60 }),
      plan({ exploration: "broad", minutes: 30 }),
      plan({ exploration: "depth", minutes: 60 }),
    ].map((r) => (r.ok ? r.plan.breakdown.total : null));
    expect(totals).toEqual([52, 26, 50]);
  });

  it("5 minutes builds no visit", () => {
    expect(plan({ minutes: 5 })).toMatchObject({ ok: false, reason: "no-fit" });
  });

  it("subject choices change the selected works", () => {
    const ids = (r: ReturnType<typeof plan>) => (r.ok ? r.plan.stops.map((s) => s.artworkId) : []);
    expect(ids(plan({ subjects: ["people"] }))).not.toEqual(ids(plan({ subjects: ["nature"] })));
  });

  it("shared questions are not asked twice within a branch", () => {
    for (const list of Object.values(steps)) expect(new Set(list).size).toBe(list.length);
  });

  it("saves the new loose layered selection", () => {
    expect(updateStyleSelection([], "loose_layered")).toEqual(["loose_layered"]);
  });

  it("limits style and mix selections to three", () => {
    const three = updateStyleSelection(["classical", "impressionist"], "mix");
    expect(three).toEqual(["classical", "impressionist", "mix"]);
    expect(updateStyleSelection(three, "loose_layered")).toEqual(three);
  });

  it("Open to anything clears every other selection", () => {
    expect(updateStyleSelection(["classical", "mix", "loose_layered"], "open")).toEqual([]);
  });
});
