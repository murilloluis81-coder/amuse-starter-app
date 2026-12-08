/**
 * Sample feed post for the Phase 0 preview. A demonstration fixture, not a real person or
 * activity, and always rendered with a "Sample post" label (DESIGN_SYSTEM §9).
 */
import type { Localized } from "@/domain/types";

export const samplePost = {
  id: "sample-post-1",
  authorId: "sample-visitor",
  author: "Sample visitor",
  initials: "SV",
  date: "2026-11-28T16:00:00.000Z",
  audience: "followers" as const,
  title: {
    en: "A slow afternoon with Velázquez and Goya",
    es: "Una tarde tranquila con Velázquez y Goya",
  } as Localized,
  collectionId: "mad-2058",
  coverArtworkId: "mad-2058:las-meninas",
  durationMinutes: 48,
  worksExplored: 3,
  caption: {
    en: "I came for Las Meninas and stayed for the gazes: who is looking at whom? Then The Family of Charles IV made me look again.",
    es: "Vine por Las Meninas y me quedé por las miradas: ¿quién mira a quién? Después, La familia de Carlos IV me hizo mirar otra vez.",
  } as Localized,
  artworkIds: ["mad-2058:las-meninas", "mad-2058:family-charles", "mad-2058:three-graces"],
};
