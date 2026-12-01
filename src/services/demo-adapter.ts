/**
 * Phase 0 local adapter. Simulated delays only; no network, model or storage calls.
 */
import {
  artworks,
  collections,
  DEMO_COLLECTION_ID,
  DEMO_START_ROOM,
  edges,
  rooms,
  samplePlans,
  sources,
  timingRules,
} from "@/data/demo/collection";
import { interestOptions } from "@/data/quiz-config";
import { planRoute, replaceStop, shortenRemaining, type RouteCatalogue } from "@/domain/route";
import type { Lang } from "@/domain/types";
import type { CatalogueService, GuideService, PlannerService } from "./types";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const routeCatalogue: RouteCatalogue = {
  collectionId: DEMO_COLLECTION_ID,
  startRoomId: DEMO_START_ROOM,
  artworks,
  edges,
};

export const catalogueService: CatalogueService = {
  listCollections: () => collections,
  getCollection: (id) => collections.find((c) => c.id === id),
  listArtworks: (collectionId) => artworks.filter((a) => a.collectionId === collectionId),
  getArtwork: (id) => artworks.find((a) => a.id === id),
  getRoom: (id) => rooms.find((r) => r.id === id),
  listRooms: () => rooms,
  getSources: (ids) => sources.filter((s) => ids.includes(s.id)),
  getRouteCatalogue: (collectionId) =>
    collectionId === DEMO_COLLECTION_ID ? routeCatalogue : undefined,
  timingRules,
};

export const plannerService: PlannerService = {
  async generate(prefs, collectionId) {
    await wait(900);
    const catalogue = catalogueService.getRouteCatalogue(collectionId);
    if (!catalogue) return { ok: false, reason: "no-match" };
    return planRoute(prefs, catalogue, timingRules, samplePlans);
  },
  replace: (plan, index) => replaceStop(plan, index, routeCatalogue, timingRules),
  shorten: (plan, minutes, from) =>
    shortenRemaining(plan, minutes, from, routeCatalogue, timingRules),
};

const questions = {
  first: { en: "What should I look at first?", es: "¿Qué debería mirar primero?" },
  interests: {
    en: "How does this connect to my interests?",
    es: "¿Cómo se relaciona con mis intereses?",
  },
} as const;

export const guideService: GuideService = {
  suggestedQuestions: (lang: Lang) => [
    { id: "first", label: questions.first[lang] },
    { id: "interests", label: questions.interests[lang] },
  ],

  async ask({ artworkId, question, lang, interests }) {
    await wait(700);
    const art = catalogueService.getArtwork(artworkId);
    const sourceIds = art?.sourceIds ?? [];
    if (!art || !("id" in question)) {
      return {
        status: "insufficient-evidence",
        answerText:
          lang === "es"
            ? "Esta vista previa solo usa respuestas de muestra. Las preguntas libres con fuentes reales se conectarán más adelante. Mientras tanto, puedo contarte qué mirar primero en esta obra."
            : "This preview only uses sample replies. Free questions answered from real sources will be connected later. Meanwhile, I can tell you what to look at first in this work.",
        sourceIds: [],
        sample: true,
      };
    }
    if (question.id === "first") {
      return { status: "answered", answerText: art.notice[lang], sourceIds, sample: true };
    }
    const matched = art.themes.filter((t) => interests.includes(t));
    const label = (id: string) => interestOptions.find((o) => o.id === id)?.label[lang] ?? id;
    const answerText = matched.length
      ? lang === "es"
        ? `Elegiste ${matched.map(label).join(" y ").toLowerCase()}. La nota demo de esta obra trata esos temas: ${art.deeper.es}`
        : `You chose ${matched.map(label).join(" and ").toLowerCase()}. This work's demo note covers those themes: ${art.deeper.en}`
      : lang === "es"
        ? `Esta obra no coincide con los intereses que elegiste; está en la ruta por su sala y el tiempo disponible. Sus temas en la nota demo: ${art.themes.map(label).join(", ").toLowerCase()}.`
        : `This work doesn't match the interests you picked; it's on the route because of its room and your available time. Its demo note themes: ${art.themes.map(label).join(", ").toLowerCase()}.`;
    return { status: "answered", answerText, sourceIds, sample: true };
  },
};
