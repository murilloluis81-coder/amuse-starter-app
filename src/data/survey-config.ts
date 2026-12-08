/**
 * Planning survey question bank (docs/DESIGN_SYSTEM.md §8.3). Edit options here only.
 * Mappings to catalogue themes are fixture defaults for the demo collection and must be
 * re-mapped to the Madrid database's real tags when it is imported.
 */
import abstractGeometric from "@/assets/abstract_geometric.webp.asset.json";
import boldGraphic from "@/assets/bold_graphic.png.asset.json";
import classicalFigurative from "@/assets/classical_figurative.webp.asset.json";
import expressive from "@/assets/expressive.webp.asset.json";
import impressionistLight from "@/assets/impressionist_light.webp.asset.json";
import looseLayered from "@/assets/loose_layered.png.asset.json";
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

export const timeOptions = [30, 45, 60, 90, 120] as const;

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

/** Supplied taste references, not artworks attributed to any museum collection. */
export const imageStyleOptions: (Option & { themes: string[]; image: string })[] = [
  {
    id: "classical",
    label: { en: "Classical and figurative", es: "Clásico y figurativo" },
    themes: ["people", "composition"],
    image: classicalFigurative.url,
  },
  {
    id: "impressionist",
    label: { en: "Impressionist and light-filled", es: "Impresionista y luminoso" },
    themes: ["light", "landscape"],
    image: impressionistLight.url,
  },
  {
    id: "expressive",
    label: { en: "Expressive and emotional", es: "Expresivo y emocional" },
    themes: ["colour"],
    image: expressive.url,
  },
  {
    id: "abstract",
    label: { en: "Abstract and geometric", es: "Abstracto y geométrico" },
    themes: ["abstraction", "geometry"],
    image: abstractGeometric.url,
  },
  {
    id: "graphic",
    label: { en: "Bold and graphic", es: "Audaz y gráfico" },
    themes: ["colour", "architecture"],
    image: boldGraphic.url,
  },
  {
    id: "loose_layered",
    label: { en: "Loose and layered", es: "Suelto y con capas" },
    themes: ["abstraction", "colour"],
    image: looseLayered.url,
  },
];

export const mixStyleOption: Option & { themes: string[] } = {
  id: "mix",
  label: { en: "A mix of styles", es: "Una mezcla de estilos" },
  themes: [],
};

/** Includes text-only choices for review labels and deterministic preference mapping. */
export const styleOptions: (Option & { themes: string[] })[] = [
  ...imageStyleOptions,
  mixStyleOption,
];
export const MAX_STYLES = 3;
export const OPEN_STYLES_ID = "open";

/** Open is represented by an empty saved array and always clears every other selection. */
export function updateStyleSelection(styles: string[], id: string): string[] {
  if (id === OPEN_STYLES_ID) return [];
  if (styles.includes(id)) return styles.filter((selected) => selected !== id);
  return styles.length < MAX_STYLES ? [...styles, id] : styles;
}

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

/**
 * Survey screens. Related questions share a screen (DESIGN_SYSTEM §8.3 allows combining);
 * the first ID names the screen in the URL. Optional screens can be skipped.
 */
export const screens: Record<SurveyBranch, StepId[][]> = {
  known: [
    ["venue"],
    ["time", "exploration"],
    ["styles", "subjects"],
    ["knowledge", "favourite"],
    ["review"],
  ],
  help: [
    ["theme", "mood", "goal"],
    ["time", "exploration"],
    ["styles", "subjects"],
    ["knowledge", "favourite"],
    ["review"],
  ],
};

/** Screen keys per branch (first question of each screen). */
export const steps: Record<SurveyBranch, StepId[]> = {
  known: screens.known.map((g) => g[0]!),
  help: screens.help.map((g) => g[0]!),
};

/** The questions shown on the screen that contains `step`. */
export function screenOf(branch: SurveyBranch, step: StepId): StepId[] {
  return screens[branch].find((g) => g.includes(step)) ?? [step];
}

/** Screens a visitor may skip without answering. */
export const optionalScreens: StepId[] = ["styles", "knowledge"];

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
