/**
 * Phase 0 preview state. Lives in this browser only (localStorage "amuse-demo-v2").
 * This is demo state, never a real account or cloud save (docs/DEMO_CONTENT.md).
 */
import { defaultFollowing } from "@/data/demo/friends";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { defaultDraft } from "@/data/survey-config";
import type { Lang, Post, RoutePlan, StopStatus, SurveyDraft, Visit } from "@/domain/types";
import type { ManualMuseum } from "@/data/museum-places";
import { isValidRating } from "@/domain/museum-map";

/** A visit logged from Profile → Log a past visit (no route, stops or duration needed). */
export interface LoggedVisit {
  id: string;
  /** One record per form submission: a double tap or retry never creates a second visit. */
  submissionId: string;
  collectionId: string | null;
  manual: ManualMuseum | null;
  visitedOn: string | null;
  createdAt: string;
  rating: number | null;
  /** Private journal note; never shared unless copied into a caption by the visitor. */
  note: string;
  shared: boolean;
  postId: string | null;
  sample: boolean;
}

export type LogInput = Pick<LoggedVisit, "collectionId" | "manual" | "visitedOn" | "rating" | "note" | "shared">;

const STORAGE_KEY = "amuse-demo-v2";

export interface DemoState {
  v: 2;
  lang: Lang;
  draft: SurveyDraft;
  routes: Record<string, RoutePlan>;
  activeRouteId: string | null;
  savedRouteIds: string[];
  savedArtworkIds: string[];
  visits: Record<string, Visit>;
  posts: Record<string, Post>;
  museumLog: Record<string, LoggedVisit>;
  demoProfile: boolean;
  noticeDismissed: boolean;
  showSampleFeed: boolean;
  /** Sample people the visitor follows (demo only; no social backend). */
  following: string[];
  appreciated: string[];
  flags: { imageMissing: boolean; saveFailure: boolean };
  seq: number;
}

const initialState: DemoState = {
  v: 2,
  lang: "en",
  draft: defaultDraft,
  routes: {},
  activeRouteId: null,
  savedRouteIds: [],
  savedArtworkIds: [],
  visits: {},
  posts: {},
  museumLog: {},
  demoProfile: false,
  noticeDismissed: false,
  showSampleFeed: false,
  following: defaultFollowing,
  appreciated: [],
  flags: { imageMissing: false, saveFailure: false },
  seq: 0,
};

function load(): DemoState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    return parsed.v === 2 ? { ...initialState, ...parsed } : null;
  } catch {
    return null;
  }
}

function persist(state: DemoState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage blocked (private mode etc.): the preview keeps working in memory.
  }
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface DemoStore {
  state: DemoState;
  hydrated: boolean;
  setLang(lang: Lang): void;
  setDraft(patch: Partial<SurveyDraft>): void;
  resetDraft(): void;
  createRoute(plan: Omit<RoutePlan, "id" | "createdAt">): string;
  updateRoute(plan: RoutePlan): void;
  setStopStatus(routeId: string, index: number, status: StopStatus): void;
  startRoute(routeId: string): void;
  /** Remember which stop the visitor is on. */
  setCurrentStop(routeId: string, index: number): void;
  /** Insert a scanned/chosen work right after the current stop; returns its new index. */
  insertStop(
    routeId: string,
    afterIndex: number,
    artworkId: string,
    viewingMinutes: number,
  ): number;
  /** Simulated save; rejects when the "save failure" preview flag is on. */
  saveRoute(routeId: string): Promise<void>;
  toggleSavedArtwork(artworkId: string): void;
  /** Ends the visit and creates an unsaved visit record for review. */
  finishRoute(routeId: string): string;
  saveVisit(visitId: string, patch: { reflection: string; rating: number | null }): Promise<void>;
  createPost(post: Omit<Post, "id" | "createdAt" | "sample">): Promise<string>;
  toggleAppreciate(postId: string): void;
  /** Save (or update) a logged visit; same submissionId returns the existing record. */
  logVisit(submissionId: string, input: LogInput): Promise<string>;
  updateLoggedVisit(id: string, input: LogInput): Promise<void>;
  removeLoggedVisit(id: string): void;
  /** Publish a logged visit to friends; reuses the visit ID. Rejects on simulated failure. */
  publishLoggedVisit(id: string, post: { title: string; caption: string }): Promise<void>;
  loadSampleMap(): void;
  loadSampleJourney(): void;
  setShowSampleFeed(v: boolean): void;
  toggleFollow(personId: string): void;
  reset(): void;
  dismissNotice(): void;
  setFlag(flag: keyof DemoState["flags"], value: boolean): void;
}

const DemoContext = createContext<DemoStore | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(initialState);
  const [hydrated, setHydrated] = useState(false);
  const ref = useRef(state);
  ref.current = state;

  useEffect(() => {
    const stored = load();
    if (stored) setState(stored);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) persist(state);
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.lang = state.lang;
  }, [state.lang]);

  const update = useCallback((fn: (s: DemoState) => DemoState) => {
    setState((s) => {
      const next = fn(s);
      ref.current = next;
      return next;
    });
  }, []);

  const nextId = (prefix: string) => {
    const seq = ref.current.seq + 1;
    update((s) => ({ ...s, seq }));
    return `${prefix}${seq}`;
  };

  const failIfFlagged = () => {
    if (ref.current.flags.saveFailure) throw new Error("simulated save failure");
  };

  const store = useMemo<DemoStore>(
    () => ({
      state,
      hydrated,
      setLang: (lang) => update((s) => ({ ...s, lang, draft: { ...s.draft, lang } })),
      setDraft: (patch) =>
        update((s) => ({ ...s, draft: { ...s.draft, ...patch }, lang: patch.lang ?? s.lang })),
      resetDraft: () => update((s) => ({ ...s, draft: { ...defaultDraft, lang: s.lang } })),
      createRoute: (plan) => {
        const id = nextId("r");
        update((s) => ({
          ...s,
          activeRouteId: id,
          routes: { ...s.routes, [id]: { ...plan, id, createdAt: new Date().toISOString() } },
        }));
        return id;
      },
      updateRoute: (plan) => update((s) => ({ ...s, routes: { ...s.routes, [plan.id]: plan } })),
      setStopStatus: (routeId, index, status) =>
        update((s) => {
          const route = s.routes[routeId];
          if (!route) return s;
          const stops = route.stops.map((st, i) => (i === index ? { ...st, status } : st));
          return {
            ...s,
            routes: {
              ...s.routes,
              [routeId]: {
                ...route,
                stops,
                started: true,
                startedAt: route.startedAt ?? new Date().toISOString(),
              },
            },
          };
        }),
      setCurrentStop: (routeId, index) =>
        update((s) => {
          const route = s.routes[routeId];
          if (!route || route.currentIndex === index) return s;
          return {
            ...s,
            activeRouteId: routeId,
            routes: { ...s.routes, [routeId]: { ...route, currentIndex: index } },
          };
        }),
      insertStop: (routeId, afterIndex, artworkId, viewingMinutes) => {
        const route = ref.current.routes[routeId];
        if (!route) return -1;
        const existing = route.stops.findIndex((st) => st.artworkId === artworkId);
        if (existing >= 0) return existing;
        const at = Math.min(afterIndex + 1, route.stops.length);
        update((s) => {
          const r = s.routes[routeId];
          if (!r) return s;
          const stops = [...r.stops];
          stops.splice(at, 0, { artworkId, viewingMinutes, status: "planned", matchedThemes: [] });
          const breakdown = {
            ...r.breakdown,
            viewing: r.breakdown.viewing + viewingMinutes,
            total: r.breakdown.total + viewingMinutes,
          };
          return { ...s, routes: { ...s.routes, [routeId]: { ...r, stops, breakdown } } };
        });
        return at;
      },
      startRoute: (routeId) =>
        update((s) => {
          const route = s.routes[routeId];
          if (!route) return s;
          return {
            ...s,
            activeRouteId: routeId,
            routes: {
              ...s.routes,
              [routeId]: {
                ...route,
                started: true,
                startedAt: route.startedAt ?? new Date().toISOString(),
              },
            },
          };
        }),
      saveRoute: async (routeId) => {
        await delay(600);
        failIfFlagged();
        update((s) => ({
          ...s,
          demoProfile: true,
          savedRouteIds: s.savedRouteIds.includes(routeId)
            ? s.savedRouteIds
            : [...s.savedRouteIds, routeId],
        }));
      },
      toggleSavedArtwork: (artworkId) =>
        update((s) => ({
          ...s,
          savedArtworkIds: s.savedArtworkIds.includes(artworkId)
            ? s.savedArtworkIds.filter((id) => id !== artworkId)
            : [...s.savedArtworkIds, artworkId],
        })),
      finishRoute: (routeId) => {
        const route = ref.current.routes[routeId];
        const id = nextId("v");
        if (!route) return id;
        const now = new Date();
        const duration = route.startedAt
          ? Math.max(1, Math.round((now.getTime() - new Date(route.startedAt).getTime()) / 60000))
          : null;
        update((s) => ({
          ...s,
          activeRouteId: s.activeRouteId === routeId ? null : s.activeRouteId,
          visits: {
            ...s.visits,
            [id]: {
              id,
              routeId,
              collectionId: route.collectionId,
              stops: route.stops.map((st) => ({ artworkId: st.artworkId, status: st.status })),
              reflection: "",
              rating: null,
              durationMinutes: duration,
              saved: false,
              sample: false,
              finishedAt: now.toISOString(),
            },
          },
        }));
        return id;
      },
      saveVisit: async (visitId, patch) => {
        await delay(500);
        failIfFlagged();
        update((s) => {
          const visit = s.visits[visitId];
          if (!visit) return s;
          return { ...s, visits: { ...s.visits, [visitId]: { ...visit, ...patch, saved: true } } };
        });
      },
      createPost: async (post) => {
        await delay(500);
        failIfFlagged();
        const id = nextId("p");
        update((s) => ({
          ...s,
          posts: {
            ...s.posts,
            [id]: { ...post, id, createdAt: new Date().toISOString(), sample: false },
          },
        }));
        return id;
      },
      logVisit: async (submissionId, input) => {
        const existing = Object.values(ref.current.museumLog).find((l) => l.submissionId === submissionId);
        if (existing) return existing.id;
        if (input.rating !== null && !isValidRating(input.rating)) throw new Error("invalid rating");
        await delay(300);
        const again = Object.values(ref.current.museumLog).find((l) => l.submissionId === submissionId);
        if (again) return again.id;
        const id = nextId("lv");
        update((s) => ({
          ...s,
          demoProfile: true,
          museumLog: {
            ...s.museumLog,
            [id]: { ...input, shared: false, id, submissionId, createdAt: new Date().toISOString(), postId: null, sample: false },
          },
        }));
        return id;
      },
      updateLoggedVisit: async (id, input) => {
        if (input.rating !== null && !isValidRating(input.rating)) throw new Error("invalid rating");
        await delay(200);
        update((s) => {
          const cur = s.museumLog[id];
          if (!cur) return s;
          const posts = { ...s.posts };
          if (!input.shared && cur.postId) delete posts[cur.postId];
          return {
            ...s,
            posts,
            museumLog: { ...s.museumLog, [id]: { ...cur, ...input, postId: input.shared ? cur.postId : null } },
          };
        });
      },
      removeLoggedVisit: (id) =>
        update((s) => {
          const cur = s.museumLog[id];
          if (!cur) return s;
          const museumLog = { ...s.museumLog };
          delete museumLog[id];
          const posts = { ...s.posts };
          if (cur.postId) delete posts[cur.postId];
          return { ...s, museumLog, posts };
        }),
      publishLoggedVisit: async (id, post) => {
        await delay(400);
        failIfFlagged();
        const cur = ref.current.museumLog[id];
        if (!cur) return;
        const postId = cur.postId ?? nextId("p");
        update((s) => {
          const log = s.museumLog[id];
          if (!log) return s;
          return {
            ...s,
            posts: {
              ...s.posts,
              [postId]: {
                id: postId,
                visitId: id,
                title: post.title,
                caption: post.caption,
                coverArtworkId: null,
                showDuration: false,
                showWorks: false,
                audience: "followers",
                createdAt: s.posts[postId]?.createdAt ?? new Date().toISOString(),
                sample: log.sample,
              },
            },
            museumLog: { ...s.museumLog, [id]: { ...log, shared: true, postId } },
          };
        });
      },
      loadSampleMap: () =>
        update((s) => {
          const mk = (id: string, collectionId: string | null, manual: ManualMuseum | null, rating: number | null, visitedOn: string | null, shared = false): LoggedVisit => ({
            id, submissionId: id, collectionId, manual, rating, visitedOn, shared, note: "", createdAt: "2026-12-01T10:00:00.000Z", postId: shared ? `${id}-post` : null, sample: true,
          });
          const sample = [
            mk("sm-1", "mad-2058", null, 10, "2026-03-14"),
            mk("sm-2", "mad-2058", null, 9, "2026-10-02", true),
            mk("sm-3", "madrid-reina-sofia", null, 9, null, true),
            mk("sm-4", "mad-2050", null, 8, "2025-11-20"),
            mk("sm-5", null, { name: "Louvre", city: "Paris", countryCode: "FR", category: "art" }, 9, "2024-06-01", true),
            mk("sm-6", null, { name: "Tate Modern", city: "London", countryCode: "GB", category: "art" }, null, null),
            mk("sm-7", null, { name: "Museum of Modern Art", city: "New York", countryCode: "US", category: "art" }, 8, "2023-09-09"),
          ];
          const posts = { ...s.posts };
          for (const l of sample) {
            if (!l.postId) continue;
            posts[l.postId] = {
              id: l.postId, visitId: l.id, title: l.id === "sm-5" ? "Louvre, finally" : "Sample: a morning in Madrid",
              caption: "Sample post shared with friends.", coverArtworkId: null, showDuration: false, showWorks: false,
              audience: "followers", createdAt: l.visitedOn ? `${l.visitedOn}T18:00:00.000Z` : l.createdAt, sample: true,
            };
          }
          return { ...s, demoProfile: true, posts, museumLog: { ...s.museumLog, ...Object.fromEntries(sample.map((l) => [l.id, l])) } };
        }),
      toggleAppreciate: (postId) =>
        update((s) => ({
          ...s,
          appreciated: s.appreciated.includes(postId)
            ? s.appreciated.filter((id) => id !== postId)
            : [...s.appreciated, postId],
        })),
      loadSampleJourney: () =>
        update((s) => ({
          ...s,
          visits: {
            ...s.visits,
            "sample-1": {
              id: "sample-1",
              routeId: null,
              collectionId: "mad-2058",
              stops: [
                { artworkId: "mad-2058:las-meninas", status: "visited" },
                { artworkId: "mad-2058:family-charles", status: "visited" },
                { artworkId: "mad-2058:naked-maja", status: "skipped" },
                { artworkId: "mad-2058:three-graces", status: "visited" },
                { artworkId: "mad-2058:third-of-may", status: "planned" },
              ],
              reflection:
                s.lang === "es"
                  ? "Visita de muestra: me quedé mucho tiempo con las miradas de Las Meninas."
                  : "Sample visit: I stayed longest with the gazes in Las Meninas.",
              rating: 8,
              durationMinutes: 48,
              saved: true,
              sample: true,
              finishedAt: "2026-11-28T12:00:00.000Z",
            },
          },
        })),
      setShowSampleFeed: (v) => update((s) => ({ ...s, showSampleFeed: v })),
      toggleFollow: (id) =>
        update((s) => ({
          ...s,
          following: s.following.includes(id)
            ? s.following.filter((x) => x !== id)
            : [...s.following, id],
        })),
      reset: () => {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }
        update((s) => ({
          ...initialState,
          lang: s.lang,
          draft: { ...defaultDraft, lang: s.lang },
        }));
      },
      dismissNotice: () => update((s) => ({ ...s, noticeDismissed: true })),
      setFlag: (flag, value) => update((s) => ({ ...s, flags: { ...s.flags, [flag]: value } })),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state, hydrated, update],
  );

  return <DemoContext.Provider value={store}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoStore {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
