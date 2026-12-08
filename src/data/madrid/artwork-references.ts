import type { ArtworkPhoto } from "@/domain/types";
import records from "./artwork-images.json";

type ReferenceView = "artwork-view" | "site-view" | "detail" | "group-view";

type ArtworkReference =
  | {
      status: "ready";
      kind: ReferenceView;
      assetPath: string;
      imageUrl: string;
      sourcePage: string;
      credit: string;
      license: string;
      licenseUrl?: string | null;
      width: number;
      height: number;
      notes: string;
    }
  | {
      status: "permission-needed" | "download-unavailable" | "needs-reference";
      sourcePage: string | null;
      imageUrl?: string;
      notes: string;
    };

// Keep references by stable artwork ID so workbook imports can refresh catalogue text separately.
export const madridArtworkReferences = records as Partial<Record<string, ArtworkReference>>;

export function getMadridArtworkPhoto(artworkId: string): ArtworkPhoto | undefined {
  const entry = madridArtworkReferences[artworkId];
  if (entry?.status !== "ready") return undefined;
  return {
    url: entry.assetPath,
    width: entry.width,
    height: entry.height,
    credit: entry.credit,
    sourcePage: entry.sourcePage,
    ...(entry.licenseUrl ? { license: { label: entry.license, url: entry.licenseUrl } } : {}),
  };
}
