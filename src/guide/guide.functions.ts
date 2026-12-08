/**
 * Guide server functions (TanStack Start). Run on the server only: retrieval, model call,
 * output validation and fallback all happen here, so keys and prompts never reach the browser.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { buildContext, extractiveAnswer, type GuideContext } from "./context";
import { askPrompt, explainPrompt, validateAnswer } from "./prompt";

export interface GuideReply {
  status: "answered" | "insufficient-evidence";
  text: string;
  sourceIds: string[];
  /** model = Gemini answer checked against sources; extractive = database text, no AI. */
  mode: "model" | "extractive";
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
): Promise<GuideReply> {
  const { geminiConfigured, generateJson } = await import("./gemini.server");
  if (!geminiConfigured()) return fallback();
  if (!allow()) return { ...fallback(), fallback: "rate-limit" };
  try {
    const checked = validateAnswer(ctx, await generateJson(prompt));
    if (!checked.ok) return { ...fallback(), fallback: "invalid-output" };
    return {
      status: checked.status,
      text: checked.text,
      sourceIds: checked.sourceIds,
      mode: "model",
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
      question: z.string().trim().min(1).max(300),
      lang: langSchema,
      knowledge: knowledgeSchema,
    }),
  )
  .handler(async ({ data }): Promise<GuideReply> => {
    const ctx = buildContext(data.artworkId);
    if (!ctx) return NOT_FOUND;
    const fallback = (): GuideReply => {
      const hit = extractiveAnswer(ctx, data.question);
      return hit
        ? {
            status: "answered",
            text: hit.text,
            sourceIds: hit.passage.sourceIds,
            mode: "extractive",
          }
        : NOT_FOUND;
    };
    return withModel(ctx, askPrompt(ctx, data.question, data.lang, data.knowledge), fallback);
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
