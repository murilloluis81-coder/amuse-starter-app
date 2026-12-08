/** Fixed Reina Sofía research pack and deterministic, repeatable local import. */
import type { Artwork, Collection, SourceDocument } from "@/domain/types";
import legacySourceRows from "@/data/madrid/sources.json";
import data from "./catalogue.json";
import { officialReinaImages, reinaImages, reinaVenueImage } from "./images";

export const REINA_ID = "madrid-reina-sofia";
export const LEGACY_REINA_ID = "mad-5349304";
export const reinaData = data;
export const reinaVenue = data.venues[0]!;
const same = (text: string) => ({ en: text, es: text });
const normaliseUrl = (url: string | null | undefined) =>
  url?.replace(/^https?:\/\/(www\.)?/, "https://").replace(/\/$/, "") ?? "";

export const reinaCollection: Collection = {
  id: REINA_ID,
  museumId: REINA_ID,
  title: same(reinaVenue.short_name),
  subtitle: same("Modern and contemporary art · Self-guided collection visits"),
  description: same(reinaVenue.description),
  type: "permanent",
  // Published rooms are hints only; the editorial looking guides are not room routes.
  coverageLevel: "discovery",
  themes: reinaVenue.editorial_theme_tags,
  sourceIds: reinaVenue.source_ids,
  demo: false,
  dataStatus: "unreviewed",
  image: reinaVenueImage,
  venue: {
    officialName: reinaVenue.name,
    venueType: "Museum",
    address: `${reinaVenue.address.street}, ${reinaVenue.address.postal_code} Madrid`,
    hours:
      "Monday and Wednesday–Saturday 10:00–21:00 · Sunday 10:00–14:30 · Tuesday closed · Last admission 30 minutes before closing; visitors must leave gallery areas 15 minutes before closing",
    admission: `€${reinaVenue.admission.general_adult_price} general adult ticket`,
    admissionNote:
      "A ticket is also required during free admission hours. Check official conditions and date-specific hours.",
    metro: "",
    access: "Sabatini and Nouvel entrances; see entrance details on this page.",
    url: reinaVenue.official_url,
    checkedAt: data.checked_on,
    visitMinutes: [30, 90],
  },
};

function mapArtwork(row: (typeof data.artworks)[number], previous?: Artwork): Artwork {
  const bundled = row.image.asset_path
    ? reinaImages[row.image.asset_path]
    : officialReinaImages[row.source_native_id];
  const previousImageAllowed =
    previous?.image?.licenceLabel ||
    (previous?.image?.permissionStatus &&
      previous.image.permissionStatus !== "not_cleared_for_app");
  const image = bundled ?? (previousImageAllowed ? previous?.image : undefined);
  const artist = data.artists.find((a) => a.id === row.artist_id);
  const catalogueOnly = row.display.source_status === "not_exhibited_according_to_source";
  return {
    id: previous?.id ?? row.id,
    collectionId: REINA_ID,
    title: same(row.title),
    creator: artist?.name ?? null,
    dateLabel: row.date_display,
    medium: row.medium,
    themes: row.derived_preference_tags,
    // A published room is a visit hint, not a node in a verified navigation graph.
    roomId: null,
    roomLabel: row.display.room,
    sortKey: row.display.floor
      ? `${String(row.display.floor).padStart(2, "0")}-${row.display.room ?? "zzz"}`
      : "99-catalogue",
    baseMinutes: 5,
    displayStatus: catalogueOnly ? "unavailable" : "unknown",
    sourceIds: [
      ...new Set([
        ...(previous?.sourceIds ?? []),
        ...row.source_ids,
        ...(row.image.source_ids ?? []),
      ]),
    ],
    imageKey: null,
    ...(image ? { image } : {}),
    aspect: image ? image.width / image.height : 4 / 3,
    summary: same(row.sections.map((s) => s.text).join("\n\n")),
    simple: null,
    notice: same(row.looking_steps.join(" ")),
    deeper: row.reflection_question ? same(row.reflection_question) : null,
    demo: false,
    dataStatus: "unreviewed",
    translated: false,
    genre: row.artwork_type,
    url: row.official_url,
    registrationNumber: row.source_native_id,
    viewOnMuseumUrl: row.image.view_on_museum_url ?? null,
    catalogueOnly,
  };
}

const legacyRegistrations = new Map<string, string>();
for (const source of legacySourceRows) {
  const match = source.label.match(/\b[A-Z]{2}\d{5}\b/);
  if (match) legacyRegistrations.set(source.id, match[0]);
}

// Migration aliases for legacy room-level links that did not contain the object registration.
// They connect that official object identity to its existing public page ID once; later imports
// merge directly by the stored registration number.
const legacyObjectIds: Record<string, string> = {
  AD00038: "mad-5349304:world",
  AS02157: "mad-5349304:figure-window",
  AD00129: "mad-5349304:gathering",
  AS01985: "mad-5349304:fair",
  AS00614: "mad-5349304:adam-eve",
  AS08886: "mad-5349304:swallow",
  AS11063: "mad-5349304:red-birds",
  AD04763: "mad-5349304:pink-bells",
  DE00547: "mad-5349304:woman-garden",
};

/** Merge by registration number or official URL, retaining the existing public page ID and links. */
export function mergeReinaArtworks(existing: Artwork[]): Artwork[] {
  const previous = existing.filter(
    (a) => a.collectionId === REINA_ID || a.collectionId === LEGACY_REINA_ID,
  );
  const imported = data.artworks.map((row) => {
    const old = previous.find(
      (a) =>
        a.registrationNumber === row.source_native_id ||
        a.id === legacyObjectIds[row.source_native_id] ||
        a.sourceIds.some((id) => legacyRegistrations.get(id) === row.source_native_id) ||
        (normaliseUrl(a.url) !== "" && normaliseUrl(a.url) === normaliseUrl(row.official_url)),
    );
    return mapArtwork(row, old);
  });
  return [
    ...existing.filter((a) => a.collectionId !== REINA_ID && a.collectionId !== LEGACY_REINA_ID),
    ...imported,
  ];
}

/** Replace either stable venue ID in place, preserving prior source links across repeated imports. */
export function mergeReinaCollection(existing: Collection[]): Collection[] {
  const old = existing.find((c) => c.id === REINA_ID || c.id === LEGACY_REINA_ID);
  const merged: Collection = {
    ...reinaCollection,
    sourceIds: [...new Set([...(old?.sourceIds ?? []), ...reinaCollection.sourceIds])],
  };
  const index = existing.findIndex((c) => c.id === REINA_ID || c.id === LEGACY_REINA_ID);
  const without = existing.filter((c) => c.id !== REINA_ID && c.id !== LEGACY_REINA_ID);
  if (index < 0) return [...without, merged];
  without.splice(Math.min(index, without.length), 0, merged);
  return without;
}

export const reinaSources: SourceDocument[] = data.sources.map((source) => ({
  id: source.id,
  institution: same(
    source.source_type === "wikimedia_commons" ? "Wikimedia Commons" : "Museo Reina Sofía",
  ),
  title: same(source.title),
  kind: "official",
  url: source.url,
  checkedAt: source.checked_on ?? data.checked_on,
  demo: false,
}));

export function reinaRecord(artwork: Artwork) {
  return data.artworks.find(
    (row) =>
      row.source_native_id === artwork.registrationNumber ||
      normaliseUrl(row.official_url) === normaliseUrl(artwork.url),
  );
}
