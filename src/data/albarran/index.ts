/** Albarrán Bourdais research pack: two separate gallery venues under one organisation. */
import type { ArtworkPhoto, Collection, SourceDocument } from "@/domain/types";
import data from "./catalogue.json";
import madridPhoto from "@/assets/albarran/calle-del-barquillo-madrid.jpg.asset.json";
import maoPhoto from "@/assets/albarran/teatre-principal-mao.jpg.asset.json";
import comte4437 from "@/assets/albarran/comte-installation-dsf4437.jpg.asset.json";
import comte4277 from "@/assets/albarran/comte-installation-dsf4277.jpg.asset.json";
import comte4263 from "@/assets/albarran/comte-installation-dsf4263.jpg.asset.json";
import comte4168 from "@/assets/albarran/comte-installation-dsf4168.jpg.asset.json";

export const AB_MADRID_ID = "madrid-albarran-bourdais";
export const AB_MAO_ID = "mao-albarran-bourdais";
export const AB_IDS = [AB_MADRID_ID, AB_MAO_ID] as const;
export const isAlbarranId = (id: string | null | undefined) =>
  id === AB_MADRID_ID || id === AB_MAO_ID;
export const albarranData = data;
export type AlbarranVenue = (typeof data.venues)[number];
export const albarranVenue = (id: string) => data.venues.find((v) => v.id === id);

/** Supplied area photos, served from the app's own storage; caption and licence kept verbatim. */
const photoUrl: Record<string, string> = {
  [AB_MADRID_ID]: madridPhoto.url,
  [AB_MAO_ID]: maoPhoto.url,
};
export function albarranPhoto(v: AlbarranVenue): ArtworkPhoto & { caption: string } {
  return {
    url: photoUrl[v.id] ?? v.image.asset_url,
    width: v.image.width,
    height: v.image.height,
    credit: v.image.credit,
    sourcePage: v.image.source_page,
    alt: v.image.alt,
    licenceLabel: v.image.licence_label,
    licenceUrl: v.image.licence_url,
    changes: v.image.changes,
    caption: v.image.caption,
  };
}

/** Installation views from the gallery's exhibition page; reuse permission confirmed by the app owner. */
const COMTE_PAGE =
  "https://albarran-bourdais.com/exhibition/what-does-it-mean-to-live-a-finite-fragile-life-in-an-infinite-eternal-universe/";
const comtePhoto = (
  url: string,
  width: number,
  height: number,
  alt: string,
): ArtworkPhoto & { caption: string } => ({
  url,
  width,
  height,
  alt,
  caption: "Claudia Comte, installation view, Albarrán Bourdais Madrid, 2026",
  credit: "Albarrán Bourdais",
  sourcePage: COMTE_PAGE,
  permissionStatus: "owner_confirmed",
});
export const exhibitionPhotos: Record<string, (ArtworkPhoto & { caption: string })[]> = {
  "ab-madrid-comte-2026": [
    comtePhoto(
      comte4437.url,
      1600,
      1200,
      "White marble flower sculptures on a painted floor under wooden beams, with a visitor looking at wall pieces.",
    ),
    comtePhoto(
      comte4277.url,
      1200,
      1600,
      "Installation view of Claudia Comte's marble works at Albarrán Bourdais Madrid.",
    ),
    comtePhoto(
      comte4263.url,
      1200,
      1600,
      "A white marble flower on a green and blue painted floor beneath a skylight.",
    ),
    comtePhoto(
      comte4168.url,
      1200,
      1600,
      "Installation view of Claudia Comte's exhibition at Albarrán Bourdais Madrid.",
    ),
  ],
};
/** Lead picture: the current exhibition's installation view when one exists, else the area photo. */
export const albarranLeadPhoto = (v: AlbarranVenue) =>
  v.id === AB_MADRID_ID ? exhibitionPhotos["ab-madrid-comte-2026"]![0]! : albarranPhoto(v);

const same = (text: string) => ({ en: text, es: text });
const hoursLine = (v: AlbarranVenue) => {
  const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  const weekly = v.weekly_hours as Record<string, string[][]>;
  return days
    .map(
      (d) =>
        `${d[0]!.toUpperCase()}${d.slice(1, 3)} ${(weekly[d] ?? []).map((s) => s.join("–")).join(", ") || "closed"}`,
    )
    .join(" · ");
};
export const albarranAddress = (v: AlbarranVenue) =>
  `${v.address.street}, ${v.address.postal_code} ${v.address.city}`;

export const albarranCollections: Collection[] = data.venues.map((v) => ({
  id: v.id,
  museumId: v.id,
  city: v.city_id,
  title: same(v.name),
  subtitle: same("Contemporary art · Self-guided looking visits"),
  description: same(v.description),
  type: "temporary",
  coverageLevel: "discovery",
  themes: v.editorial_theme_tags,
  sourceIds: v.source_ids,
  demo: false,
  dataStatus: "unreviewed",
  image: albarranLeadPhoto(v),
  venue: {
    officialName: v.name,
    venueType: "Gallery",
    address: albarranAddress(v),
    hours: hoursLine(v),
    admission: "",
    admissionNote: "",
    metro: "",
    access: "",
    url: v.official_url,
    checkedAt: v.hours_checked_on,
    visitMinutes: [15, 30],
  },
}));

export const albarranSources: SourceDocument[] = data.sources.map((s) => ({
  id: s.id,
  institution: same(s.source_type === "official_gallery" ? "Albarrán Bourdais" : s.title),
  title: same(s.title),
  kind: "official",
  url: s.url,
  checkedAt: s.checked_on,
  demo: false,
}));

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const cityKey = (s: string) => (["mao", "mahon", "menorca"].includes(norm(s)) ? "mao" : norm(s));
const streetOf = (address: string) => norm(address.split(",").slice(0, 2).join(" "));

/**
 * Upsert both venues. An existing record matches by stable ID, or by city plus street address;
 * a match keeps its links and sources, and its old ID is reported so old links still resolve.
 * Running it again on its own output changes nothing.
 */
export function mergeAlbarranCollections(existing: Collection[]): {
  collections: Collection[];
  legacyIds: Record<string, string>;
} {
  const legacyIds: Record<string, string> = {};
  let rest = existing;
  const merged = albarranCollections.map((fresh) => {
    const v = albarranVenue(fresh.id)!;
    const matches = rest.filter(
      (c) =>
        c.id === fresh.id ||
        (c.venue?.address !== undefined &&
          cityKey(c.city ?? "madrid") === cityKey(v.city_id) &&
          streetOf(c.venue.address) === streetOf(albarranAddress(v))),
    );
    rest = rest.filter((c) => !matches.includes(c));
    for (const m of matches) if (m.id !== fresh.id) legacyIds[m.id] = fresh.id;
    const oldUrl = matches.find((m) => m.venue?.url)?.venue?.url;
    return {
      ...fresh,
      sourceIds: [...new Set([...matches.flatMap((m) => m.sourceIds), ...fresh.sourceIds])],
      venue: { ...fresh.venue!, url: oldUrl ?? fresh.venue!.url },
    };
  });
  return { collections: [...rest, ...merged], legacyIds };
}
