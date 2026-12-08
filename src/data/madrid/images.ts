/**
 * Verified public-domain reproductions for Prado and Thyssen works (Wikimedia Commons),
 * produced by scripts/fetch_pd_images.py. Each entry was matched through Wikidata (item in
 * the museum's collection, creator check) and carries a public-domain licence; source page and
 * licence travel with the image. Works without an entry keep the "image unavailable" fallback.
 */
import type { Artwork, ArtworkPhoto } from "@/domain/types";
import imagesJson from "./images.json";

const verified = imagesJson as Record<string, ArtworkPhoto & { wikidata?: string }>;

/** Attach a verified image only where none is bundled yet (licensed museum images win). */
export function withVerifiedImages(artworks: Artwork[]): Artwork[] {
  return artworks.map((a) => {
    const photo = verified[a.id];
    if (a.image || !photo) return a;
    const { wikidata: _wikidata, ...image } = photo;
    return { ...a, image };
  });
}
