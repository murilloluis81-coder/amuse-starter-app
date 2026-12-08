/**
 * Guide server functions (TanStack Start). Run on the server only: retrieval, model call,
 * output validation and fallback all happen here, so keys and prompts never reach the browser.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { buildContext, extractiveAnswer, type GuideContext } from "./context";
import { allArtworks, getCollection } from "@/data/catalogue";
import { GUIDE_HISTORY_ANSWER_LIMIT, GUIDE_QUESTION_LIMIT, type GuideWebResearch } from "@/domain/types";
import { favouriteMatches, rankPrompt, RANK_SCHEMA, validateRanking } from "./personalize";
import { ANSWER_SCHEMA, ASK_ANSWER_SCHEMA, askPrompt, explainPrompt, validateAnswer } from "./prompt";

export interface GuideReply {
  status: "answered" | "insufficient-evidence";
  text: string;
  sourceIds: string[];
  mode: "model" | "historical-context" | "gemini" | "web" | "extractive";
  webResearch?: GuideWebResearch;
  /** Set when a model was configured but could not be used for this reply. */
  fallback?: "rate-limit" | "error" | "invalid-output";
}

const langSchema = z.enum(["en", "es"]);
const knowledgeSchema = z.enum(["new", "some", "deeper"]);

// Simple per-process limiter to stay inside free-tier quotas.
const hits: number[] = [];
function allow(): boolean {
  const now = Date.now();
  while (hits.length && now - hits[0]! > 60_000) hits.shift();
  if (hits.length >= 12) return false;
  hits.push(now);
  return true;
}

async function withModel(
  ctx: GuideContext,
  prompt: string,
  fallback: () => GuideReply,
  questionLanguage?: "en" | "es",
): Promise<GuideReply> {
  const {
    geminiConfigured,
    geminiWebSearchEnabled,
    generateJson,
    generateWebAnswer,
    researchWithTavily,
    tavilyConfigured,
  } = await import("./gemini.server");
  if (!geminiConfigured()) return fallback();
  if (!allow()) return { ...fallback(), fallback: "rate-limit" };
  try {
    let draft: unknown;
    let searchFailed = false;
    if (questionLanguage) {
      let webAnswer: { text: string; research: GuideWebResearch | undefined } | undefined;
      if (tavilyConfigured()) {
        const planned = await researchWithTavily(prompt, questionLanguage);
        draft = planned?.draft;
        webAnswer = planned?.webAnswer;
        searchFailed = planned?.searchFailed === true;
      } else if (geminiWebSearchEnabled()) {
        webAnswer = await generateWebAnswer(prompt);
      }
      if (webAnswer) {
        const { text, research } = webAnswer;
        return {
          status: "answered",
          text,
          sourceIds: [],
          mode: research ? "web" : "gemini",
          ...(research ? { webResearch: research } : {}),
        };
      }
    }
    const allowOpenQuestions = questionLanguage !== undefined;
    const schema = allowOpenQuestions ? ASK_ANSWER_SCHEMA : ANSWER_SCHEMA;
    const checkedDraft = validateAnswer(ctx, draft, allowOpenQuestions);
    const checked = checkedDraft.ok
      ? checkedDraft
      : validateAnswer(ctx, await generateJson(prompt, schema), allowOpenQuestions);
    if (!checked.ok) return { ...fallback(), fallback: "invalid-output" };
    if (searchFailed && checked.status === "insufficient-evidence") {
      return { ...fallback(), fallback: "error" };
    }
    const mode =
      checked.status === "historical-context"
        ? "historical-context"
        : checked.status === "general-knowledge"
          ? "gemini"
          : "model";
    return {
      status: checked.status === "insufficient-evidence" ? "insufficient-evidence" : "answered",
      text: checked.text,
      sourceIds: checked.sourceIds,
      mode,
    };
  } catch (err) {
    console.error("[guide] model call failed:", err instanceof Error ? err.message : err);
    return { ...fallback(), fallback: "error" };
  }
}

const NOT_FOUND: GuideReply = {
  status: "insufficient-evidence",
  text: "",
  sourceIds: [],
  mode: "extractive",
};

export const askGuide = createServerFn({ method: "POST" })
  .validator(
    z.object({
      artworkId: z.string().max(200),
      question: z.string().trim().min(1).max(GUIDE_QUESTION_LIMIT),
      lang: langSchema,
      knowledge: knowledgeSchema,
      history: z
        .array(
          z.object({
            question: z.string().max(GUIDE_QUESTION_LIMIT),
            answer: z.string().max(GUIDE_HISTORY_ANSWER_LIMIT),
          }),
        )
        .max(3)
        .optional(),
    }),
  )
  .handler(async ({ data }): Promise<GuideReply> => {
    const ctx = buildContext(data.artworkId);
    if (!ctx) return NOT_FOUND;
    const fallback = (): GuideReply => {
      const hit = extractiveAnswer(ctx, data.question, data.lang);
      return hit
        ? {
            status: "answered",
            text: hit.text,
            sourceIds: hit.passage.sourceIds,
            mode: "extractive",
          }
        : NOT_FOUND;
    };
    return withModel(
      ctx,
      askPrompt(ctx, data.question, data.lang, data.knowledge, data.history ?? []),
      fallback,
      data.lang,
    );
  });

export const explainGuide = createServerFn({ method: "POST" })
  .validator(
    z.object({
      artworkId: z.string().max(200),
      kind: z.enum(["simpler", "deeper", "translate"]),
      lang: langSchema,
      knowledge: knowledgeSchema,
    }),
  )
  .handler(async ({ data }): Promise<GuideReply> => {
    const ctx = buildContext(data.artworkId);
    if (!ctx) return NOT_FOUND;
    const description = ctx.passages.find((p) => p.kind === "description");
    const fallback = (): GuideReply => {
      if (data.kind === "simpler" && description) {
        const first = description.text.split(/(?<=\.)\s/)[0] ?? description.text;
        return {
          status: "answered",
          text: first,
          sourceIds: description.sourceIds,
          mode: "extractive",
        };
      }
      if (data.kind === "deeper") {
        const extra = ctx.passages.filter((p) => p.kind === "record" || p.kind === "related");
        return {
          status: "answered",
          text: extra.map((p) => p.text.replace(/\n/g, " · ")).join("\n\n"),
          sourceIds: [...new Set(extra.flatMap((p) => p.sourceIds))],
          mode: "extractive",
        };
      }
      return {
        ...NOT_FOUND,
        text:
          data.lang === "es"
            ? "La traducción necesita la guía con IA, que no está conectada ahora."
            : "Translation needs the AI guide, which isn't connected right now.",
      };
    };
    return withModel(ctx, explainPrompt(ctx, data.kind, data.lang, data.knowledge), fallback);
  });

export interface RankReply {
  ids: string[];
  reasons: Record<string, string>;
  mode: "model" | "favourite" | "none";
}

/**
 * Personal ordering for a venue's eligible works. Candidates are rebuilt on the server from
 * the catalogue (never trusted from the browser); the model may only reorder them.
 */
export const personalizeVisit = createServerFn({ method: "POST" })
  .validator(
    z.object({
      collectionId: z.string().max(200),
      favourite: z.string().max(120).optional(),
      mood: z.string().max(80).optional(),
      goal: z.string().max(80).optional(),
      interests: z.array(z.string().max(40)).max(12),
      availableMinutes: z.number().int().min(5).max(600).optional(),
      knowledge: knowledgeSchema,
      lang: langSchema,
    }),
  )
  .handler(async ({ data }): Promise<RankReply> => {
    const venue = getCollection(data.collectionId);
    const candidates = allArtworks.filter(
      (a) => a.collectionId === venue?.id && a.displayStatus !== "unavailable" && !a.catalogueOnly,
    );
    const favourites = favouriteMatches(candidates, data.favourite);
    const deterministic: RankReply = {
      ids: favourites,
      reasons: {},
      mode: favourites.length ? "favourite" : "none",
    };
    const hasPersonal = Boolean(
      data.favourite || data.mood || data.goal || data.interests.length || data.availableMinutes,
    );
    if (!venue || !candidates.length || !hasPersonal) return deterministic;
    const { gatewayConfigured, gatewayJson } = await import("./gateway.server");
    if (!gatewayConfigured()) return deterministic;
    try {
      const ranked = validateRanking(
        await gatewayJson(rankPrompt(venue.title.en, candidates, data), "ranking", RANK_SCHEMA),
        candidates.map((a) => a.id),
      );
      if (!ranked) return deterministic;
      // Favourite-artist works stay first even if the model ordered them lower.
      const ids = [...favourites, ...ranked.ids.filter((id) => !favourites.includes(id))];
      return { ids, reasons: ranked.reasons, mode: "model" };
    } catch (err) {
      console.error("[guide] personalize failed:", err instanceof Error ? err.message : err);
      return deterministic;
    }
  });

const DRAFT_SCHEMA = {
  type: "object",
  properties: { title: { type: "string" }, caption: { type: "string" } },
  required: ["title", "caption"],
  additionalProperties: false,
} as const;

export interface DraftReply {
  title: string;
  caption: string;
  ok: boolean;
}

/**
 * Editable post suggestion from the works the visitor explored. Only public artwork records
 * are sent (titles, artists, short descriptions); the private note never leaves the device.
 */
export const draftPost = createServerFn({ method: "POST" })
  .validator(
    z.object({
      collectionId: z.string().max(200),
      artworkIds: z.array(z.string().max(200)).max(12),
      lang: langSchema,
    }),
  )
  .handler(async ({ data }): Promise<DraftReply> => {
    const venue = getCollection(data.collectionId);
    const works = data.artworkIds
      .map((id) => allArtworks.find((a) => a.id === id && a.collectionId === venue?.id))
      .filter((a) => a !== undefined);
    const empty = { title: "", caption: "", ok: false };
    if (!venue || !works.length) return empty;
    const { geminiConfigured, generateJson } = await import("./gemini.server");
    if (!geminiConfigured() || !allow()) return empty;
    const prompt = `Suggest a post title and caption for a museum visit, for the visitor to edit before sharing.
Museum: ${venue.title.en}, Madrid.
Works the visitor marked as explored:
${works.map((a) => `- ${a.title.en} by ${a.creator ?? "unknown artist"}: ${a.summary.en.slice(0, 200)}`).join("\n")}

Rules: write in ${data.lang === "es" ? "Spanish" : "English"}. Title at most 60 characters, warm and specific, no emojis. Caption at most 2 sentences (max 220 characters), mentioning one or two of the works by title; describe what can be seen, using only the details above; do not invent feelings, people or events; no hashtags.
Return JSON {"title": "...", "caption": "..."}.`;
    try {
      const raw = (await generateJson(prompt, DRAFT_SCHEMA)) as Partial<DraftReply>;
      const title = typeof raw.title === "string" ? raw.title.trim().slice(0, 80) : "";
      const caption = typeof raw.caption === "string" ? raw.caption.trim().slice(0, 600) : "";
      return title ? { title, caption, ok: true } : empty;
    } catch (err) {
      console.error("[guide] draft failed:", err instanceof Error ? err.message : err);
      return empty;
    }
  });
