import { describe, expect, it } from "vitest";

import { artworksIn } from "@/data/catalogue";
import { favouriteMatches, validateRanking } from "./personalize";

const prado = artworksIn("mad-2058");

describe("visit personalisation", () => {
  it("puts the favourite artist's works first, accent- and case-insensitive", () => {
    const ids = favouriteMatches(prado, "goya");
    expect(ids.length).toBeGreaterThanOrEqual(3);
    for (const id of ids) expect(prado.find((a) => a.id === id)?.creator).toMatch(/Goya/);
    expect(favouriteMatches(prado, "Velazquez")).toEqual(["mad-2058:las-meninas"]);
  });

  it("ignores empty or unmatched favourites", () => {
    expect(favouriteMatches(prado, "")).toEqual([]);
    expect(favouriteMatches(prado, "Banksy")).toEqual([]);
  });

  it("drops model IDs that are not this venue's candidates, and duplicates", () => {
    const candidateIds = prado.map((a) => a.id);
    const r = validateRanking(
      {
        ranked: [
          { id: "mad-2058:las-meninas", reason: "Looking and being looked at." },
          { id: "mad-2099:young-knight", reason: "Wrong museum." },
          { id: "invented-id", reason: "Made up." },
          { id: "mad-2058:las-meninas", reason: "Duplicate." },
        ],
      },
      candidateIds,
    );
    expect(r?.ids).toEqual(["mad-2058:las-meninas"]);
    expect(r?.reasons["mad-2058:las-meninas"]).toBe("Looking and being looked at.");
  });

  it("returns null for malformed output", () => {
    expect(validateRanking({ nope: true }, ["x"])).toBeNull();
    expect(validateRanking({ ranked: [{ id: "zzz", reason: "" }] }, ["x"])).toBeNull();
  });
});
