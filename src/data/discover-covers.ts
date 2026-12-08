import type { ArtworkPhoto } from "@/domain/types";
import pradoCover from "@/assets/covers/prado-cover.jpg.asset.json";
import thyssenCover from "@/assets/covers/thyssen-cover.jpg.asset.json";
import { operaImages } from "@/data/opera/images";

/** Guided-visit cover per collection ID, with a focal point for object-fit: cover crops. */
export interface DiscoverCover {
  image: ArtworkPhoto;
  focal: string;
}

const operaInstallation = operaImages["opera-madrid-atchugarry-2026-installation"];

export const discoverCovers: Record<string, DiscoverCover> = {
  "mad-2058": {
    focal: "50% 45%",
    image: {
      url: pradoCover.url,
      width: 1280,
      height: 576,
      credit: "Jumk18 / Wikimedia Commons",
      sourcePage:
        "https://commons.wikimedia.org/wiki/File:Museo_del_Prado_-_Porta_di_Vel%C3%A1zquez.jpg",
      licenceLabel: "CC BY-SA 4.0",
      licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      alt: "The Prado’s Velázquez entrance, its columns and broad façade.",
      caption: "Museo Nacional del Prado",
    },
  },
  "mad-2099": {
    focal: "55% 45%",
    image: {
      url: thyssenCover.url,
      width: 1280,
      height: 720,
      credit: "Ajay Suresh / Wikimedia Commons",
      sourcePage:
        "https://commons.wikimedia.org/wiki/File:Thyssen-Bornemisza_Museum_(52142125491).jpg",
      licenceLabel: "CC BY 2.0",
      licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
      alt: "The red-brick Thyssen-Bornemisza Museum seen from the corner.",
      caption: "Museo Nacional Thyssen-Bornemisza",
    },
  },
  ...(operaInstallation
    ? {
        "madrid-opera-gallery": {
          focal: "50% 55%",
          image: {
            ...operaInstallation,
            alt:
              operaInstallation.alt ??
              "Pablo Atchugarry sculptures installed at Opera Gallery Madrid.",
          },
        },
      }
    : {}),
};

/** Collection cover: explicit cover first, then the collection's own matched image. */
export function coverFor(c: { id: string; image?: ArtworkPhoto }): DiscoverCover | null {
  return discoverCovers[c.id] ?? (c.image ? { image: c.image, focal: "50% 50%" } : null);
}
