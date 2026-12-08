/**
 * Local adapter: demo fixtures + the Madrid museum database, both bundled with the app.
 * Planning runs in the browser (deterministic, no network). Guide answers for real artworks
 * go to the server functions in src/guide (model call + source validation); demo artworks keep
 * their labelled canned replies.
 */
import {
  artworks as demoArtworks,
  collections as demoCollections,
  DEMO_COLLECTION_ID,
  DEMO_START_ROOM,
  edges,
  rooms,
  samplePlans,
  sources as demoSources,
  timingRules,
} from "@/data/demo/collection";
import {
  madridArtworks,
  madridCollections,
  madridRoom,
  madridRouteCatalogue,
  madridSources,
} from "@/data/madrid";
import { interestOptions } from "@/data/quiz-config";
import { mergeOperaCollection, operaArtworks, operaSources } from "@/data/opera";
import {
  LEGACY_REINA_ID,
  mergeReinaArtworks,
  mergeReinaCollection,
  REINA_ID,
  reinaSources,
} from "@/data/reina";
import { planRoute, replaceStop, shortenRemaining, type RouteCatalogue } from "@/domain/route";
import type { Lang, QAResponse } from "@/domain/types";
import { askGuide, explainGuide, type GuideReply } from "@/guide/guide.functions";
import type { CatalogueService, GuideService, PlannerService } from "./types";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const demoCatalogue: RouteCatalogue = {
  collectionId: DEMO_COLLECTION_ID,
  startRoomId: DEMO_START_ROOM,
  artworks: demoArtworks,
  edges,
  mode: "graph",
};

// Real guided venues first, then the demo collection, then discovery-only venues.
const mergedMadridCollections = mergeReinaCollection([
  ...madridCollections.filter((c) => c.coverageLevel !== "discovery"),
  ...demoCollections,
  ...madridCollections.filter((c) => c.coverageLevel === "discovery"),
]);
const allCollections = mergeOperaCollection(mergedMadridCollections);
const mergedMadridArtworks = mergeReinaArtworks(madridArtworks);
const allArtworks = [
  ...mergedMadridArtworks.filter((a) => !operaArtworks.some((o) => o.id === a.id)),
  ...operaArtworks,
  ...demoArtworks,
];
const artworkById = new Map(allArtworks.map((a) => [a.id, a]));
const allSources = [
  ...madridSources.filter(
    (s) => !operaSources.some((o) => o.id === s.id) && !reinaSources.some((r) => r.id === s.id),
  ),
  ...operaSources,
  ...reinaSources,
  ...demoSources,
];

export const catalogueService: CatalogueService = {
  listCollections: () => allCollections,
  getCollection: (id) =>
    allCollections.find((c) => c.id === (id === LEGACY_REINA_ID ? REINA_ID : id)),
  listArtworks: (collectionId) =>
    allArtworks.filter(
      (a) => a.collectionId === (collectionId === LEGACY_REINA_ID ? REINA_ID : collectionId),
    ),
  getArtwork: (id) => artworkById.get(id),
  getRoom: (id) => rooms.find((r) => r.id === id) ?? madridRoom(id),
  listRooms: () => rooms,
  getSources: (ids) => allSources.filter((s) => ids.includes(s.id)),
  getRouteCatalogue: (collectionId) =>
    collectionId === DEMO_COLLECTION_ID ? demoCatalogue : madridRouteCatalogue(collectionId),
  timingRules,
};

const catalogueFor = (collectionId: string) => catalogueService.getRouteCatalogue(collectionId);

export const plannerService: PlannerService = {
  async generate(prefs, collectionId) {
    await wait(700);
    const catalogue = catalogueFor(collectionId);
    if (!catalogue) return { ok: false, reason: "no-match" };
    return planRoute(
      prefs,
      catalogue,
      timingRules,
      collectionId === DEMO_COLLECTION_ID ? samplePlans : {},
    );
  },
  replace: (plan, index) => {
    const catalogue = catalogueFor(plan.collectionId);
    return catalogue
      ? replaceStop(plan, index, catalogue, timingRules)
      : { ok: false, reason: "no-substitute" };
  },
  shorten: (plan, minutes, from) => {
    const catalogue = catalogueFor(plan.collectionId);
    return catalogue
      ? shortenRemaining(plan, minutes, from, catalogue, timingRules)
      : { ok: false, reason: "invalid" };
  },
};

const questions = {
  first: { en: "What should I look at first?", es: "¿Qué debería mirar primero?" },
  interests: {
    en: "How does this connect to my interests?",
    es: "¿Cómo se relaciona con mis intereses?",
  },
  context: { en: "What's the story behind it?", es: "¿Qué historia hay detrás?" },
} as const;

const fromReply = (r: GuideReply): QAResponse => ({
  status: r.status,
  answerText: r.text,
  sourceIds: r.sourceIds,
  sample: false,
  mode: r.mode,
  ...(r.fallback ? { fallback: r.fallback } : {}),
});

const unavailable = (lang: Lang): QAResponse => ({
  status: "insufficient-evidence",
  answerText:
    lang === "es"
      ? "No encuentro información sobre eso en las fuentes de este museo. Prueba a preguntar qué mirar primero."
      : "I couldn't find that in this museum's information. Try asking what to look at first.",
  sourceIds: [],
  sample: false,
  mode: "extractive",
});

export const guideService: GuideService = {
  suggestedQuestions: (lang: Lang, artworkId?: string) => {
    const real = artworkId ? !artworkById.get(artworkId)?.demo : false;
    const ids = real
      ? (["first", "context", "interests"] as const)
      : (["first", "interests"] as const);
    return ids.map((id) => ({ id, label: questions[id][lang] }));
  },

  async ask({ artworkId, question, lang, interests, knowledge }) {
    const art = artworkById.get(artworkId);
    if (art && !art.demo) {
      let text =
        "text" in question
          ? question.text
          : questions[question.id as keyof typeof questions]?.[lang];
      if (!text) return unavailable(lang);
      if ("id" in question && question.id === "interests") {
        const names = interests
          .map((i) => interestOptions.find((o) => o.id === i)?.label.en ?? i)
          .join(", ");
        text = names
          ? `I said I'm interested in: ${names}. How does this work connect to those interests?`
          : "How does this work connect to what I might enjoy?";
      }
      try {
        const reply = fromReply(
          await askGuide({ data: { artworkId, question: text, lang, knowledge } }),
        );
        return reply.answerText
          ? reply
          : { ...unavailable(lang), ...(reply.fallback ? { fallback: reply.fallback } : {}) };
      } catch {
        return { ...unavailable(lang), fallback: "error" };
      }
    }
    return demoAsk(artworkId, question, lang, interests);
  },

  async explain({ artworkId, kind, lang, knowledge }) {
    try {
      const reply = fromReply(await explainGuide({ data: { artworkId, kind, lang, knowledge } }));
      return reply.answerText
        ? reply
        : { ...unavailable(lang), ...(reply.fallback ? { fallback: reply.fallback } : {}) };
    } catch {
      return { ...unavailable(lang), fallback: "error" };
    }
  },
};

/** Labelled canned replies for the fictional demo collection. */
async function demoAsk(
  artworkId: string,
  question: { id: string } | { text: string },
  lang: Lang,
  interests: string[],
): Promise<QAResponse> {
  await wait(700);
  const art = artworkById.get(artworkId);
  const sourceIds = art?.sourceIds ?? [];
  if (!art || !("id" in question)) {
    return {
      status: "insufficient-evidence",
      answerText:
        lang === "es"
          ? "La colección demo solo usa respuestas de muestra. Las preguntas libres funcionan en los museos reales (Prado, Reina Sofía, Thyssen)."
          : "The demo collection only uses sample replies. Free questions work in the real museums (Prado, Reina Sofía, Thyssen).",
      sourceIds: [],
      sample: true,
      mode: "sample",
    };
  }
  if (question.id === "first" && art.notice) {
    return {
      status: "answered",
      answerText: art.notice[lang],
      sourceIds,
      sample: true,
      mode: "sample",
    };
  }
  const matched = art.themes.filter((t) => interests.includes(t));
  const label = (id: string) => interestOptions.find((o) => o.id === id)?.label[lang] ?? id;
  const deeper = art.deeper?.[lang] ?? "";
  const answerText = matched.length
    ? lang === "es"
      ? `Elegiste ${matched.map(label).join(" y ").toLowerCase()}. La nota demo de esta obra trata esos temas: ${deeper}`
      : `You chose ${matched.map(label).join(" and ").toLowerCase()}. This work's demo note covers those themes: ${deeper}`
    : lang === "es"
      ? `Esta obra no coincide con los intereses que elegiste; está en la ruta por su sala y el tiempo disponible. Sus temas en la nota demo: ${art.themes.map(label).join(", ").toLowerCase()}.`
      : `This work doesn't match the interests you picked; it's on the route because of its room and your available time. Its demo note themes: ${art.themes.map(label).join(", ").toLowerCase()}.`;
  return { status: "answered", answerText, sourceIds, sample: true, mode: "sample" };
}
