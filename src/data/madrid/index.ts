/**
 * Madrid museum database adapter. Source: the team's workbook, converted by
 * scripts/import_museums.py into the JSON files next to this module.
 *
 * Demo policy (docs/DECISIONS.md, 8 Dec): records are not yet reviewed and are labelled so in
 * the UI. Descriptions are English only (translated: false). No room connections exist, so
 * guided venues use "stop-list" mode: viewing time only, walking excluded.
 */
import type { RouteCatalogue } from "@/domain/route";
import type { Artwork, Collection, Room, SourceDocument } from "@/domain/types";
import artworksJson from "./artworks.json";
import sourcesJson from "./sources.json";
import venuesJson from "./venues.json";

interface VenueRow {
  id: string;
  name: string;
  officialName: string;
  venueType: string;
  focus: string;
  description: string;
  address: string;
  access: string;
  hours: string;
  admission: string;
  admissionNote: string;
  metro: string;
  visitMinutes: (number | null)[];
  url: string | null;
  sourceIds: string[];
  checkedAt: string | null;
  guided: boolean;
  guidedOrder: number | null;
}

interface ArtworkRow {
  id: string;
  museumId: string;
  title: string;
  creator: string | null;
  dateLabel: string | null;
  medium: string | null;
  description: string;
  prompt: string | null;
  genre: string | null;
  tags: string[];
  roomLabel: string | null;
  sortKey: string;
  displayStatus: "verified-displayed" | "unavailable" | "unknown";
  viewMinutes: number;
  sourceIds: string[];
  url: string | null;
  reviewed: boolean;
}

interface SourceRow {
  id: string;
  url: string | null;
  label: string;
  type: string;
  checkedAt: string | null;
}

const venues = venuesJson as VenueRow[];
const rows = artworksJson as ArtworkRow[];
const sourceRows = sourcesJson as SourceRow[];

const same = (text: string) => ({ en: text, es: text });
export const START_ROOM = "entrance";
const roomId = (museumId: string, label: string | null) => (label ? `${museumId}#${label}` : null);

export const madridArtworks: Artwork[] = rows
  .filter((r) => r.description)
  .map((r) => ({
    id: r.id,
    collectionId: r.museumId,
    title: same(r.title),
    creator: r.creator,
    dateLabel: r.dateLabel,
    medium: r.medium,
    themes: r.tags,
    roomId: roomId(r.museumId, r.roomLabel),
    roomLabel: r.roomLabel,
    sortKey: r.sortKey,
    baseMinutes: r.viewMinutes || 4,
    displayStatus: r.displayStatus,
    sourceIds: r.sourceIds,
    imageKey: null,
    aspect: 4 / 3,
    summary: same(r.description),
    simple: null,
    notice: r.prompt ? same(r.prompt) : null,
    deeper: null,
    demo: false,
    dataStatus: r.reviewed ? "reviewed" : "unreviewed",
    translated: false,
    genre: r.genre,
    url: r.url,
  }));

export const madridCollections: Collection[] = [...venues]
  .sort((a, b) => (a.guidedOrder ?? 99) - (b.guidedOrder ?? 99) || a.name.localeCompare(b.name))
  .map((v) => {
    const works = madridArtworks.filter((a) => a.collectionId === v.id);
    return {
      id: v.id,
      museumId: v.id,
      title: { en: v.name, es: v.officialName || v.name },
      subtitle: same(v.focus || v.venueType),
      description: same(v.description),
      type: "permanent",
      coverageLevel: v.guided && works.length > 0 ? "stop-list" : "discovery",
      themes: [...new Set(works.flatMap((a) => a.themes))],
      sourceIds: v.sourceIds,
      demo: false,
      dataStatus: "unreviewed",
      venue: {
        officialName: v.officialName,
        venueType: v.venueType,
        address: v.address,
        hours: v.hours,
        admission: v.admission,
        admissionNote: v.admissionNote,
        metro: v.metro,
        access: v.access,
        url: v.url,
        checkedAt: v.checkedAt,
        visitMinutes: [v.visitMinutes[0] ?? null, v.visitMinutes[1] ?? null],
      },
    } satisfies Collection;
  });

export const madridSources: SourceDocument[] = sourceRows.map((s) => ({
  id: s.id,
  institution: same(s.type),
  title: same(s.label),
  kind: "official",
  url: s.url,
  checkedAt: s.checkedAt,
  demo: false,
}));

/** Rooms are labels only (no connections); synthesised from "museumId#label" ids. */
export function madridRoom(id: string): Room | undefined {
  const [, label] = id.split("#");
  if (!label) return undefined;
  return {
    id,
    label: { en: `Room ${label}`, es: `Sala ${label}` },
    floorLabel: "",
    position: { x: 0, y: 0 },
    demo: false,
  };
}

export function madridRouteCatalogue(collectionId: string): RouteCatalogue | undefined {
  const c = madridCollections.find((x) => x.id === collectionId);
  if (!c || c.coverageLevel !== "stop-list") return undefined;
  return {
    collectionId,
    startRoomId: START_ROOM,
    artworks: madridArtworks.filter((a) => a.collectionId === collectionId),
    edges: [],
    mode: "stop-list",
    maxStopsByPace: { quick: 8, balanced: 8, contemplative: 6 },
  };
}
