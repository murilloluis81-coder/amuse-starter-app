/**
 * Catalogue theme labels and planner defaults. Survey questions live in survey-config.ts.
 */
import type { Localized, Preferences } from "@/domain/types";

/** Display labels for catalogue theme tags used in "why" explanations. */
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

export const defaultPreferences: Preferences = {
  interests: [],
  surpriseMe: true,
  familiarity: "comfortable",
  depth: "more",
  minutes: 60,
  pace: "balanced",
  lang: "en",
};
