/**
 * Gemini adapter (server only). Free tier, model per docs/AI_AND_RAG.md: gemini-3.5-flash-lite.
 * Key: GEMINI_API_KEY in the server environment (.env.local locally, a Secret when hosted).
 * Never imported by browser code. Search is opt-in because Google requires billing.
 */
import type { GuideLink, GuideWebResearch } from "@/domain/types";
import { ANSWER_SCHEMA, SYSTEM_PROMPT, WEB_SEARCH_SYSTEM_PROMPT } from "./prompt";

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";
export const GEMINI_MODEL = process.env["GEMINI_MODEL"] ?? "gemini-3.5-flash-lite";
/** Second free-tier model used when the first is overloaded (both listed free on the pricing page). */
export const GEMINI_FALLBACK_MODEL = process.env["GEMINI_FALLBACK_MODEL"] ?? "gemini-3.1-flash-lite";

let envLoaded = false;
function apiKey(): string | null {
  if (!envLoaded) {
    envLoaded = true;
    try {
      // Local development: read .env.local (git-ignored) if present.
      (process as unknown as { loadEnvFile?: (p: string) => void }).loadEnvFile?.(".env.local");
    } catch {
      // No file: rely on the real environment.
    }
  }
  return process.env["GEMINI_API_KEY"] || null;
}

export function geminiConfigured(): boolean {
  return apiKey() !== null;
}

export function geminiWebSearchEnabled(): boolean {
  return process.env["GEMINI_WEB_SEARCH"] === "true";
}

export class GeminiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

/** One structured call; returns the parsed JSON object or throws GeminiError. */
export async function generateJson(userPrompt: string, schema: object = ANSWER_SCHEMA): Promise<unknown> {
  // Free tier can be briefly overloaded: retry once, then try the second free model.
  const busy = (err: unknown) => err instanceof GeminiError && (err.status === 503 || err.status === 429);
  try {
    return await generateOnce(userPrompt, GEMINI_MODEL, schema);
  } catch (err) {
    if (!busy(err)) throw err;
  }
  await new Promise((r) => setTimeout(r, 800));
  try {
    return await generateOnce(userPrompt, GEMINI_MODEL, schema);
  } catch (err) {
    if (!busy(err) || GEMINI_FALLBACK_MODEL === GEMINI_MODEL) throw err;
  }
  return generateOnce(userPrompt, GEMINI_FALLBACK_MODEL, schema);
}

async function generateOnce(userPrompt: string, model: string, schema: object): Promise<unknown> {
  const { text } = await requestAnswer(userPrompt, model, SYSTEM_PROMPT, {
    responseMimeType: "application/json",
    responseJsonSchema: schema,
    maxOutputTokens: 1024,
  });
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new GeminiError("invalid JSON");
  }
}

interface GroundingMetadata {
  groundingChunks?: { web?: { uri?: string; title?: string } }[];
  groundingSupports?: { groundingChunkIndices?: number[] }[];
  searchEntryPoint?: { sdkBlob?: string; renderedContent?: string };
  webSearchQueries?: string[];
}

function httpsLink(url: unknown, title: unknown): GuideLink[] {
  if (typeof url !== "string") return [];
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) return [];
    return [{ url, title: typeof title === "string" && title.trim() ? title : parsed.hostname }];
  } catch {
    return [];
  }
}

export function readWebResearch(metadata: GroundingMetadata | undefined): GuideWebResearch | undefined {
  if (!metadata) return undefined;
  const chunks = metadata.groundingChunks ?? [];
  const citedIndices = new Set(metadata.groundingSupports?.flatMap((s) => s.groundingChunkIndices ?? []));
  const sources = chunks.flatMap((chunk, index) =>
    citedIndices.size === 0 || citedIndices.has(index) ? httpsLink(chunk.web?.uri, chunk.web?.title) : [],
  );

  let suggestions: GuideLink[] = [];
  const blob = metadata.searchEntryPoint?.sdkBlob;
  if (blob) {
    try {
      const entries: unknown = JSON.parse(
        new TextDecoder().decode(Uint8Array.from(atob(blob), (c) => c.charCodeAt(0))),
      );
      if (Array.isArray(entries)) {
        suggestions = entries.flatMap((entry) => (Array.isArray(entry) ? httpsLink(entry[1], entry[0]) : []));
      }
    } catch {
      // Older responses may provide the search queries instead of the SDK entries.
    }
  }
  if (suggestions.length === 0) {
    suggestions = (metadata.webSearchQueries ?? [])
      .filter((query) => query.trim())
      .map((query) => ({
        title: query,
        url: `https://www.google.com/search?${new URLSearchParams({ q: query })}`,
      }));
  }

  if (metadata.searchEntryPoint?.renderedContent && suggestions.length === 0) {
    throw new GeminiError("search suggestions have no displayable links");
  }
  if (!sources.length && !suggestions.length) return undefined;
  return {
    sources: [...new Map(sources.map((source) => [source.url, source])).values()],
    suggestions: [...new Map(suggestions.map((suggestion) => [suggestion.url, suggestion])).values()],
  };
}

/** Use one paid request per question. A provider failure falls back in the guide. */
export async function generateWebAnswer(userPrompt: string) {
  if (!geminiWebSearchEnabled()) throw new GeminiError("web search disabled");
  const { text, grounding } = await requestAnswer(
    userPrompt,
    GEMINI_MODEL,
    WEB_SEARCH_SYSTEM_PROMPT,
    { maxOutputTokens: 1024 },
    [{ googleSearch: {} }],
  );
  return { text, research: readWebResearch(grounding) };
}

async function requestAnswer(
  userPrompt: string,
  model: string,
  systemPrompt: string,
  generationConfig: object,
  tools?: { googleSearch: object }[],
) {
  const key = apiKey();
  if (!key) throw new GeminiError("not configured");
  const res = await fetch(`${ENDPOINT}/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig,
      ...(tools ? { tools } : {}),
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new GeminiError(`HTTP ${res.status} (${model})`, res.status);
  const body = (await res.json()) as {
    candidates?: {
      content?: { parts?: { text?: string; thought?: boolean }[] };
      groundingMetadata?: GroundingMetadata;
    }[];
  };
  const candidate = body.candidates?.[0];
  const text = candidate?.content?.parts
    ?.filter((p) => typeof p.text === "string" && !p.thought)
    .map((p) => p.text)
    .join("");
  if (!text) throw new GeminiError("empty response");
  return { text, grounding: candidate?.groundingMetadata };
}
