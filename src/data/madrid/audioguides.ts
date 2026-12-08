import type { Lang } from "@/domain/types";
import data from "./audioguides.json";

export interface AudioguideTrack {
  url: string;
  seconds: number;
  paragraphs: string[];
}

const guides: Partial<Record<string, Record<Lang, AudioguideTrack>>> = data;

export function getAudioguide(artworkId: string, language: Lang): AudioguideTrack | undefined {
  return guides[artworkId]?.[language];
}
