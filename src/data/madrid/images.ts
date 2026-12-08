/**
 * Artwork pictures for Madrid database works, from the scanner reference manifest
 * (artwork-images.json): one record per artwork ID with local file, source page, credit and
 * licence. The same files are the scanner's matching references, so what visitors see is
 * what the scanner recognises. Works without a ready record keep the "image unavailable"
 * fallback. Licensed museum images supplied elsewhere (Reina Sofía, Opera) take precedence.
 */
import type { Artwork, ArtworkPhoto } from "@/domain/types";
import { madridArtworkReferences } from "./artwork-references";

const PD_MARK = "https://creativecommons.org/publicdomain/mark/1.0/";

export function referencePhoto(artworkId: string): ArtworkPhoto | undefined {
  const r = madridArtworkReferences[artworkId];
  if (r?.status !== "ready") return undefined;
  const isPd = /public domain/i.test(r.license);
  return {
    url: r.assetPath,
    width: r.width,
    height: r.height,
    credit: r.credit,
    sourcePage: r.sourcePage,
    licenceLabel: r.license,
    licenceUrl: r.licenseUrl ?? (isPd ? PD_MARK : r.sourcePage),
    permissionStatus: isPd ? "public_domain" : "open_licence",
    // Attribution licences ask that changes are indicated; the references are resized copies.
    ...(isPd ? {} : { changes: "Resized JPEG" }),
  };
}

/** Attach a reference picture only where none is bundled yet. */
export function withVerifiedImages(artworks: Artwork[]): Artwork[] {
  return artworks.map((a) => {
    if (a.image) return a;
    const image = referencePhoto(a.id);
    return image ? { ...a, image, aspect: image.width / image.height } : a;
  });
}
