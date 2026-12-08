/**
 * Deterministic route rules (docs/PRD.md §5, docs/ARCHITECTURE.md §5).
 * Software owns ordering and arithmetic; nothing here is model output.
 *
 * Two catalogue modes:
 * - "graph": checked room connections, so walking minutes are summed along known edges.
 * - "stop-list": no verified connections; stops are ordered by floor/room and walking time is
 *   excluded (reported as unknown), never invented (DESIGN_SYSTEM §8.5).
 */
import type {
  Artwork,
  Pace,
  PlanResult,
  Preferences,
  PreferenceIssue,
  RoomEdge,
  RoutePlan,
  RouteStop,
  TimeBreakdown,
  TimingRules,
} from "./types";

export interface RouteCatalogue {
  collectionId: string;
  startRoomId: string;
  artworks: Artwork[];
  edges: RoomEdge[];
  mode: "graph" | "stop-list";
  /** Optional per-venue cap override (PRD F04 default UI supports 1–8 stops). */
  maxStopsByPace?: Record<Pace, number>;
}

/** Explicit stop lists used when the visitor picks "surprise me" (DEMO_CONTENT.md). */
export type SamplePlans = Partial<Record<`${Pace}-${number}`, string[]>>;

type Graph = Map<string, { to: string; minutes: number }[]>;

export function buildGraph(edges: RoomEdge[]): Graph {
  const graph: Graph = new Map();
  const add = (from: string, to: string, minutes: number) => {
    const list = graph.get(from) ?? [];
    list.push({ to, minutes });
    graph.set(from, list);
  };
  for (const e of edges) {
    add(e.from, e.to, e.minutes);
    if (e.bidirectional) add(e.to, e.from, e.minutes);
  }
  return graph;
}

/** Shortest known walking minutes between rooms, or null when not connected. */
export function shortestMinutes(graph: Graph, from: string, to: string): number | null {
  if (from === to) return 0;
  const dist = new Map<string, number>([[from, 0]]);
  const done = new Set<string>();
  while (true) {
    let current: string | null = null;
    let best = Infinity;
    for (const [room, d] of dist) {
      if (!done.has(room) && d < best) {
        best = d;
        current = room;
      }
    }
    if (current === null) return null;
    if (current === to) return best;
    done.add(current);
    for (const { to: next, minutes } of graph.get(current) ?? []) {
      const nd = best + minutes;
      if (nd < (dist.get(next) ?? Infinity)) dist.set(next, nd);
    }
  }
}

/** Walking minutes between two places for this catalogue: 0 (unknown) in stop-list mode. */
function travel(
  graph: Graph,
  cat: Pick<RouteCatalogue, "mode">,
  from: string | null,
  to: string | null,
) {
  if (cat.mode === "stop-list") return 0;
  if (!from || !to) return null;
  return shortestMinutes(graph, from, to);
}

/** Walking minutes for each leg: start → stop 1 → stop 2 … (null if any leg is disconnected). */
export function legMinutes(graph: Graph, startRoomId: string, roomIds: string[]): number[] | null {
  const legs: number[] = [];
  let from = startRoomId;
  for (const room of roomIds) {
    const m = shortestMinutes(graph, from, room);
    if (m === null) return null;
    legs.push(m);
    from = room;
  }
  return legs;
}

export function computeBreakdown(
  graph: Graph,
  startRoomId: string,
  roomIds: string[],
  viewingMinutes: number[],
  bufferMinutes: number,
): TimeBreakdown | null {
  const legs = legMinutes(graph, startRoomId, roomIds);
  if (!legs) return null;
  const viewing = viewingMinutes.reduce((a, b) => a + b, 0);
  const walking = legs.reduce((a, b) => a + b, 0);
  return {
    viewing,
    walking,
    buffer: bufferMinutes,
    total: viewing + walking + bufferMinutes,
    walkingKnown: true,
  };
}

function breakdownFor(
  graph: Graph,
  cat: RouteCatalogue,
  startRoomId: string,
  works: Artwork[],
  viewing: number[],
  buffer: number,
): TimeBreakdown | null {
  if (cat.mode === "stop-list") {
    const v = viewing.reduce((a, b) => a + b, 0);
    return { viewing: v, walking: 0, buffer, total: v + buffer, walkingKnown: false };
  }
  if (works.some((w) => !w.roomId)) return null;
  return computeBreakdown(
    graph,
    startRoomId,
    works.map((w) => w.roomId as string),
    viewing,
    buffer,
  );
}

/** Viewing minutes for one work at a pace: its balanced estimate scaled, at least 2. */
export function viewingMinutes(artwork: Artwork, rules: TimingRules, pace: Pace): number {
  return Math.max(2, Math.round(artwork.baseMinutes * rules.paceFactor[pace]));
}

export function isRouteEligible(
  artwork: Artwork,
  graph: Graph,
  cat: Pick<RouteCatalogue, "mode" | "startRoomId">,
): boolean {
  if (artwork.displayStatus === "unavailable") return false;
  if (cat.mode === "stop-list") return true;
  if (!artwork.roomId) return false;
  if (artwork.displayStatus !== "verified-displayed" && artwork.displayStatus !== "simulated") {
    return false;
  }
  return shortestMinutes(graph, cat.startRoomId, artwork.roomId) !== null;
}

const tieBreak = (a: Artwork, b: Artwork) =>
  (a.sortKey ?? "").localeCompare(b.sortKey ?? "") || a.id.localeCompare(b.id);

/** Nearest-next ordering from the start room; in stop-list mode, floor/room order. */
export function orderStops(
  graph: Graph,
  cat: Pick<RouteCatalogue, "mode" | "startRoomId">,
  artworks: Artwork[],
): Artwork[] {
  const remaining = [...artworks].sort(tieBreak);
  if (cat.mode === "stop-list") return remaining;
  const ordered: Artwork[] = [];
  let from = cat.startRoomId;
  while (remaining.length) {
    let bestIdx = 0;
    let bestMin = Infinity;
    remaining.forEach((a, i) => {
      const m = shortestMinutes(graph, from, a.roomId as string) ?? Infinity;
      if (m < bestMin) {
        bestMin = m;
        bestIdx = i;
      }
    });
    const [next] = remaining.splice(bestIdx, 1);
    if (!next) break;
    ordered.push(next);
    from = next.roomId as string;
  }
  return ordered;
}

export function validatePreferences(p: Preferences): PreferenceIssue[] {
  const issues: PreferenceIssue[] = [];
  if (!Number.isFinite(p.minutes) || p.minutes <= 0 || !Number.isInteger(p.minutes)) {
    issues.push("minutes");
  }
  if (!p.surpriseMe && p.interests.length === 0) issues.push("interests");
  return issues;
}

function matchedThemes(artwork: Artwork, interests: string[]): string[] {
  return artwork.themes.filter((t) => interests.includes(t));
}

function evaluate(
  graph: Graph,
  catalogue: RouteCatalogue,
  rules: TimingRules,
  pace: Pace,
  artworks: Artwork[],
): { ordered: Artwork[]; breakdown: TimeBreakdown } | null {
  const ordered = orderStops(graph, catalogue, artworks);
  const viewing = ordered.map((a) => viewingMinutes(a, rules, pace));
  const breakdown = breakdownFor(
    graph,
    catalogue,
    catalogue.startRoomId,
    ordered,
    viewing,
    rules.bufferMinutes,
  );
  return breakdown ? { ordered, breakdown } : null;
}

/** Smallest budget that fits a single eligible work plus travel and buffer. */
export function minimumMinutes(
  catalogue: RouteCatalogue,
  rules: TimingRules,
  pace: Pace,
): number | null {
  const graph = buildGraph(catalogue.edges);
  let min: number | null = null;
  for (const a of catalogue.artworks) {
    if (!isRouteEligible(a, graph, catalogue)) continue;
    const walk = travel(graph, catalogue, catalogue.startRoomId, a.roomId) ?? Infinity;
    const total = walk + viewingMinutes(a, rules, pace) + rules.bufferMinutes;
    if (min === null || total < min) min = total;
  }
  return min;
}

export function planRoute(
  prefs: Preferences,
  catalogue: RouteCatalogue,
  rules: TimingRules,
  samplePlans: SamplePlans = {},
): PlanResult {
  const issues = validatePreferences(prefs);
  if (issues.length) return { ok: false, reason: "invalid", issues };

  const graph = buildGraph(catalogue.edges);
  const eligible = catalogue.artworks.filter((a) => isRouteEligible(a, graph, catalogue));
  const minimum = minimumMinutes(catalogue, rules, prefs.pace);
  if (minimum === null) return { ok: false, reason: "no-match" };
  if (prefs.minutes < minimum) return { ok: false, reason: "no-fit", minimumMinutes: minimum };

  const useInterests = prefs.interests.length > 0;
  const maxStops = (catalogue.maxStopsByPace ?? rules.maxStopsByPace)[prefs.pace];
  const base = {
    collectionId: catalogue.collectionId,
    preferences: prefs,
    startRoomId: catalogue.startRoomId,
    availableMinutes: prefs.minutes,
    started: false,
    startedAt: null,
    shortenedTo: null,
  } as const;

  // 1. Declared sample plan for "surprise me" at a matching pace/time.
  const sampleIds = !useInterests ? samplePlans[`${prefs.pace}-${prefs.minutes}`] : undefined;
  if (sampleIds) {
    const works = sampleIds
      .map((id) => eligible.find((a) => a.id === id))
      .filter((a): a is Artwork => Boolean(a));
    const result =
      works.length === sampleIds.length && evaluate(graph, catalogue, rules, prefs.pace, works);
    if (result && result.breakdown.total <= prefs.minutes) {
      return {
        ok: true,
        plan: { ...base, selection: "sample-plan", ...toPlanParts(result, prefs, rules) },
      };
    }
  }

  // 2. Deterministic matching: rank by interest overlap, add while the budget holds.
  // With no interests, interleave rooms so a "surprise me" visit spans the collection.
  // Priority works (favourite artist / AI ranking) come first, then interest overlap.
  const priority = new Map((prefs.priorityIds ?? []).map((id, i) => [id, i]));
  const rankOf = (a: Artwork) => priority.get(a.id) ?? Infinity;
  const ranked = eligible
    .map((a) => ({
      a,
      score: useInterests ? matchedThemes(a, prefs.interests).length : 1,
      prio: rankOf(a),
    }))
    .filter((x) => x.score > 0 || x.prio !== Infinity)
    .sort((x, y) => x.prio - y.prio || y.score - x.score || tieBreak(x.a, y.a));
  if (!ranked.length) return { ok: false, reason: "no-match" };
  const works = ranked.map((r) => r.a);
  const prioritised = works.filter((a) => priority.has(a.id));
  const rest = works.filter((a) => !priority.has(a.id));
  const candidates =
    useInterests || prioritised.length ? [...prioritised, ...rest] : spread(works, maxStops);

  const chosen: Artwork[] = [];
  let best: { ordered: Artwork[]; breakdown: TimeBreakdown } | null = null;
  for (const art of candidates) {
    if (chosen.length >= maxStops) break;
    const trial = evaluate(graph, catalogue, rules, prefs.pace, [...chosen, art]);
    if (trial && trial.breakdown.total <= prefs.minutes) {
      chosen.push(art);
      best = trial;
    }
  }
  if (!best) return { ok: false, reason: "no-fit", minimumMinutes: minimum };
  return {
    ok: true,
    plan: { ...base, selection: "fixture-match", ...toPlanParts(best, prefs, rules) },
  };
}

/** Pick evenly across the ordered list so open-ended visits are varied, not the first N. */
function spread(list: Artwork[], n: number): Artwork[] {
  if (list.length <= n) return list;
  const step = list.length / n;
  const picked = Array.from({ length: n }, (_, i) => list[Math.floor(i * step)]!);
  return [...picked, ...list.filter((a) => !picked.includes(a))];
}

function toPlanParts(
  result: { ordered: Artwork[]; breakdown: TimeBreakdown },
  prefs: Preferences,
  rules: TimingRules,
): { stops: RouteStop[]; breakdown: TimeBreakdown } {
  return {
    breakdown: result.breakdown,
    stops: result.ordered.map((a) => ({
      artworkId: a.id,
      viewingMinutes: viewingMinutes(a, rules, prefs.pace),
      status: "planned",
      matchedThemes: matchedThemes(a, prefs.interests),
    })),
  };
}

/** Recalculate a plan's breakdown from its current stops (after replace/shorten). */
export function recalculate(
  plan: Pick<RoutePlan, "stops" | "startRoomId">,
  catalogue: RouteCatalogue,
  rules: TimingRules,
): TimeBreakdown | null {
  const graph = buildGraph(catalogue.edges);
  const works: Artwork[] = [];
  for (const s of plan.stops) {
    const art = catalogue.artworks.find((a) => a.id === s.artworkId);
    if (!art) return null;
    works.push(art);
  }
  return breakdownFor(
    graph,
    catalogue,
    plan.startRoomId,
    works,
    plan.stops.map((s) => s.viewingMinutes),
    rules.bufferMinutes,
  );
}

export type ReplaceResult =
  | { ok: true; plan: RoutePlan; replacementId: string }
  | { ok: false; reason: "no-substitute" | "over-budget" | "not-replaceable" };

/** Swap one unvisited stop, preferring the same room so timing is preserved. */
export function replaceStop(
  plan: RoutePlan,
  stopIndex: number,
  catalogue: RouteCatalogue,
  rules: TimingRules,
): ReplaceResult {
  const stop = plan.stops[stopIndex];
  if (!stop || stop.status !== "planned") return { ok: false, reason: "not-replaceable" };
  const graph = buildGraph(catalogue.edges);
  const current = catalogue.artworks.find((a) => a.id === stop.artworkId);
  const inPlan = new Set(plan.stops.map((s) => s.artworkId));
  const interests = plan.preferences.interests;
  const candidates = catalogue.artworks
    .filter((a) => !inPlan.has(a.id) && isRouteEligible(a, graph, catalogue))
    .sort((x, y) => {
      const room = (a: Artwork) => (a.roomId && a.roomId === current?.roomId ? 0 : 1);
      return (
        room(x) - room(y) ||
        matchedThemes(y, interests).length - matchedThemes(x, interests).length ||
        tieBreak(x, y)
      );
    });
  if (!candidates.length) return { ok: false, reason: "no-substitute" };

  for (const candidate of candidates) {
    const stops = plan.stops.map((s, i) =>
      i === stopIndex
        ? {
            ...s,
            artworkId: candidate.id,
            viewingMinutes: viewingMinutes(candidate, rules, plan.preferences.pace),
            matchedThemes: matchedThemes(candidate, interests),
          }
        : s,
    );
    // Keep the visit in room order after a swap when there is no room graph.
    const ordered = catalogue.mode === "stop-list" ? reorderPlanned(stops, catalogue) : stops;
    const breakdown = recalculate(
      { stops: ordered, startRoomId: plan.startRoomId },
      catalogue,
      rules,
    );
    if (breakdown && breakdown.total <= plan.availableMinutes) {
      return {
        ok: true,
        plan: { ...plan, stops: ordered, breakdown },
        replacementId: candidate.id,
      };
    }
  }
  return { ok: false, reason: "over-budget" };
}

function reorderPlanned(stops: RouteStop[], catalogue: RouteCatalogue): RouteStop[] {
  const key = (s: RouteStop) => catalogue.artworks.find((a) => a.id === s.artworkId)?.sortKey ?? "";
  const done = stops.filter((s) => s.status !== "planned");
  const ahead = stops
    .filter((s) => s.status === "planned")
    .sort((a, b) => key(a).localeCompare(key(b)));
  return [...done, ...ahead];
}

/** Walking + viewing for the planned stops still ahead, from a known room (no buffer). */
export function remainingEstimate(
  plan: RoutePlan,
  fromRoomId: string,
  catalogue: RouteCatalogue,
): { walking: number; viewing: number; total: number } | null {
  const graph = buildGraph(catalogue.edges);
  const ahead = plan.stops.filter((s) => s.status === "planned");
  let walking = 0;
  let from: string | null = fromRoomId;
  for (const s of ahead) {
    const room = catalogue.artworks.find((a) => a.id === s.artworkId)?.roomId ?? null;
    const m = travel(graph, catalogue, from, room);
    if (m === null) return null;
    walking += m;
    from = room;
  }
  const viewing = ahead.reduce((a, s) => a + s.viewingMinutes, 0);
  return { walking, viewing, total: walking + viewing };
}

export type ShortenResult =
  | { ok: true; plan: RoutePlan; removed: string[] }
  | { ok: false; reason: "nothing-fits" | "invalid" };

/**
 * Keep completed/skipped stops; keep planned stops in order while walking + viewing from the
 * current room fit the remaining minutes. Never adds new stops or invents connections.
 */
export function shortenRemaining(
  plan: RoutePlan,
  remainingMinutes: number,
  fromRoomId: string,
  catalogue: RouteCatalogue,
  rules: TimingRules,
): ShortenResult {
  if (!Number.isInteger(remainingMinutes) || remainingMinutes <= 0) {
    return { ok: false, reason: "invalid" };
  }
  const graph = buildGraph(catalogue.edges);
  const roomOf = (id: string) => catalogue.artworks.find((a) => a.id === id)?.roomId ?? null;
  let used = 0;
  let from: string | null = fromRoomId;
  const keep = new Set<number>();
  const removed: string[] = [];
  let stillFitting = true;
  plan.stops.forEach((s, i) => {
    if (s.status !== "planned") {
      keep.add(i);
      return;
    }
    const room = roomOf(s.artworkId);
    const walk = travel(graph, catalogue, from, room);
    if (stillFitting && walk !== null && used + walk + s.viewingMinutes <= remainingMinutes) {
      used += walk + s.viewingMinutes;
      from = room ?? from;
      keep.add(i);
    } else {
      stillFitting = false;
      removed.push(s.artworkId);
    }
  });
  const keptPlanned = plan.stops.filter((s, i) => keep.has(i) && s.status === "planned");
  if (!keptPlanned.length) return { ok: false, reason: "nothing-fits" };
  const stops = plan.stops.filter((_, i) => keep.has(i));
  const breakdown = recalculate({ stops, startRoomId: plan.startRoomId }, catalogue, rules);
  if (!breakdown) return { ok: false, reason: "invalid" };
  return { ok: true, plan: { ...plan, stops, breakdown, shortenedTo: remainingMinutes }, removed };
}
