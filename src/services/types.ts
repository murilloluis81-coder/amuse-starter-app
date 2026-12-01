/**
 * Service interfaces (docs/ARCHITECTURE.md §4). Screens depend on these, never on fixtures.
 * Phase 0 binds them to the local demo adapter; later phases swap in real adapters
 * (museum database, planner backend, grounded guide) without rewriting screens.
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
  listRooms(): Room[];
  getSources(ids: string[]): SourceDocument[];
  getRouteCatalogue(collectionId: string): RouteCatalogue | undefined;
  timingRules: TimingRules;
}

export interface PlannerService {
  generate(prefs: Preferences, collectionId: string): Promise<PlanResult>;
  replace(plan: RoutePlan, stopIndex: number): ReplaceResult;
  shorten(plan: RoutePlan, remainingMinutes: number, fromRoomId: string): ShortenResult;
}

export interface SuggestedQuestion {
  id: string;
  label: string;
}

export interface GuideService {
  suggestedQuestions(lang: Lang): SuggestedQuestion[];
  ask(input: {
    artworkId: string;
    question: { id: string } | { text: string };
    lang: Lang;
    interests: string[];
  }): Promise<QAResponse>;
}
