import { ImageOff } from "lucide-react";

import type { Artwork } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { useDemo } from "@/state/demo-store";
import { ArtworkPlaceholder } from "./artwork-placeholder";

/**
 * Artwork image area: preserves proportions (contain) inside a quiet frame.
 * Shows an explicit missing-image state rather than a substitute picture.
 */
export function ArtworkImage({
  artwork,
  className,
  size = "card",
}: {
  artwork: Artwork;
  className?: string;
  size?: "thumb" | "card" | "hero";
}) {
  const { t, loc } = useT();
  const { state } = useDemo();
  const missing = !artwork.imageKey || state.flags.imageMissing;
  const pad = size === "hero" ? "p-6 sm:p-10" : size === "card" ? "p-4" : "p-1.5";

  return (
    <div className={cn("relative flex items-center justify-center bg-frame", pad, className)}>
      {missing ? (
        <div className="flex flex-col items-center gap-2 text-center text-ink-muted">
          <ImageOff aria-hidden className={size === "thumb" ? "size-4" : "size-6"} />
          {size !== "thumb" && <span className="text-sm">{t("stop.imageMissing")}</span>}
          {size === "thumb" && <span className="sr-only">{t("stop.imageMissing")}</span>}
        </div>
      ) : (
        // drop-shadow follows the painted area only, so the "frame" hugs the contained artwork.
        <div className="h-full w-full [filter:drop-shadow(0_6px_14px_rgb(0_0_0/0.14))]">
          <ArtworkPlaceholder
            imageKey={artwork.imageKey as string}
            aspect={artwork.aspect}
            label={t("stop.placeholder", { title: loc(artwork.title) })}
          />
        </div>
      )}
    </div>
  );
}
