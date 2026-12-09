/**
 * Museum map rules: who may see which visits, museum/city/country identity, and rankings.
 * One module so the Profile map, rankings, country picker and city view always agree.
 * Order is fixed: pick the visits the viewer may see first, then aggregate only those.
 */

export const MUSEUM_CATEGORIES = ["art", "history", "science", "natural-history", "design", "other"] as const;
export type MuseumCategory = (typeof MUSEUM_CATEGORIES)[number];

export interface MuseumPlace {
  /** Stable identity: catalogue collection ID, or a manual key built from country, city and name. */
  key: string;
  name: string;
  city: string;
  countryCode: string;
  category: MuseumCategory;
  /** Catalogue collection when the museum has an amuse page. */
  collectionId: string | null;
}

export interface MapVisit {
  id: string;
  museum: MuseumPlace;
  /** Visit day (YYYY-MM-DD) or null when the visitor can't remember it. */
  visitedOn: string | null;
  createdAt: string;
  /** Integer 1–10 or null (unrated). */
  rating: number | null;
  /** Shared with approved friends. */
  shared: boolean;
  source: "guided" | "manual";
  sample: boolean;
}

export interface SharedPostSummary {
  id: string;
  visitId: string;
  museumKey: string;
  title: string;
  caption: string;
  createdAt: string;
}

export type Viewer = "owner" | "friend";

export const isValidRating = (r: unknown): r is number =>
  typeof r === "number" && Number.isInteger(r) && r >= 1 && r <= 10;

/** Lower-case, accents removed, spaces collapsed — for matching names and cities. */
export function normalizeName(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const CITY_ALIASES: Record<string, string> = { mahon: "mao", "mao": "mao", "new york city": "new york", nyc: "new york" };

export function citySlug(city: string): string {
  const n = normalizeName(city);
  return (CITY_ALIASES[n] ?? n).replace(/ /g, "-");
}

/** City identity: the country code separates cities with the same name. */
export const cityKey = (m: Pick<MuseumPlace, "city" | "countryCode">) =>
  `${m.countryCode.toUpperCase()}:${citySlug(m.city)}`;

export const manualMuseumKey = (name: string, city: string, countryCode: string) =>
  `manual:${countryCode.toUpperCase()}:${citySlug(city)}:${normalizeName(name).replace(/ /g, "-")}`;

/** Visits the viewer may see. Friends see only shared visits. */
export function eligibleVisits(visits: MapVisit[], viewer: Viewer): MapVisit[] {
  return viewer === "owner" ? visits : visits.filter((v) => v.shared);
}

export function eligiblePosts(posts: SharedPostSummary[], visible: MapVisit[]): SharedPostSummary[] {
  const ids = new Set(visible.map((v) => v.id));
  return posts.filter((p) => ids.has(p.visitId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

const mean = (xs: number[]) => (xs.length === 0 ? null : xs.reduce((a, b) => a + b, 0) / xs.length);

export interface MuseumScore {
  museum: MuseumPlace;
  visits: MapVisit[];
  ratedVisits: number;
  /** Full-precision average of rated visits; null when none are rated. */
  score: number | null;
}

export function museumScores(visits: MapVisit[]): MuseumScore[] {
  const map = new Map<string, MapVisit[]>();
  for (const v of visits) map.set(v.museum.key, [...(map.get(v.museum.key) ?? []), v]);
  return [...map.values()].map((vs) => {
    const rated = vs.map((v) => v.rating).filter(isValidRating);
    return { museum: vs[0]!.museum, visits: vs, ratedVisits: rated.length, score: mean(rated) };
  });
}

export interface GroupScore {
  key: string;
  label: string;
  museums: MuseumScore[];
  museumCount: number;
  /** Average of museum scores, each rated museum once; null when the group is unrated. */
  score: number | null;
}

export type GroupBy = "category" | "city" | "country";

export function groupKey(m: MuseumPlace, by: GroupBy): string {
  if (by === "category") return m.category;
  if (by === "city") return cityKey(m);
  return m.countryCode.toUpperCase();
}

export function groupScores(visits: MapVisit[], by: GroupBy, label: (key: string, sample: MuseumPlace) => string): GroupScore[] {
  const groups = new Map<string, MuseumScore[]>();
  for (const ms of museumScores(visits)) {
    const k = groupKey(ms.museum, by);
    groups.set(k, [...(groups.get(k) ?? []), ms]);
  }
  return [...groups.entries()].map(([key, museums]) => ({
    key,
    label: label(key, museums[0]!.museum),
    museums: sortMuseums(museums),
    museumCount: museums.length,
    score: mean(museums.map((m) => m.score).filter((s): s is number => s !== null)),
  }));
}

export type SortBy = "rating" | "count";

const byScoreThenName = <T extends { score: number | null }>(a: T, b: T, name: (x: T) => string) => {
  if (a.score === null && b.score !== null) return 1;
  if (b.score === null && a.score !== null) return -1;
  if (a.score !== null && b.score !== null && a.score !== b.score) return b.score - a.score;
  return name(a).localeCompare(name(b));
};

export function sortGroups(groups: GroupScore[], sort: SortBy): GroupScore[] {
  return [...groups].sort((a, b) => {
    if (sort === "count" && a.museumCount !== b.museumCount) return b.museumCount - a.museumCount;
    return byScoreThenName(a, b, (g) => g.label);
  });
}

export function sortMuseums(ms: MuseumScore[]): MuseumScore[] {
  return [...ms].sort((a, b) => byScoreThenName(a, b, (m) => m.museum.name));
}

/** Display only: one decimal. Calculations keep full precision. */
export const formatScore = (s: number | null) => (s === null ? null : (Math.round(s * 10) / 10).toFixed(1));

export function summary(visits: MapVisit[]) {
  const ms = museumScores(visits);
  return {
    museums: ms.length,
    cities: new Set(ms.map((m) => cityKey(m.museum))).size,
    countries: new Set(ms.map((m) => m.museum.countryCode.toUpperCase())).size,
  };
}

/** One entry per country with at least one eligible visit, and its visited cities. */
export function countriesWithCities(visits: MapVisit[]) {
  const out = new Map<string, { code: string; museumCount: number; cities: Map<string, { key: string; name: string; slug: string }> }>();
  for (const ms of museumScores(visits)) {
    const code = ms.museum.countryCode.toUpperCase();
    const entry = out.get(code) ?? { code, museumCount: 0, cities: new Map() };
    entry.museumCount += 1;
    const k = cityKey(ms.museum);
    if (!entry.cities.has(k)) entry.cities.set(k, { key: k, name: ms.museum.city, slug: citySlug(ms.museum.city) });
    out.set(code, entry);
  }
  return [...out.values()].map((c) => ({ ...c, cities: [...c.cities.values()] }));
}

/** Museums in one city, ranked. */
export function cityView(visits: MapVisit[], countryCode: string, slug: string) {
  const inCity = visits.filter((v) => v.museum.countryCode.toUpperCase() === countryCode.toUpperCase() && citySlug(v.museum.city) === slug);
  const museums = sortMuseums(museumScores(inCity));
  return {
    visits: inCity,
    museums,
    cityName: museums[0]?.museum.city ?? null,
    score: mean(museums.map((m) => m.score).filter((s): s is number => s !== null)),
  };
}
