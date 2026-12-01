/**
 * Planning questionnaire options. Edit labels and choices here only (docs/USER_FLOWS.md).
 */
import type { Depth, Familiarity, Localized, Pace, Preferences } from "@/domain/types";

export const interestOptions: { id: string; label: Localized }[] = [
  { id: "light", label: { en: "Light", es: "Luz" } },
  { id: "colour", label: { en: "Colour", es: "Color" } },
  { id: "architecture", label: { en: "Architecture", es: "Arquitectura" } },
  { id: "people", label: { en: "People", es: "Personas" } },
  { id: "landscape", label: { en: "Landscape", es: "Paisaje" } },
  { id: "abstraction", label: { en: "Abstraction", es: "Abstracción" } },
  { id: "geometry", label: { en: "Geometry", es: "Geometría" } },
  { id: "everyday-life", label: { en: "Everyday life", es: "Vida cotidiana" } },
  { id: "interiors", label: { en: "Interiors", es: "Interiores" } },
  { id: "composition", label: { en: "Composition", es: "Composición" } },
];

export const familiarityOptions: { id: Familiarity; label: Localized; hint: Localized }[] = [
  {
    id: "curious",
    label: { en: "Curious", es: "Con curiosidad" },
    hint: { en: "Plain language, no jargon", es: "Lenguaje claro, sin tecnicismos" },
  },
  {
    id: "comfortable",
    label: { en: "Comfortable", es: "Con soltura" },
    hint: { en: "Some art terms explained", es: "Algunos términos explicados" },
  },
  {
    id: "experienced",
    label: { en: "Experienced", es: "Con experiencia" },
    hint: { en: "More context and vocabulary", es: "Más contexto y vocabulario" },
  },
];

export const depthOptions: { id: Depth; label: Localized }[] = [
  { id: "concise", label: { en: "Keep it short", es: "Breve" } },
  { id: "more", label: { en: "More context", es: "Más contexto" } },
];

export const timePresets = [30, 60, 90] as const;

export const paceOptions: { id: Pace; label: Localized; hint: Localized }[] = [
  {
    id: "quick",
    label: { en: "Quick", es: "Ágil" },
    hint: { en: "About 4 min per work", es: "Unos 4 min por obra" },
  },
  {
    id: "balanced",
    label: { en: "Balanced", es: "Equilibrado" },
    hint: { en: "About 7 min per work", es: "Unos 7 min por obra" },
  },
  {
    id: "contemplative",
    label: { en: "Contemplative", es: "Pausado" },
    hint: { en: "About 10 min per work", es: "Unos 10 min por obra" },
  },
];

export const defaultPreferences: Preferences = {
  interests: [],
  surpriseMe: true,
  familiarity: "comfortable",
  depth: "more",
  minutes: 60,
  pace: "balanced",
  lang: "en",
};
