/** Destination (city) filter shared by Discovery, the venue picker and survey suggestions. */
import type { Collection } from "./types";

export const DESTINATIONS = [
  { id: "madrid", label: "Madrid", aliases: ["madrid"] },
  { id: "mao", label: "Menorca", aliases: ["mao", "mahon", "menorca"] },
] as const;
export type DestinationId = (typeof DESTINATIONS)[number]["id"];
export const DEFAULT_DESTINATION: DestinationId = "madrid";

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** "Maó", "Mahón", "Menorca" → mao; unknown text → undefined. */
export function resolveDestination(text: string | null | undefined): DestinationId | undefined {
  if (!text) return undefined;
  const words = fold(text).split(/[^a-z]+/);
  return DESTINATIONS.find((d) => d.aliases.some((a) => words.includes(a)))?.id;
}
export const collectionCity = (c: Collection): DestinationId =>
  resolveDestination(c.city) ?? DEFAULT_DESTINATION;
export const inDestination = (c: Collection, d: string | null | undefined) =>
  collectionCity(c) === (resolveDestination(d) ?? DEFAULT_DESTINATION);
export const destinationLabel = (d: string | null | undefined) =>
  DESTINATIONS.find((x) => x.id === (resolveDestination(d) ?? DEFAULT_DESTINATION))!.label;
export const cityLabel = (c: Collection) =>
  collectionCity(c) === "mao" ? "Maó, Menorca" : "Madrid";
