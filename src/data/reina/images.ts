import type { ArtworkPhoto } from "@/domain/types";
import sabatini from "@/assets/reina/reina-sofia-sabatini-exterior.jpg.asset.json";
import blanchard from "@/assets/reina/ad00176-cubist-composition.jpg.asset.json";
import pombo from "@/assets/reina/as00915-cafe-de-pombo.jpg.asset.json";
import gris from "@/assets/reina/de00111-violin-and-guitar.jpg.asset.json";
import officialSabatini from "@/assets/reina/reina-sofia-sabatini-official.webp.asset.json";
import guernica from "@/assets/reina/de00050-guernica.webp.asset.json";
import masturbator from "@/assets/reina/as11140-face-great-masturbator.webp.asset.json";
import dancer from "@/assets/reina/as11019-spanish-dancer-i.webp.asset.json";
import mundo from "@/assets/reina/ad00038-un-mundo.webp.asset.json";
import window from "@/assets/reina/as02157-figure-window.webp.asset.json";
import gathering from "@/assets/reina/ad00129-the-gathering.webp.asset.json";
import fair from "@/assets/reina/as01985-the-fair.webp.asset.json";
import adamEve from "@/assets/reina/as00614-adam-and-eve.webp.asset.json";
import swallow from "@/assets/reina/as08886-painting-swallow.webp.asset.json";
import redBirds from "@/assets/reina/as11063-red-birds.webp.asset.json";
import pinkBells from "@/assets/reina/ad04763-pink-bells.webp.asset.json";
import garden from "@/assets/reina/de00547-woman-garden.webp.asset.json";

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

type AssetPointer = { url: string };

/** Official website images bundled after Louisa confirmed reuse permission on 8 December 2026. */
function officialImage(
  asset: AssetPointer,
  width: number,
  height: number,
  alt: string,
  credit: string,
  sourcePage: string,
): ArtworkPhoto {
  return {
    url: asset.url,
    width,
    height,
    alt,
    credit: `${credit} · Image: Museo Reina Sofía`,
    sourcePage,
    permissionStatus: "owner_confirmed",
  };
}

/** Official artwork photographs keyed by museum registration number. */
export const officialReinaImages: Record<string, ArtworkPhoto> = {
  DE00050: officialImage(
    guernica,
    1440,
    652,
    "Official collection image of Guernica by Pablo Picasso.",
    "Pablo Picasso",
    "https://www.museoreinasofia.es/colecciones/obra/guernica",
  ),
  AS11140: officialImage(
    masturbator,
    1440,
    1066,
    "Official collection image of Face of the Great Masturbator by Salvador Dalí.",
    "Salvador Dalí",
    "https://www.museoreinasofia.es/en/collections/artwork/visage-du-grand-masturbateur-face-great-masturbator",
  ),
  AS11019: officialImage(
    dancer,
    950,
    1440,
    "Official collection image of Spanish Dancer I by Joan Miró.",
    "Joan Miró",
    "https://www.museoreinasofia.es/en/collections/artwork/danseuse-espagnole-i-spanish-dancer-i",
  ),
  AD00038: officialImage(
    mundo,
    1440,
    1329,
    "Official collection image of Un mundo by Ángeles Santos.",
    "Ángeles Santos",
    "https://www.museoreinasofia.es/colecciones/obra/un-mundo",
  ),
  AS02157: officialImage(
    window,
    1035,
    1440,
    "Official collection image of Figure at the Window by Salvador Dalí.",
    "Salvador Dalí",
    "https://www.museoreinasofia.es/en/collections/artwork/figura-en-una-finestra-figure-window",
  ),
  AD00129: officialImage(
    gathering,
    1440,
    981,
    "Official collection image of The Gathering by Ángeles Santos.",
    "Ángeles Santos",
    "https://www.museoreinasofia.es/en/collections/artwork/tertulia-gathering",
  ),
  AS01985: officialImage(
    fair,
    1440,
    1041,
    "Official collection image of The Fair by Maruja Mallo.",
    "Maruja Mallo",
    "https://www.museoreinasofia.es/en/collections/artwork/la-verbena-fair-0",
  ),
  AS00614: officialImage(
    adamEve,
    1440,
    1176,
    "Official collection image of Adam and Eve by Rosario de Velasco.",
    "Rosario de Velasco",
    "https://www.museoreinasofia.es/en/collections/artwork/adan-y-eva-adam-and-eve",
  ),
  AS08886: officialImage(
    swallow,
    1098,
    1440,
    "Official collection image of Painting [Swallow] by Joan Miró.",
    "Joan Miró",
    "https://www.museoreinasofia.es/en/collections/artwork/peinture-hirondelle-painting-swallow",
  ),
  AS11063: officialImage(
    redBirds,
    1440,
    1186,
    "Official collection image of Red Birds by Max Ernst.",
    "Max Ernst",
    "https://www.museoreinasofia.es/en/collections/artwork/oiseaux-rouges-red-birds",
  ),
  AD04763: officialImage(
    pinkBells,
    1440,
    1054,
    "Official collection image of Pink Bells, Tattered Skies by René Magritte.",
    "René Magritte",
    "https://www.museoreinasofia.es/en/collections/artwork/grelots-roses-ciels-en-lambeaux-pink-bells-tattered-skies",
  ),
  DE00547: officialImage(
    garden,
    1065,
    1440,
    "Official collection image of Woman in the Garden by Pablo Picasso.",
    "Pablo Picasso",
    "https://www.museoreinasofia.es/en/collections/artwork/la-femme-au-jardin-woman-garden",
  ),
};

export const reinaVenueImage: ArtworkPhoto = {
  url: officialSabatini.url,
  width: 1440,
  height: 1200,
  alt: "Rendering of the Sabatini Building’s main façade on Calle Atocha, Museo Reina Sofía, 2023.",
  credit: "Image: Museo Reina Sofía · 2023",
  sourcePage: "https://www.museoreinasofia.es/",
  permissionStatus: "owner_confirmed",
};
