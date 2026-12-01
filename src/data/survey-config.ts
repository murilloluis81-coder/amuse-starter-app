/**
 * Planning survey question bank (docs/DESIGN_SYSTEM.md §8.3). Edit options here only.
 * Mappings to catalogue themes are fixture defaults for the demo collection and must be
 * re-mapped to the Madrid database's real tags when it is imported.
 */
import type {
  Exploration,
  Familiarity,
  Knowledge,
  Localized,
  Pace,
  Preferences,
  SurveyBranch,
  SurveyDraft,
} from "@/domain/types";

type Option<T extends string = string> = { id: T; label: Localized; hint?: Localized };

export const timeOptions = [30, 60, 90, 120] as const;

export const knowledgeOptions: (Option<Knowledge> & { familiarity: Familiarity })[] = [
  { id: "new", label: { en: "New to it", es: "Soy nuevo en esto" }, familiarity: "curious" },
  {
    id: "some",
    label: { en: "Some experience", es: "Tengo algo de experiencia" },
    familiarity: "comfortable",
  },
  {
    id: "deeper",
    label: { en: "I like going deeper", es: "Me gusta profundizar" },
    familiarity: "experienced",
  },
];

/**
 * Image-led style cards. Reference pictures must be individually verified reproductions
 * (survey.schema.json, not yet supplied); until then each card shows a labelled empty slot.
 */
export const styleOptions: (Option & { themes: string[] })[] = [
  {
    id: "classical",
    label: { en: "Classical and figurative", es: "Clásico y figurativo" },
    themes: ["people", "composition"],
  },
  {
    id: "impressionist",
    label: { en: "Impressionist and light-filled", es: "Impresionista y luminoso" },
    themes: ["light", "landscape"],
  },
  {
    id: "expressive",
    label: { en: "Expressive and emotional", es: "Expresivo y emocional" },
    themes: ["colour"],
  },
  {
    id: "abstract",
    label: { en: "Abstract and geometric", es: "Abstracto y geométrico" },
    themes: ["abstraction", "geometry"],
  },
  {
    id: "graphic",
    label: { en: "Bold and graphic", es: "Audaz y gráfico" },
    themes: ["colour", "architecture"],
  },
  { id: "mix", label: { en: "A mix", es: "Una mezcla" }, themes: [] },
];
export const MAX_STYLES = 3;

export const subjectOptions: (Option & { themes: string[] })[] = [
  {
    id: "people",
    label: { en: "People and portraits", es: "Personas y retratos" },
    themes: ["people"],
  },
  {
    id: "nature",
    label: { en: "Nature and landscapes", es: "Naturaleza y paisajes" },
    themes: ["landscape", "light"],
  },
  {
    id: "abstract",
    label: { en: "Abstract and bold", es: "Abstracto y audaz" },
    themes: ["abstraction", "colour"],
  },
  {
    id: "everyday",
    label: { en: "Everyday life and objects", es: "Vida cotidiana y objetos" },
    themes: ["everyday-life", "interiors"],
  },
];

export const explorationOptions: (Option<Exploration> & { pace: Pace })[] = [
  {
    id: "depth",
    label: { en: "A few works in depth", es: "Pocas obras, a fondo" },
    pace: "contemplative",
  },
  {
    id: "balanced",
    label: { en: "A balanced mix", es: "Una mezcla equilibrada" },
    pace: "balanced",
  },
  { id: "broad", label: { en: "A broad overview", es: "Una visión amplia" }, pace: "quick" },
  {
    id: "unexpected",
    label: {
      en: "Help me discover something unexpected",
      es: "Ayúdame a descubrir algo inesperado",
    },
    pace: "balanced",
  },
  { id: "none", label: { en: "No preference", es: "Sin preferencia" }, pace: "balanced" },
];

/** B1: only themes the loaded catalogue actually represents (demo: art only). */
export const themeOptions: Option[] = [
  { id: "art", label: { en: "Art and artists", es: "Arte y artistas" } },
  { id: "unexpected", label: { en: "Something unexpected", es: "Algo inesperado" } },
  { id: "decide", label: { en: "Help me decide", es: "Ayúdame a decidir" } },
];

export const moodOptions: Option[] = [
  { id: "calm", label: { en: "Calm and reflective", es: "Tranquilo y reflexivo" } },
  { id: "curious", label: { en: "Curious and ready to learn", es: "Con ganas de aprender" } },
  { id: "bold", label: { en: "Bold and energetic", es: "Con energía" } },
  { id: "surprise", label: { en: "Open to a surprise", es: "Abierto a una sorpresa" } },
];

export const goalOptions: Option[] = [
  { id: "understand", label: { en: "Understand something new", es: "Entender algo nuevo" } },
  { id: "inspired", label: { en: "Feel inspired", es: "Inspirarme" } },
  { id: "slow", label: { en: "Slow down and look", es: "Ir despacio y mirar" } },
  { id: "highlights", label: { en: "See a few highlights", es: "Ver algunas obras destacadas" } },
  {
    id: "unfamiliar",
    label: { en: "Discover something unfamiliar", es: "Descubrir algo desconocido" },
  },
];

export type StepId =
  | "venue"
  | "theme"
  | "mood"
  | "time"
  | "goal"
  | "knowledge"
  | "styles"
  | "subjects"
  | "exploration"
  | "favourite"
  | "review";

export const steps: Record<SurveyBranch, StepId[]> = {
  known: ["venue", "time", "knowledge", "styles", "subjects", "exploration", "favourite", "review"],
  help: [
    "theme",
    "mood",
    "time",
    "goal",
    "knowledge",
    "styles",
    "subjects",
    "exploration",
    "favourite",
    "review",
  ],
};

export const defaultDraft: SurveyDraft = {
  branch: null,
  venueId: null,
  minutes: 60,
  knowledge: "some",
  styles: [],
  subjects: [],
  exploration: "balanced",
  favourite: "",
  theme: null,
  mood: null,
  goal: null,
  lang: "en",
};

/** Deterministic conversion from survey answers to planner input. */
export function toPreferences(d: SurveyDraft): Preferences {
  const themes = new Set<string>();
  for (const id of d.styles)
    styleOptions.find((o) => o.id === id)?.themes.forEach((t) => themes.add(t));
  for (const id of d.subjects)
    subjectOptions.find((o) => o.id === id)?.themes.forEach((t) => themes.add(t));
  const interests = [...themes];
  return {
    interests,
    surpriseMe: interests.length === 0,
    familiarity: knowledgeOptions.find((o) => o.id === d.knowledge)?.familiarity ?? "comfortable",
    depth: "more",
    minutes: d.minutes,
    pace: explorationOptions.find((o) => o.id === d.exploration)?.pace ?? "balanced",
    lang: d.lang,
  };
}
