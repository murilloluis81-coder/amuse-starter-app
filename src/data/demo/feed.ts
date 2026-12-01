/**
 * Sample feed post for the Phase 0 preview. A demonstration fixture, not a real person or
 * activity, and always rendered with a "Sample post" label (DESIGN_SYSTEM §9).
 */
import type { Localized } from "@/domain/types";

export const samplePost = {
  id: "sample-post-1",
  author: "Sample visitor",
  initials: "SV",
  date: "2026-11-28T16:00:00.000Z",
  audience: "followers" as const,
  title: {
    en: "A slow afternoon with colour",
    es: "Una tarde tranquila con el color",
  } as Localized,
  collectionId: "demo-madrid-01",
  coverArtworkId: "d06",
  durationMinutes: 48,
  worksExplored: 3,
  caption: {
    en: "I stayed longest with the work I almost skipped. The bright line in After the Rain kept changing as I stepped back, and I ended up comparing every horizon on the route.",
    es: "Me quedé más tiempo con la obra que casi me salto. La línea luminosa de Después de la lluvia cambiaba al alejarme, y acabé comparando todos los horizontes de la ruta.",
  } as Localized,
  artworkIds: ["d01", "d02", "d06"],
};
