import { describe, expect, it } from "vitest";

import { operaArtworks } from "@/data/opera";

import { buildContext, extractiveAnswer } from "./context";
import { validateAnswer } from "./prompt";

const ctx = buildContext("mad-2058:las-meninas")!;

describe("guide retrieval", () => {
  it("retrieves the work's record, description and museum with their sources", () => {
    expect(ctx).not.toBeNull();
    expect(ctx.passages.map((p) => p.kind)).toEqual(expect.arrayContaining(["record", "description", "museum"]));
    for (const p of ctx.passages) expect(p.sourceIds.length).toBeGreaterThan(0);
  });

  it("also covers Opera Gallery works", () => {
    const opera = buildContext(operaArtworks[0]!.id);
    expect(opera?.museumName).toBe("Opera Gallery Madrid");
    expect(opera?.passages.some((p) => p.kind === "description")).toBe(true);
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
    expect(validateAnswer(ctx, { status: "answered", answer: "x", passage_ids: ["P99"] })).toMatchObject({ ok: false });
  });

  it("rejects an answer with no citation", () => {
    expect(validateAnswer(ctx, { status: "answered", answer: "x", passage_ids: [] })).toMatchObject({ ok: false });
  });

  it("allows historical context only for questions and without museum citations", () => {
    const answer = {
      status: "historical-context",
      answer: "In 1656, Rembrandt declared insolvency in Amsterdam.",
      passage_ids: [],
    };
    expect(validateAnswer(ctx, answer, true)).toMatchObject({
      ok: true,
      status: "historical-context",
      sourceIds: [],
    });
    expect(validateAnswer(ctx, answer)).toMatchObject({ ok: false });
    expect(validateAnswer(ctx, { ...answer, passage_ids: ["P2"] }, true)).toMatchObject({
      ok: false,
    });
    const historicalPassage = ctx.passages.find((p) => p.kind === "historical")!;
    expect(validateAnswer(ctx, { ...answer, passage_ids: [historicalPassage.id] }, true)).toMatchObject({
      ok: true,
      sourceIds: ["rijksmuseum-valenciennes-1656"],
    });
    expect(
      validateAnswer(ctx, { ...answer, status: "answered", passage_ids: [historicalPassage.id] }, true),
    ).toMatchObject({
      ok: false,
    });
  });

  it("strips inline citation markers from the visitor text", () => {
    const r = validateAnswer(ctx, {
      status: "answered",
      answer: "Lines of sight meet here [P2]. Notice the gazes [P2, P3].",
      passage_ids: ["P2"],
    });
    expect(r).toMatchObject({ ok: true, text: "Lines of sight meet here. Notice the gazes." });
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
