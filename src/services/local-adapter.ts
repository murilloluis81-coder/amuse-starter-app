/**
 * Local adapter over the shared catalogue (src/data/catalogue.ts). Planning runs in the
 * browser (deterministic, no network). Guide answers go to the server functions in src/guide
 * (retrieval + Gemini + source validation, with a database-quote fallback).
 */
import { rooms, timingRules } from "@/data/demo/collection";
import { madridRoom, madridRouteCatalogue } from "@/data/madrid";
import { interestOptions } from "@/data/quiz-config";
import { allCollections, allSources, artworksIn, getArtwork, getCollection } from "@/data/catalogue";
import { planRoute, replaceStop, shortenRemaining } from "@/domain/route";
import { GUIDE_HISTORY_ANSWER_LIMIT, type Lang, type QAResponse, type RouteStop } from "@/domain/types";
import { askGuide, explainGuide, personalizeVisit, type GuideReply } from "@/guide/guide.functions";
import type { CatalogueService, GuideService, PlannerService } from "./types";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const catalogueService: CatalogueService = {
  listCollections: () => allCollections,
  getCollection,
  listArtworks: artworksIn,
  getArtwork,
  getRoom: (id) => rooms.find((r) => r.id === id) ?? madridRoom(id),
  listRooms: () => rooms,
  getSources: (ids) => allSources.filter((s) => ids.includes(s.id)),
  getRouteCatalogue: (collectionId) => madridRouteCatalogue(collectionId),
  timingRules,
};

const catalogueFor = (collectionId: string) => catalogueService.getRouteCatalogue(collectionId);

export const plannerService: PlannerService = {
  async generate(prefs, collectionId, personal = {}) {
    const catalogue = catalogueFor(collectionId);
    if (!catalogue) return { ok: false, reason: "no-match" };
    // Favourite artist / AI ordering of this venue's eligible works (validated on the server).
    let reasons: Record<string, string> = {};
    let priorityIds: string[] = [];
    try {
      const ranked = await personalizeVisit({
        data: {
          collectionId,
          ...(personal.favourite ? { favourite: personal.favourite } : {}),
          ...(personal.mood ? { mood: personal.mood } : {}),
          ...(personal.goal ? { goal: personal.goal } : {}),
          interests: prefs.interests,
          ...(prefs.minutes ? { availableMinutes: Math.min(600, Math.max(5, Math.round(prefs.minutes))) } : {}),
          knowledge: prefs.familiarity === "curious" ? "new" : prefs.familiarity === "experienced" ? "deeper" : "some",
          lang: prefs.lang,
        },
      });
      reasons = ranked.reasons;
      priorityIds = ranked.ids;
    } catch {
      // Planning never depends on the AI: carry on with interest matching only.
    }
    const result = planRoute({ ...prefs, priorityIds }, catalogue, timingRules);
    if (!result.ok) return result;
    const stops = result.plan.stops.map((s): RouteStop => {
      const reason = reasons[s.artworkId];
      return reason ? { ...s, reason } : s;
    });
    return { ok: true, plan: { ...result.plan, stops } };
  },
  replace: (plan, index) => {
    const catalogue = catalogueFor(plan.collectionId);
    return catalogue ? replaceStop(plan, index, catalogue, timingRules) : { ok: false, reason: "no-substitute" };
  },
  shorten: (plan, minutes, from) => {
    const catalogue = catalogueFor(plan.collectionId);
    return catalogue ? shortenRemaining(plan, minutes, from, catalogue, timingRules) : { ok: false, reason: "invalid" };
  },
};

const questions = {
  first: { en: "What should I look at first?", es: "¿Qué debería mirar primero?" },
  context: { en: "What's the story behind it?", es: "¿Qué historia hay detrás?" },
  interests: {
    en: "How does this connect to my interests?",
    es: "¿Cómo se relaciona con mis intereses?",
  },
} as const;

const fromReply = (r: GuideReply): QAResponse => ({
  status: r.status,
  answerText: r.text,
  sourceIds: r.sourceIds,
  sample: false,
  mode: r.mode,
  ...(r.webResearch ? { webResearch: r.webResearch } : {}),
  ...(r.fallback ? { fallback: r.fallback } : {}),
});

const notCovered = (lang: Lang, fallback?: QAResponse["fallback"]): QAResponse => ({
  status: "insufficient-evidence",
  answerText: fallback
    ? lang === "es"
      ? "Gemini no ha podido responder en este momento. Inténtalo de nuevo en unos segundos."
      : "Gemini couldn't answer right now. Try again in a moment."
    : lang === "es"
      ? "Las fuentes de este museo no cubren esa pregunta. Prueba a preguntar qué mirar primero o la historia de la obra."
      : "This museum's sources don't cover that question. Try asking what to look at first, or the story behind the work.",
  sourceIds: [],
  sample: false,
  mode: "extractive",
  ...(fallback ? { fallback } : {}),
});

export const guideService: GuideService = {
  suggestedQuestions: (lang: Lang) =>
    (["first", "context", "interests"] as const).map((id) => ({ id, label: questions[id][lang] })),

  async ask({ artworkId, question, lang, interests, knowledge, history = [], profile }) {
    let text = "text" in question ? question.text : questions[question.id as keyof typeof questions]?.[lang];
    if (!text) return notCovered(lang);
    if ("id" in question && question.id === "interests") {
      const names = interests.map((i) => interestOptions.find((o) => o.id === i)?.label.en ?? i);
      const bits = [
        names.length ? `I'm interested in: ${names.join(", ")}.` : "",
        profile?.favourite ? `An artist or show I've loved: ${profile.favourite}.` : "",
        profile?.mood ? `Today I feel: ${profile.mood}.` : "",
        profile?.goal ? `I want to: ${profile.goal}.` : "",
      ].filter(Boolean);
      text = `${bits.join(" ")} How does this work connect to that?`.trim();
    }
    try {
      const reply = fromReply(
        await askGuide({
          data: {
            artworkId,
            question: text,
            lang,
            knowledge,
            history: history.slice(-3).map((turn) => ({
              ...turn,
              answer: turn.answer.slice(0, GUIDE_HISTORY_ANSWER_LIMIT),
            })),
          },
        }),
      );
      return reply.answerText ? reply : notCovered(lang, reply.fallback);
    } catch {
      return notCovered(lang, "error");
    }
  },

  async explain({ artworkId, kind, lang, knowledge }) {
    try {
      const reply = fromReply(await explainGuide({ data: { artworkId, kind, lang, knowledge } }));
      return reply.answerText ? reply : notCovered(lang, reply.fallback);
    } catch {
      return notCovered(lang, "error");
    }
  },
};
