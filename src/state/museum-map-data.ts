/** Builds Museum map inputs for a profile: the owner's own records, or a sample friend's shared ones. */
import { friendVisits } from "@/data/demo/friend-visits";
import { resolvePlace } from "@/data/museum-places";
import { eligiblePosts, eligibleVisits, type MapVisit, type SharedPostSummary, type Viewer } from "@/domain/museum-map";
import type { Lang } from "@/domain/types";
import type { DemoState } from "@/state/demo-store";

export interface ProfileMapData {
  viewer: Viewer;
  visits: MapVisit[];
  posts: SharedPostSummary[];
}

export function ownerMapData(state: DemoState, lang: Lang): ProfileMapData {
  const visits: MapVisit[] = [];
  const posts = Object.values(state.posts);
  const sharedPost = (visitId: string) => posts.find((p) => p.visitId === visitId && p.audience !== "only-me");
  for (const v of Object.values(state.visits)) {
    if (!v.saved) continue;
    const museum = resolvePlace({ collectionId: v.collectionId, manual: null }, lang);
    if (!museum) continue;
    visits.push({
      id: v.id, museum, rating: v.rating, visitedOn: v.finishedAt.slice(0, 10), createdAt: v.finishedAt,
      shared: Boolean(sharedPost(v.id)), source: "guided", sample: v.sample,
    });
  }
  for (const l of Object.values(state.museumLog)) {
    const museum = resolvePlace(l, lang);
    if (!museum) continue;
    visits.push({ id: l.id, museum, rating: l.rating, visitedOn: l.visitedOn, createdAt: l.createdAt, shared: l.shared, source: "manual", sample: l.sample });
  }
  const byId = new Map(visits.map((v) => [v.id, v]));
  const summaries: SharedPostSummary[] = posts
    .filter((p) => p.audience !== "only-me" && byId.has(p.visitId))
    .map((p) => ({ id: p.id, visitId: p.visitId, museumKey: byId.get(p.visitId)!.museum.key, title: p.title, caption: p.caption, createdAt: p.createdAt }));
  return { viewer: "owner", visits, posts: summaries };
}

/** Friend view: only visits the sample person shared, then posts tied to those visits. */
export function friendMapData(personId: string, lang: Lang): ProfileMapData {
  const all: MapVisit[] = [];
  const posts: SharedPostSummary[] = [];
  for (const f of friendVisits[personId] ?? []) {
    const museum = resolvePlace(f, lang);
    if (!museum) continue;
    all.push({ id: f.id, museum, rating: f.rating, visitedOn: f.visitedOn, createdAt: f.visitedOn ?? "2026-01-01", shared: f.shared, source: "manual", sample: true });
    if (f.post) posts.push({ id: `${f.id}-post`, visitId: f.id, museumKey: museum.key, ...f.post });
  }
  const visits = eligibleVisits(all, "friend");
  return { viewer: "friend", visits, posts: eligiblePosts(posts, visits) };
}
