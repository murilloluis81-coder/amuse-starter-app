/**
 * Service interfaces (docs/ARCHITECTURE.md §4). Screens depend on these, never on fixtures.
 * Bound in services/index.ts to the local catalogue (demo fixtures + Madrid database) and the
 * guide server functions.
 */
import type { RouteCatalogue } from "@/domain/route";
import type {
  Artwork,
  Collection,
  Lang,
  PlanResult,
  Preferences,
  QAResponse,
  Room,
  RoutePlan,
  SourceDocument,
  TimingRules,
} from "@/domain/types";
import type { ReplaceResult, ShortenResult } from "@/domain/route";

export interface CatalogueService {
  listCollections(): Collection[];
  getCollection(id: string): Collection | undefined;
  listArtworks(collectionId: string): Artwork[];
  getArtwork(id: string): Artwork | undefined;
  getRoom(id: string): Room | undefined;
  /** Demo schematic rooms only (real venues have no room graph). */
  listRooms(): Room[];
  getSources(ids: string[]): SourceDocument[];
  getRouteCatalogue(collectionId: string): RouteCatalogue | undefined;
  timingRules: TimingRules;
}

export interface PlannerService {
  /** Build a checked visit; optional personal answers let the guide order works and explain them. */
  generate(
    prefs: Preferences,
    collectionId: string,
    personal?: { favourite?: string; mood?: string; goal?: string },
  ): Promise<PlanResult>;
  replace(plan: RoutePlan, stopIndex: number): ReplaceResult;
  shorten(plan: RoutePlan, remainingMinutes: number, fromRoomId: string): ShortenResult;
}

export interface SuggestedQuestion {
  id: string;
  label: string;
}

export type Knowledge = "new" | "some" | "deeper";

export interface GuideService {
  suggestedQuestions(lang: Lang): SuggestedQuestion[];
  ask(input: {
    artworkId: string;
    question: { id: string } | { text: string };
    lang: Lang;
    interests: string[];
    knowledge: Knowledge;
    /** Earlier exchanges about this artwork, for follow-up questions (most recent last). */
    history?: { question: string; answer: string }[];
    /** Optional survey answers used to explain personal relevance. */
    profile?: { favourite?: string; mood?: string; goal?: string };
  }): Promise<QAResponse>;
  /** Regenerated explanation for a real artwork (simpler / deeper / translated). */
  explain(input: {
    artworkId: string;
    kind: "simpler" | "deeper" | "translate";
    lang: Lang;
    knowledge: Knowledge;
  }): Promise<QAResponse>;
}
