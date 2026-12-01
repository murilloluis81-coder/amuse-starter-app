/**
 * Phase 0 preview state. Lives in this browser only (localStorage "amuse-demo-v1").
 * This is demo state, never a real account or cloud save (docs/DEMO_CONTENT.md).
 */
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

import { DEMO_COLLECTION_ID } from "@/data/demo/collection";
import { defaultPreferences } from "@/data/quiz-config";
import type { Lang, Preferences, RoutePlan, StopStatus, Visit } from "@/domain/types";

const STORAGE_KEY = "amuse-demo-v1";

export interface DemoState {
  v: 1;
  lang: Lang;
  draft: Preferences;
  routes: Record<string, RoutePlan>;
  activeRouteId: string | null;
  savedRouteIds: string[];
  visits: Record<string, Visit>;
  demoProfile: boolean;
  noticeDismissed: boolean;
  flags: { imageMissing: boolean; saveFailure: boolean };
  seq: number;
}

const initialState: DemoState = {
  v: 1,
  lang: "en",
  draft: defaultPreferences,
  routes: {},
  activeRouteId: null,
  savedRouteIds: [],
  visits: {},
  demoProfile: false,
  noticeDismissed: false,
  flags: { imageMissing: false, saveFailure: false },
  seq: 0,
};

function load(): DemoState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    return parsed.v === 1 ? { ...initialState, ...parsed } : null;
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

export interface DemoStore {
  state: DemoState;
  hydrated: boolean;
  setLang(lang: Lang): void;
  setDraft(patch: Partial<Preferences>): void;
  createRoute(plan: Omit<RoutePlan, "id" | "createdAt">): string;
  updateRoute(plan: RoutePlan): void;
  setStopStatus(routeId: string, index: number, status: StopStatus): void;
  startRoute(routeId: string): void;
  /** Simulated save; rejects when the "save failure" preview flag is on. */
  saveRoute(routeId: string): Promise<void>;
  finishRoute(routeId: string): string;
  setReflection(visitId: string, text: string): Promise<void>;
  loadSampleJourney(): void;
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

  const store = useMemo<DemoStore>(
    () => ({
      state,
      hydrated,
      setLang: (lang) => update((s) => ({ ...s, lang, draft: { ...s.draft, lang } })),
      setDraft: (patch) =>
        update((s) => ({
          ...s,
          draft: { ...s.draft, ...patch },
          lang: patch.lang ?? s.lang,
        })),
      createRoute: (plan) => {
        const seq = ref.current.seq + 1;
        const id = `r${seq}`;
        update((s) => ({
          ...s,
          seq,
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
          return { ...s, routes: { ...s.routes, [routeId]: { ...route, stops, started: true } } };
        }),
      startRoute: (routeId) =>
        update((s) => {
          const route = s.routes[routeId];
          if (!route) return s;
          return {
            ...s,
            activeRouteId: routeId,
            routes: { ...s.routes, [routeId]: { ...route, started: true } },
          };
        }),
      saveRoute: async (routeId) => {
        await new Promise((r) => setTimeout(r, 600));
        if (ref.current.flags.saveFailure) throw new Error("simulated save failure");
        update((s) => ({
          ...s,
          demoProfile: true,
          savedRouteIds: s.savedRouteIds.includes(routeId)
            ? s.savedRouteIds
            : [...s.savedRouteIds, routeId],
        }));
      },
      finishRoute: (routeId) => {
        const route = ref.current.routes[routeId];
        const seq = ref.current.seq + 1;
        const id = `v${seq}`;
        if (!route) return id;
        update((s) => ({
          ...s,
          seq,
          activeRouteId: s.activeRouteId === routeId ? null : s.activeRouteId,
          visits: {
            ...s.visits,
            [id]: {
              id,
              routeId,
              collectionId: route.collectionId,
              stops: route.stops.map((st) => ({ artworkId: st.artworkId, status: st.status })),
              reflection: "",
              sample: false,
              finishedAt: new Date().toISOString(),
            },
          },
        }));
        return id;
      },
      setReflection: async (visitId, text) => {
        await new Promise((r) => setTimeout(r, 400));
        if (ref.current.flags.saveFailure) throw new Error("simulated save failure");
        update((s) => {
          const visit = s.visits[visitId];
          if (!visit) return s;
          return { ...s, visits: { ...s.visits, [visitId]: { ...visit, reflection: text } } };
        });
      },
      loadSampleJourney: () =>
        update((s) => ({
          ...s,
          visits: {
            ...s.visits,
            "sample-1": {
              id: "sample-1",
              routeId: null,
              collectionId: DEMO_COLLECTION_ID,
              stops: [
                { artworkId: "d01", status: "visited" },
                { artworkId: "d02", status: "visited" },
                { artworkId: "d04", status: "skipped" },
                { artworkId: "d06", status: "visited" },
                { artworkId: "d08", status: "planned" },
              ],
              reflection:
                s.lang === "es"
                  ? "Visita de muestra: me quedé más tiempo con los azules de Patio azul."
                  : "Sample visit: I stayed longest with the blues in Blue Courtyard.",
              sample: true,
              finishedAt: "2026-11-28T12:00:00.000Z",
            },
          },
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
          draft: { ...defaultPreferences, lang: s.lang },
        }));
      },
      dismissNotice: () => update((s) => ({ ...s, noticeDismissed: true })),
      setFlag: (flag, value) => update((s) => ({ ...s, flags: { ...s.flags, [flag]: value } })),
    }),
    [state, hydrated, update],
  );

  return <DemoContext.Provider value={store}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoStore {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
