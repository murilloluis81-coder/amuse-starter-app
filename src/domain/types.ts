/**
 * amuse domain types (see docs/DATA_SPEC.md).
 * Pure data contracts: no UI, no storage, no provider SDKs.
 */

export type Lang = "en" | "es";
export type Localized = Record<Lang, string>;

/** route-ready: checked room graph (timed walking). stop-list: works + viewing time, walking unknown. */
export type CoverageLevel = "route-ready" | "stop-list" | "discovery";
/** demo: fictional fixture. unreviewed: imported from the team database, not yet checked. */
export type DataStatus = "demo" | "unreviewed" | "reviewed";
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
  /** Destination city ID (e.g. madrid, mao); absent means Madrid. */
  city?: string;
  title: Localized;
  subtitle: Localized;
  description: Localized;
  type: "permanent" | "temporary" | "demo";
  coverageLevel: CoverageLevel;
  themes: string[];
  sourceIds: string[];
  demo: boolean;
  dataStatus: DataStatus;
  /** Practical visitor information for real venues (from the team database). */
  venue?: VenueInfo;
  /** Licensed venue photograph used on discovery and collection cards. */
  image?: ArtworkPhoto;
}

export interface VenueInfo {
  officialName: string;
  venueType: string;
  address: string;
  hours: string;
  admission: string;
  admissionNote: string;
  metro: string;
  access: string;
  url: string | null;
  checkedAt: string | null;
  visitMinutes: [number | null, number | null];
}

export interface ArtworkPhoto {
  url: string;
  width: number;
  height: number;
  credit: string;
  sourcePage: string;
  /** Supplied accessible description; never inferred from the artwork title. */
  alt?: string;
  /** Supplied literal caption, shown before the credit. */
  caption?: string;
  licenceLabel?: string;
  licenceUrl?: string;
  permissionStatus?: string;
  changes?: string;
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
  /** Human room label as published (e.g. "12", "205.10"); null when not listed. */
  roomLabel: string | null;
  /** Ordering hint when no room graph exists (floor, then room). */
  sortKey?: string;
  /** Balanced-pace viewing estimate in minutes; pace factors scale it. */
  baseMinutes: number;
  displayStatus: DisplayStatus;
  sourceIds: string[];
  /** Key into the placeholder artwork set; null = no image. */
  imageKey: string | null;
  /** Authentic source image, separate from fictional fixture placeholders. */
  image?: ArtworkPhoto;
  /** Aspect ratio width / height, used to preserve proportions. */
  aspect: number;
  summary: Localized;
  /** Plain-language version for "Explain more simply"; null = generate with the guide. */
  simple: Localized | null;
  notice: Localized | null;
  /** Extra context for "Go deeper"; null = generate with the guide. */
  deeper: Localized | null;
  demo: boolean;
  dataStatus: DataStatus;
  /** False when the text exists only in English. */
  translated: boolean;
  genre?: string | null;
  /** Official page for the work, when the database lists one. */
  url?: string | null;
  /** Stable museum registration number, used for idempotent source imports. */
  registrationNumber?: string;
  /** Museum viewer/page to use when no licensed image is bundled. */
  viewOnMuseumUrl?: string | null;
  /** Catalogue records excluded from all automatic visit suggestions. */
  catalogueOnly?: boolean;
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
  /** Works to prefer, best first (favourite artist, AI ranking). Still validated and timed. */
  priorityIds?: string[];
}

export interface TimingRules {
  /** Multiplier applied to each work's balanced-pace estimate. */
  paceFactor: Record<Pace, number>;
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
  /** Personal reason for this stop (from the visitor's favourite, mood or goal). */
  reason?: string;
}

export interface TimeBreakdown {
  viewing: number;
  walking: number;
  buffer: number;
  total: number;
  /** False when room connections are unverified: walking is excluded, not estimated. */
  walkingKnown: boolean;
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
  startedAt: string | null;
  /** Set when the visitor shortened the remaining visit. */
  shortenedTo: number | null;
  /** Zero-based stop the visitor is on, so scanning, asking or leaving never loses their place. */
  currentIndex?: number;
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
  /** Private note. */
  reflection: string;
  /** Optional visitor score out of 10; null when not given. */
  rating: number | null;
  /** Elapsed minutes between explicit Start and Finish; null when unknown. */
  durationMinutes: number | null;
  saved: boolean;
  sample: boolean;
  finishedAt: string;
}

export const GUIDE_QUESTION_LIMIT = 1000;
export const GUIDE_HISTORY_ANSWER_LIMIT = 4000;

export interface GuideLink {
  title: string;
  url: string;
}

export interface GuideWebResearch {
  sources: GuideLink[];
  suggestions: GuideLink[];
}

export interface QAResponse {
  status: "answered" | "insufficient-evidence";
  answerText: string;
  sourceIds: string[];
  /** True for canned demo replies. */
  sample: boolean;
  /** How the guide produced the answer and where its information came from. */
  mode?: "sample" | "extractive" | "model" | "historical-context" | "gemini" | "web" | "editorial";
  webResearch?: GuideWebResearch;
  /** Set when the model was configured but this reply fell back to database text. */
  fallback?: "rate-limit" | "error" | "invalid-output";
}

/* ---------- Planning survey (docs/DESIGN_SYSTEM.md §8.3) ---------- */

export type SurveyBranch = "known" | "help";
export type Knowledge = "new" | "some" | "deeper";
export type Exploration = "depth" | "balanced" | "broad" | "unexpected" | "none";

/** Raw survey answers. Converted to planner Preferences in software, never by a model. */
export interface SurveyDraft {
  branch: SurveyBranch | null;
  venueId: string | null;
  /** Destination being browsed (madrid, mao); absent means Madrid. */
  destination?: string | null;
  /** Requested local date/time in Madrid; absent means visiting now. */
  visitDate?: string | null;
  visitTime?: string | null;
  minutes: number;
  knowledge: Knowledge;
  styles: string[];
  subjects: string[];
  exploration: Exploration;
  favourite: string;
  theme: string | null;
  mood: string | null;
  goal: string | null;
  lang: Lang;
}

export interface Post {
  id: string;
  visitId: string;
  title: string;
  caption: string;
  coverArtworkId: string | null;
  /** Visitor photo chosen as cover (downscaled data URL, kept on this device). */
  coverPhoto?: string | null;
  showDuration: boolean;
  showWorks: boolean;
  audience: "only-me" | "followers" | "public";
  createdAt: string;
  sample: boolean;
}
