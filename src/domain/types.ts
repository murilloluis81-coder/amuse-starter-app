/**
 * amuse domain types (see docs/DATA_SPEC.md).
 * Pure data contracts: no UI, no storage, no provider SDKs.
 */

export type Lang = "en" | "es";
export type Localized = Record<Lang, string>;

export type CoverageLevel = "route-ready" | "discovery";
export type Provenance = "synthetic" | "assumption" | "published" | "observed";
export type DisplayStatus = "verified-displayed" | "unavailable" | "unknown" | "simulated";

export interface Museum {
  id: string;
  name: Localized;
  city: string;
  coverageLevel: CoverageLevel;
  /** Real official URL only. Always null for demo records. */
  officialUrl: string | null;
  defaultStartRoomId: string | null;
  demo: boolean;
}

export interface Collection {
  id: string;
  museumId: string;
  title: Localized;
  subtitle: Localized;
  description: Localized;
  type: "permanent" | "temporary" | "demo";
  coverageLevel: CoverageLevel;
  themes: string[];
  sourceIds: string[];
  demo: boolean;
}

export interface Artwork {
  id: string;
  collectionId: string;
  title: Localized;
  /** Null when unknown. Never invented. */
  creator: string | null;
  dateLabel: string | null;
  medium: string | null;
  themes: string[];
  roomId: string | null;
  displayStatus: DisplayStatus;
  sourceIds: string[];
  /** Key into the placeholder artwork set; null = no image. */
  imageKey: string | null;
  /** Aspect ratio width / height, used to preserve proportions. */
  aspect: number;
  summary: Localized;
  notice: Localized;
  deeper: Localized;
  demo: boolean;
}

export interface Room {
  id: string;
  label: Localized;
  floorLabel: string;
  /** Schematic coordinates (0–100) for the demo map. */
  position: { x: number; y: number };
  demo: boolean;
}

export interface RoomEdge {
  from: string;
  to: string;
  minutes: number;
  bidirectional: boolean;
  provenance: Provenance;
}

export interface SourceDocument {
  id: string;
  institution: Localized;
  title: Localized;
  kind: "synthetic" | "official";
  /** Null for fixtures: never fabricate a link. */
  url: string | null;
  checkedAt: string | null;
  demo: boolean;
}

export type Pace = "quick" | "balanced" | "contemplative";
export type Familiarity = "curious" | "comfortable" | "experienced";
export type Depth = "concise" | "more";

export interface Preferences {
  interests: string[];
  surpriseMe: boolean;
  familiarity: Familiarity;
  depth: Depth;
  minutes: number;
  pace: Pace;
  lang: Lang;
}

export interface TimingRules {
  viewingMinutesByPace: Record<Pace, number>;
  bufferMinutes: number;
  maxStopsByPace: Record<Pace, number>;
  provenance: Provenance;
}

export type StopStatus = "planned" | "visited" | "skipped";

export interface RouteStop {
  artworkId: string;
  viewingMinutes: number;
  status: StopStatus;
  /** Interest themes that matched, used for the "why this stop" line. */
  matchedThemes: string[];
}

export interface TimeBreakdown {
  viewing: number;
  walking: number;
  buffer: number;
  total: number;
}

export interface RoutePlan {
  id: string;
  collectionId: string;
  preferences: Preferences;
  startRoomId: string;
  stops: RouteStop[];
  breakdown: TimeBreakdown;
  availableMinutes: number;
  /** How the stop list was chosen in this preview. */
  selection: "sample-plan" | "fixture-match";
  started: boolean;
  /** Set when the visitor shortened the remaining visit. */
  shortenedTo: number | null;
  createdAt: string;
}

export type PlanResult =
  | { ok: true; plan: Omit<RoutePlan, "id" | "createdAt"> }
  | { ok: false; reason: "no-fit"; minimumMinutes: number }
  | { ok: false; reason: "no-match" }
  | { ok: false; reason: "invalid"; issues: PreferenceIssue[] };

export type PreferenceIssue = "minutes" | "interests";

export interface Visit {
  id: string;
  routeId: string | null;
  collectionId: string;
  stops: { artworkId: string; status: StopStatus }[];
  reflection: string;
  sample: boolean;
  finishedAt: string;
}

export interface QAResponse {
  status: "answered" | "insufficient-evidence";
  answerText: string;
  sourceIds: string[];
  /** True for every Phase 0 reply: canned, not model-generated. */
  sample: boolean;
}
