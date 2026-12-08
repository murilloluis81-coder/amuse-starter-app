/**
 * Visit personalisation (docs/AI_AND_RAG.md "Recommendations and routes").
 * Software decides which works are eligible; the model only orders those IDs and writes short
 * reasons. Every returned ID is checked against the candidate list; the planner then enforces
 * the time budget. Pure module (prompt + validation), shared by the server function and tests.
 */
import type { Artwork, Lang } from "@/domain/types";
import { normalize } from "@/lib/text";

export interface PersonalInput {
  favourite?: string | undefined;
  mood?: string | undefined;
  goal?: string | undefined;
  interests: string[];
  /** Minutes the visitor has inside the venue; the planner still enforces the budget. */
  availableMinutes?: number | undefined;
  knowledge: "new" | "some" | "deeper";
  lang: Lang;
}

/** Deterministic layer: works by the visitor's favourite artist come first (no AI needed). */
export function favouriteMatches(candidates: Artwork[], favourite?: string): string[] {
  const words = normalize(favourite ?? "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2);
  if (!words.length) return [];
  return candidates
    .filter((a) => {
      const creator = normalize(a.creator ?? "");
      return words.some((w) => creator.split(/[^a-z0-9]+/).includes(w));
    })
    .map((a) => a.id);
}

export const RANK_SCHEMA = {
  type: "object",
  properties: {
    ranked: {
      type: "array",
      items: {
        type: "object",
        properties: { id: { type: "string" }, reason: { type: "string" } },
        required: ["id", "reason"],
        additionalProperties: false,
      },
    },
  },
  required: ["ranked"],
  additionalProperties: false,
} as const;

const LANG: Record<Lang, string> = { en: "English", es: "Spanish" };

export function rankPrompt(museum: string, candidates: Artwork[], p: PersonalInput) {
  const list = candidates
    .map(
      (a) =>
        `<work id="${a.id}">${a.title.en} — ${a.creator ?? "unknown artist"}${a.dateLabel ? `, ${a.dateLabel}` : ""}. Tags: ${a.themes.join(", ") || "none"}. ${a.summary.en.slice(0, 280)}</work>`,
    )
    .join("\n");
  return `Task: choose and order up to ${p.availableMinutes ? Math.max(3, Math.min(12, Math.round(p.availableMinutes / 8))) : 10} works from this list for a visitor at ${museum}, best fit first (weigh the visitor's interests most, and with little time favour fewer, stronger works), and give each a one-sentence reason addressed to the visitor ("you").
Use only the work descriptions given. Do not invent facts, rooms or dates. Reasons must connect the visitor's answers to what the description says. Write reasons in ${LANG[p.lang]}, at most 22 words each.

Visitor:
- Interests (tags): ${p.interests.join(", ") || "open to anything"}
- Favourite artist, show or museum: ${p.favourite || "none given"}
- Mood today: ${p.mood || "not given"}
- Goal for the visit: ${p.goal || "not given"}
- Time available inside: ${p.availableMinutes ? `${p.availableMinutes} minutes` : "not given"}
- Familiarity with art: ${p.knowledge}

<works>
${list}
</works>

Return JSON: {"ranked": [{"id": "<work id from the list>", "reason": "..."}]}.`;
}

/** Keep only IDs from the candidate list, once each; trim reasons. */
export function validateRanking(
  raw: unknown,
  candidateIds: string[],
): { ids: string[]; reasons: Record<string, string> } | null {
  if (!raw || typeof raw !== "object" || !Array.isArray((raw as { ranked?: unknown }).ranked)) {
    return null;
  }
  const allowed = new Set(candidateIds);
  const ids: string[] = [];
  const reasons: Record<string, string> = {};
  for (const item of (raw as { ranked: unknown[] }).ranked) {
    if (!item || typeof item !== "object") continue;
    const { id, reason } = item as { id?: unknown; reason?: unknown };
    if (typeof id !== "string" || !allowed.has(id) || reasons[id] !== undefined) continue;
    ids.push(id);
    reasons[id] = typeof reason === "string" ? reason.trim().slice(0, 220) : "";
  }
  return ids.length ? { ids, reasons } : null;
}
