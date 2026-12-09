import { z } from "zod";

import type { MapSearch, RankTab } from "@/components/amuse/museum-map/museum-map-section";

/** Rankings tab, sort and open panels live in the URL so Back returns to the same spot. */
export const mapSearchSchema = z.object({
  rank: z.string().optional(),
  sort: z.string().optional(),
  country: z.string().optional(),
  cat: z.string().optional(),
});

export function toMapSearch(s: z.infer<typeof mapSearchSchema>): MapSearch {
  const rank: RankTab | undefined = s.rank === "cities" || s.rank === "countries" || s.rank === "categories" ? s.rank : undefined;
  return { rank, sort: s.sort === "count" ? "count" : s.sort === "rating" ? "rating" : undefined, country: s.country, cat: s.cat };
}

/** Back-link search: keep only the rankings position. */
export function backSearch(s: MapSearch) {
  const out: { rank?: string; sort?: string } = {};
  if (s.rank) out.rank = s.rank;
  if (s.sort) out.sort = s.sort;
  return out;
}

export function merge(prev: Record<string, unknown>, patch: MapSearch) {
  const next: Record<string, unknown> = { ...prev, ...patch };
  for (const k of Object.keys(next)) if (next[k] === undefined) delete next[k];
  return next;
}
