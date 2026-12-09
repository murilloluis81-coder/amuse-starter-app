/** Turns catalogue venues and manual entries into Museum map places (stable keys). */
import { allCollections, getCollection } from "@/data/catalogue";
import { manualMuseumKey, normalizeName, type MuseumCategory, type MuseumPlace } from "@/domain/museum-map";
import type { Collection, Lang } from "@/domain/types";

const CITY_NAMES: Record<string, string> = { madrid: "Madrid", mao: "Maó" };

export function categoryOf(c: Collection): MuseumCategory {
  const t = `${c.title.en} ${c.venue?.venueType ?? ""}`.toLowerCase();
  if (/natural sciences|natural history|zoolog|entomolog|palaeont|botan|geolog|mineral/.test(t)) return "natural-history";
  if (/science|technolog|computing|optics|astronom|telecom|railway|train|metro|bus museum|aero|naval/.test(t)) return "science";
  if (/archaeolog|history|histor|army|guard|ethnolog|anthropolog|bullfight|football|cathedral|palace|house museum|traditions/.test(t)) return "history";
  if (/decorative|design|architect|costume|romantic/.test(t)) return "design";
  return "art";
}

export function placeFromCollection(c: Collection, lang: Lang): MuseumPlace {
  return {
    key: c.id,
    name: c.title[lang] || c.title.en,
    city: CITY_NAMES[c.city ?? "madrid"] ?? c.city ?? "Madrid",
    countryCode: "ES",
    category: categoryOf(c),
    collectionId: c.id,
  };
}

export interface ManualMuseum {
  name: string;
  city: string;
  countryCode: string;
  category: MuseumCategory;
}

/** A manual entry whose name and city match a catalogue venue joins that museum. */
export function placeFromManual(m: ManualMuseum, lang: Lang): MuseumPlace {
  if (m.countryCode.toUpperCase() === "ES") {
    const n = normalizeName(m.name);
    const hit = allCollections.find(
      (c) =>
        (normalizeName(c.title.en) === n || normalizeName(c.title.es) === n) &&
        normalizeName(CITY_NAMES[c.city ?? "madrid"] ?? "") === normalizeName(m.city),
    );
    if (hit) return placeFromCollection(hit, lang);
  }
  return { key: manualMuseumKey(m.name, m.city, m.countryCode), name: m.name.trim(), city: m.city.trim(), countryCode: m.countryCode.toUpperCase(), category: m.category, collectionId: null };
}

export function resolvePlace(ref: { collectionId: string | null; manual: ManualMuseum | null }, lang: Lang): MuseumPlace | null {
  if (ref.collectionId) {
    const c = getCollection(ref.collectionId);
    if (c) return placeFromCollection(c, lang);
  }
  return ref.manual ? placeFromManual(ref.manual, lang) : null;
}

/** Catalogue search by name or city, for the Log a past visit form. */
export function searchCatalogue(q: string, lang: Lang, limit = 8): MuseumPlace[] {
  const n = normalizeName(q);
  if (n.length < 2) return [];
  return allCollections
    .map((c) => placeFromCollection(c, lang))
    .filter((p) => normalizeName(`${p.name} ${p.city}`).includes(n))
    .slice(0, limit);
}
