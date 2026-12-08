import { describe, expect, it } from "vitest";

import { buildContext, extractiveAnswer } from "./context";
import { validateAnswer } from "./prompt";

const ctx = buildContext("mad-2058:las-meninas")!;

describe("guide retrieval", () => {
  it("retrieves the work's record, description and museum with their sources", () => {
    expect(ctx).not.toBeNull();
    expect(ctx.passages.map((p) => p.kind)).toEqual(
      expect.arrayContaining(["record", "description", "museum"]),
    );
    for (const p of ctx.passages) expect(p.sourceIds.length).toBeGreaterThan(0);
  });

  it("returns null for unknown or demo artworks", () => {
    expect(buildContext("d01")).toBeNull();
  });

  it("extractive fallback finds a matching passage or admits it has none", () => {
    expect(extractiveAnswer(ctx, "What is the mirror doing?")?.passage.kind).toBe("description");
    expect(extractiveAnswer(ctx, "How much did it cost?")).toBeNull();
  });

  it("answers 'what to look at first' with the observation prompt", () => {
    expect(extractiveAnswer(ctx, "What should I look at first?")?.passage.kind).toBe("prompt");
  });
});

describe("answer validation", () => {
  it("maps cited passages to their source IDs", () => {
    const r = validateAnswer(ctx, { status: "answered", answer: "x", passage_ids: ["P2"] });
    expect(r).toMatchObject({ ok: true, sourceIds: ctx.passages[1]!.sourceIds });
  });

  it("rejects invented passage IDs", () => {
    expect(
      validateAnswer(ctx, { status: "answered", answer: "x", passage_ids: ["P99"] }),
    ).toMatchObject({ ok: false });
  });

  it("rejects an answer with no citation", () => {
    expect(validateAnswer(ctx, { status: "answered", answer: "x", passage_ids: [] })).toMatchObject(
      { ok: false },
    );
  });

  it("accepts an honest limitation without citations", () => {
    expect(
      validateAnswer(ctx, {
        status: "insufficient-evidence",
        answer: "Not in my sources.",
        passage_ids: [],
      }),
    ).toMatchObject({ ok: true, status: "insufficient-evidence" });
  });
});
