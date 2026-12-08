import type { ArtworkPhoto } from "@/domain/types";
import sabatini from "@/assets/reina/reina-sofia-sabatini-exterior.jpg.asset.json";
import blanchard from "@/assets/reina/ad00176-cubist-composition.jpg.asset.json";
import pombo from "@/assets/reina/as00915-cafe-de-pombo.jpg.asset.json";
import gris from "@/assets/reina/de00111-violin-and-guitar.jpg.asset.json";

/** Supplied files keyed by their exact source asset_path; credits are part of the image contract. */
export const reinaImages: Record<string, ArtworkPhoto> = {
  "images/reina-sofia-sabatini-exterior.jpg": {
    url: sabatini.url,
    width: 1800,
    height: 1042,
    alt: "The stone façade of the Reina Sofía’s Sabatini Building in Madrid.",
    credit: "Nemo / Wikimedia Commons",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Museo_Reina_Sofia-exterior.jpg",
    licenceLabel: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    permissionStatus: "creative_commons_with_terms",
    changes: "Resized and re-encoded as JPEG for the website; no creative edits.",
  },
  "images/ad00176-cubist-composition.jpg": {
    url: blanchard.url,
    width: 1328,
    height: 1800,
    alt: "Cubist composition with overlapping coloured shapes and patterned fragments.",
    credit: "Artwork by María Blanchard. Photo by Ángel M. Felicísimo / Wikimedia Commons.",
    sourcePage:
      "https://commons.wikimedia.org/wiki/File:AD00176_Mar%C3%ADa_Blanchard,_1916-1919_(52394681098).jpg",
    licenceLabel: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
    permissionStatus: "creative_commons_with_terms",
    changes: "Resized and re-encoded as JPEG for the website; no creative edits.",
  },
  "images/as00915-cafe-de-pombo.jpg": {
    url: pombo.url,
    width: 1395,
    height: 1062,
    alt: "A group of men gather around a café table, with a man standing in the centre.",
    credit: "José Gutiérrez Solana / Wikimedia Commons",
    sourcePage:
      "https://commons.wikimedia.org/wiki/File:Solana_(La_tertulia_del_Caf%C3%A9_de_Pombo).jpg",
    licenceLabel: "Public Domain Mark 1.0",
    licenceUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    permissionStatus: "public_domain_source_record",
    changes: "Resized and re-encoded as JPEG for the website; no creative edits.",
  },
  "images/de00111-violin-and-guitar.jpg": {
    url: gris.url,
    width: 1416,
    height: 1800,
    alt: "Fragmented instruments and angular planes in a Cubist still life.",
    credit: "Artwork by Juan Gris. Reproduction by Anagoria / Wikimedia Commons.",
    sourcePage: "https://commons.wikimedia.org/wiki/File:1913_Gris_violin_and_guitar_anagoria.JPG",
    licenceLabel: "Public Domain Mark 1.0",
    licenceUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    permissionStatus: "public_domain_source_record",
    changes: "Resized and re-encoded as JPEG for the website; no creative edits.",
  },
};

export const reinaVenueImage = reinaImages["images/reina-sofia-sabatini-exterior.jpg"]!;
