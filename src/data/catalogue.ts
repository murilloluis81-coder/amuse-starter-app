/**
 * The visitor-facing catalogue: Madrid database + Reina Sofía and Opera research packs.
 * One place, used by the app's services and by the guide's retrieval, so both always see the
 * same venues and artworks. The fictional demo collection is NOT included (it remains only as
 * a test fixture in src/data/demo).
 */
import { madridArtworks, madridCollections, madridSources } from "@/data/madrid";
import { mergeOperaCollection, operaArtworks, operaSources } from "@/data/opera";
import { LEGACY_REINA_ID, mergeReinaArtworks, mergeReinaCollection, REINA_ID, reinaSources } from "@/data/reina";
import { albarranSources, mergeAlbarranCollections } from "@/data/albarran";
import type { Artwork, Collection, SourceDocument } from "@/domain/types";
import { withVerifiedImages } from "@/data/madrid/images";
import { lasMeninasSource, valenciennesSource } from "@/data/madrid/las-meninas";

// Guided venues first, then discovery-only venues.
const albarran = mergeAlbarranCollections(
  mergeOperaCollection(
    mergeReinaCollection([
      ...madridCollections.filter((c) => c.coverageLevel !== "discovery"),
      ...madridCollections.filter((c) => c.coverageLevel === "discovery"),
    ]),
  ),
);
export const allCollections: Collection[] = albarran.collections;

export const allArtworks: Artwork[] = withVerifiedImages([
  ...mergeReinaArtworks(madridArtworks).filter((a) => !operaArtworks.some((o) => o.id === a.id)),
  ...operaArtworks,
]);

export const allSources: SourceDocument[] = [
  ...madridSources.filter((s) => !operaSources.some((o) => o.id === s.id) && !reinaSources.some((r) => r.id === s.id)),
  ...operaSources,
  ...reinaSources,
  ...albarranSources.filter((a) => !madridSources.some((m) => m.id === a.id)),
  lasMeninasSource,
  valenciennesSource,
];

const artworkIndex = new Map(allArtworks.map((a) => [a.id, a]));
/** Old Reina Sofía ID from the database still resolves to the merged venue. */
export const canonicalVenueId = (id: string) => (id === LEGACY_REINA_ID ? REINA_ID : (albarran.legacyIds[id] ?? id));

export const getArtwork = (id: string) => artworkIndex.get(id);
export const getCollection = (id: string) => allCollections.find((c) => c.id === canonicalVenueId(id));
export const artworksIn = (collectionId: string) =>
  allArtworks.filter((a) => a.collectionId === canonicalVenueId(collectionId));
