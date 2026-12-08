/**
 * Sample people for the Phase 0 preview. Fictional, shown only with the "Sample" label;
 * there is no social backend yet. Feed and Friends both read `state.following`.
 */
export interface SamplePerson {
  id: string;
  name: string;
  initials: string;
  note: { en: string; es: string };
}

export const samplePeople: SamplePerson[] = [
  { id: "sample-visitor", name: "Sample visitor", initials: "SV", note: { en: "3 shared visits", es: "3 visitas compartidas" } },
  { id: "sample-ana", name: "Ana (sample)", initials: "AN", note: { en: "Likes Goya and Velázquez", es: "Le gustan Goya y Velázquez" } },
  { id: "sample-teo", name: "Teo (sample)", initials: "TE", note: { en: "Modern and contemporary", es: "Arte moderno y contemporáneo" } },
];

export const defaultFollowing = ["sample-visitor"];
