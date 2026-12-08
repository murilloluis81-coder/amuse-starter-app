/**
 * Gemini adapter (server only). Free tier, model per docs/AI_AND_RAG.md: gemini-3.5-flash-lite.
 * Key: GEMINI_API_KEY in the server environment (.env.local locally, a Secret when hosted).
 * Never imported by browser code. Free-tier content may be used by Google to improve its
 * products, so only public museum text and the visitor's question are sent: no journal notes,
 * profile data or identifiers.
 */
import { ANSWER_SCHEMA, SYSTEM_PROMPT } from "./prompt";

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";
export const GEMINI_MODEL = process.env["GEMINI_MODEL"] ?? "gemini-3.5-flash-lite";
/** Second free-tier model used when the first is overloaded (both listed free on the pricing page). */
export const GEMINI_FALLBACK_MODEL =
  process.env["GEMINI_FALLBACK_MODEL"] ?? "gemini-3.1-flash-lite";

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

export class GeminiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

/** One structured call; returns the parsed JSON object or throws GeminiError. */
export async function generateJson(
  userPrompt: string,
  schema: object = ANSWER_SCHEMA,
): Promise<unknown> {
  // Free tier can be briefly overloaded: retry once, then try the second free model.
  const busy = (err: unknown) =>
    err instanceof GeminiError && (err.status === 503 || err.status === 429);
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
  const key = apiKey();
  if (!key) throw new GeminiError("not configured");
  const res = await fetch(`${ENDPOINT}/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseJsonSchema: schema,
        maxOutputTokens: 1024,
      },
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new GeminiError(`HTTP ${res.status} (${model})`, res.status);
  const body = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  };
  const text = body.candidates?.[0]?.content?.parts
    ?.filter((p) => typeof p.text === "string" && !p.thought)
    .map((p) => p.text)
    .join("");
  if (!text) throw new GeminiError("empty response");
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new GeminiError("invalid JSON");
  }
}
