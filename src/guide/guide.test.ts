import { afterEach, describe, expect, it, vi } from "vitest";

import { operaArtworks } from "@/data/opera";

import { buildContext, extractiveAnswer } from "./context";
import { generateWebAnswer, readWebResearch, researchWithTavily } from "./gemini.server";
import { validateAnswer } from "./prompt";

const ctx = buildContext("mad-2058:las-meninas")!;

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Google Search grounding", () => {
  it("keeps search off without explicit server configuration", async () => {
    vi.stubEnv("GEMINI_WEB_SEARCH", "false");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    await expect(generateWebAnswer("What is the news today?")).rejects.toThrow("web search disabled");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("requests Google Search once and uses only the provider's source and suggestion metadata", async () => {
    vi.stubEnv("GEMINI_API_KEY", "mock-only-key");
    vi.stubEnv("GEMINI_WEB_SEARCH", "true");
    const metadata = {
      groundingChunks: [
        { web: { uri: "https://museum.example/collection", title: "Museum collection" } },
        { web: { uri: "javascript:alert(1)", title: "Unsafe link" } },
        { web: { uri: "https://museum.example/uncited", title: "Unused source" } },
      ],
      groundingSupports: [{ groundingChunkIndices: [0, 1] }],
      webSearchQueries: ["museum collection"],
      searchEntryPoint: {
        sdkBlob: btoa(JSON.stringify([["Museum collection", "https://www.google.com/search?q=museum+collection"]])),
      },
    };
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      Response.json({
        candidates: [
          {
            content: {
              parts: [{ text: "Reasoning", thought: true }, { text: "Here is the collection." }],
            },
            groundingMetadata: metadata,
          },
        ],
      }),
    );
    vi.stubGlobal("fetch", fetch);
    expect(await generateWebAnswer("Tell me about this collection")).toEqual({
      text: "Here is the collection.",
      research: {
        sources: [{ title: "Museum collection", url: "https://museum.example/collection" }],
        suggestions: [{ title: "Museum collection", url: "https://www.google.com/search?q=museum+collection" }],
      },
    });
    expect(fetch).toHaveBeenCalledOnce();
    const request = fetch.mock.calls[0]?.[1];
    expect(JSON.parse(String(request?.body)).tools).toEqual([{ googleSearch: {} }]);
    expect(readWebResearch({})).toBeUndefined();
  });
});

describe("Tavily web research with Gemini", () => {
  it("keeps a catalogue-based follow-up to one model call when no search is needed", async () => {
    vi.stubEnv("GEMINI_API_KEY", "mock-only-key");
    vi.stubEnv("TAVILY_API_KEY", "mock-tavily-key");
    const reply = {
      query: "",
      status: "answered",
      answer: "Notice the echoed curves.",
      passage_ids: ["P2"],
    };
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValue(Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(reply) }] } }] }));
    vi.stubGlobal("fetch", fetch);
    expect(await researchWithTavily("What are the most important aspects of it?", "en")).toEqual({
      draft: reply,
    });
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("keeps the first Gemini answer if web search times out", async () => {
    vi.stubEnv("GEMINI_API_KEY", "mock-only-key");
    vi.stubEnv("TAVILY_API_KEY", "mock-tavily-key");
    const reply = {
      query: "Descent from the Cross composition Prado",
      status: "answered",
      answer: "Notice the echoed curves.",
      passage_ids: ["P2"],
    };
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(reply) }] } }] }))
      .mockRejectedValueOnce(new DOMException("Timed out", "TimeoutError"));
    vi.stubGlobal("fetch", fetch);
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(await researchWithTavily("Can you research this composition?", "en")).toEqual({
        draft: reply,
        searchFailed: true,
      });
      expect(fetch).toHaveBeenCalledTimes(2);
    } finally {
      log.mockRestore();
    }
  });

  it.each(["W1", "W99"])("shows only links Gemini cites from the real result set (%s)", async (citation) => {
    vi.stubEnv("GEMINI_API_KEY", "mock-only-key");
    vi.stubEnv("TAVILY_API_KEY", "mock-tavily-key");
    vi.stubEnv("GEMINI_WEB_SEARCH", "false");
    const modelReply = (data: object) =>
      Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(data) }] } }] });
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(modelReply({ query: "Rijksmuseum siege of Valenciennes 1656" }))
      .mockResolvedValueOnce(
        Response.json({
          results: [
            {
              title: "Rijksmuseum",
              url: "https://museum.example/valenciennes",
              content: "Spanish troops lifted the siege in 1656.",
            },
            {
              title: "Another page",
              url: "https://museum.example/another",
              content: "A different event.",
            },
          ],
        }),
      )
      .mockResolvedValueOnce(
        modelReply({
          answer: "Spanish troops lifted the siege in 1656.",
          source_ids: [citation],
        }),
      );
    vi.stubGlobal("fetch", fetch);

    const result = await researchWithTavily("What happened in the year Las Meninas was painted?", "en");
    if (citation === "W1") {
      expect(result?.webAnswer).toEqual({
        text: "Spanish troops lifted the siege in 1656.",
        research: {
          sources: [{ title: "Rijksmuseum", url: "https://museum.example/valenciennes" }],
          suggestions: [],
        },
      });
    } else {
      expect(result?.webAnswer).toBeUndefined();
    }
    expect(fetch).toHaveBeenCalledTimes(3);
    const [, searchOptions] = fetch.mock.calls[1]!;
    expect(fetch.mock.calls[1]?.[0]).toBe("https://api.tavily.com/search");
    expect(JSON.parse(String(searchOptions?.body))).toMatchObject({
      query: "Rijksmuseum siege of Valenciennes 1656",
      search_depth: "basic",
      include_answer: false,
      auto_parameters: false,
    });
    expect(fetch.mock.calls.every(([, options]) => !JSON.parse(String(options?.body)).tools)).toBe(true);
  });
});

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

  it("finds the artwork overview during an outage without conflating unrelated questions", () => {
    const descent = buildContext("mad-2058:descent")!;
    expect(extractiveAnswer(descent, "what are the most important aspects of it?")).toMatchObject({
      passage: { kind: "description" },
      text: expect.stringContaining("Christ and Mary"),
    });
    expect(extractiveAnswer(descent, "What are the most important aspects of the French Revolution?")).toBeNull();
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

  it("keeps general answers distinct from answers supported by museum passages", () => {
    const answer = { status: "general-knowledge", answer: "Saturn has rings.", passage_ids: [] };
    expect(validateAnswer(ctx, answer, true)).toMatchObject({ ok: true, sourceIds: [] });
    expect(validateAnswer(ctx, answer)).toMatchObject({ ok: false });
    expect(validateAnswer(ctx, { ...answer, passage_ids: ["P2"] }, true)).toMatchObject({
      ok: false,
    });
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
