/** Fixed, source-attributed gallery research pack; no inventory or live-display claim. */
import type { Artwork, Collection, SourceDocument } from "@/domain/types";
import data from "./catalogue.json";
import { operaImages } from "./images";

export const OPERA_ID = "madrid-opera-gallery";
export const operaData = data;
export const operaVenue = data.venues[0]!;
const same = (text: string) => ({ en: text, es: text });
export const operaCollection: Collection = {
  id: OPERA_ID,
  museumId: OPERA_ID,
  title: same(operaVenue.name),
  subtitle: same("Modern and contemporary art · Self-guided looking visits"),
  description: same(operaVenue.description),
  type: "temporary",
  coverageLevel: "discovery",
  themes: operaVenue.editorial_theme_tags,
  sourceIds: operaVenue.source_ids,
  demo: false,
  dataStatus: "unreviewed",
  venue: {
    officialName: operaVenue.name,
    venueType: "Gallery",
    address: `${operaVenue.address.street}, ${operaVenue.address.postal_code} Madrid`,
    hours: "Monday–Friday 10:00–20:00 · Saturday 11:00–20:00 · Sunday and public holidays closed",
    admission: "",
    admissionNote: "",
    metro: "",
    access: "",
    url: operaVenue.official_url,
    checkedAt: data.checked_on,
    visitMinutes: [15, 30],
  },
};
export const operaArtworks: Artwork[] = data.artworks.map((a) => {
  const artist = data.artists.find((r) => r.id === a.artist_id);
  const exhibition = data.exhibitions.find((e) => e.id === a.exhibition_id);
  return {
    id: a.id,
    collectionId: OPERA_ID,
    title: same(a.title),
    creator: artist?.name ?? null,
    dateLabel: a.date_display,
    medium: a.medium,
    themes: a.derived_preference_tags ?? exhibition?.editorial_theme_tags ?? [],
    roomId: null,
    roomLabel: null,
    baseMinutes: a.suggested_view_minutes,
    displayStatus: "unknown",
    sourceIds: a.source_ids,
    imageKey: null,
    ...(operaImages[a.id] ? { image: operaImages[a.id]! } : {}),
    aspect: operaImages[a.id] ? operaImages[a.id]!.width / operaImages[a.id]!.height : 1,
    summary: same(a.sections?.map((s) => s.text).join("\n\n") ?? exhibition?.context ?? ""),
    simple: null,
    notice: same(a.looking_steps.join(" ")),
    deeper: same(exhibition?.context ?? ""),
    demo: false,
    dataStatus: "unreviewed",
    translated: false,
    url: a.image.source_page,
  };
});
export const operaSources: SourceDocument[] = data.sources.map((s) => ({
  id: s.id,
  institution: same(
    s.source_type === "official_municipal_calendar" ? "City of Madrid" : "Opera Gallery",
  ),
  title: same(s.title),
  kind: "official",
  url: s.url,
  checkedAt: s.checked_on,
  demo: false,
}));

/** Upsert by stable ID; existing source links remain available on reimport. */
export function mergeOperaCollection(existing: Collection[]): Collection[] {
  const previous = existing.find((c) => c.id === OPERA_ID);
  const merged = {
    ...operaCollection,
    sourceIds: [...new Set([...(previous?.sourceIds ?? []), ...operaCollection.sourceIds])],
    venue: { ...operaCollection.venue!, url: previous?.venue?.url ?? operaCollection.venue!.url },
  };
  return [...existing.filter((c) => c.id !== OPERA_ID), merged];
}
