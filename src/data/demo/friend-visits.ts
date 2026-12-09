/**
 * Fictional museum activity for the sample people (Demo only — no real accounts or privacy).
 * `shared: false` entries exist so the friend view visibly filters to shared visits.
 */
import type { ManualMuseum } from "@/data/museum-places";

export interface SampleFriendVisit {
  id: string;
  collectionId: string | null;
  manual: ManualMuseum | null;
  rating: number | null;
  visitedOn: string | null;
  shared: boolean;
  post?: { title: string; caption: string; createdAt: string };
}

export const friendVisits: Record<string, SampleFriendVisit[]> = {
  "sample-visitor": [
    { id: "sv1", collectionId: "mad-2058", manual: null, rating: 9, visitedOn: "2026-10-04", shared: true, post: { title: "Back with Velázquez", caption: "Sample post: an hour with Las Meninas.", createdAt: "2026-10-04T16:00:00Z" } },
    { id: "sv2", collectionId: "madrid-reina-sofia", manual: null, rating: 9, visitedOn: "2026-09-12", shared: true },
    { id: "sv3", collectionId: "mad-2050", manual: null, rating: 8, visitedOn: "2026-08-02", shared: false },
    { id: "sv4", collectionId: null, manual: { name: "Musée d'Orsay", city: "Paris", countryCode: "FR", category: "art" }, rating: 10, visitedOn: null, shared: true },
  ],
  "sample-ana": [
    { id: "an1", collectionId: "mad-2058", manual: null, rating: 10, visitedOn: "2026-05-20", shared: true },
    { id: "an2", collectionId: null, manual: { name: "Museo de Bellas Artes", city: "Sevilla", countryCode: "ES", category: "art" }, rating: 8, visitedOn: "2025-04-10", shared: true },
    { id: "an3", collectionId: null, manual: { name: "Uffizi Gallery", city: "Florence", countryCode: "IT", category: "art" }, rating: null, visitedOn: null, shared: true },
  ],
  "sample-teo": [
    { id: "te1", collectionId: "madrid-reina-sofia", manual: null, rating: 7, visitedOn: "2026-11-01", shared: false },
  ],
};
