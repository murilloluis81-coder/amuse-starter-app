import { ImageOff } from "lucide-react";

import type { Artwork } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { useDemo } from "@/state/demo-store";
import { ArtworkPlaceholder } from "./artwork-placeholder";
import { SourceImage } from "./source-image";

/**
 * Artwork image area: preserves proportions (contain) inside a quiet frame.
 * Shows an explicit missing-image state rather than a substitute picture.
 */
export function ArtworkImage({
  artwork,
  className,
  size = "card",
  creditLinks = true,
}: {
  artwork: Artwork;
  className?: string;
  size?: "thumb" | "card" | "hero";
  creditLinks?: boolean;
}) {
  const { t, loc } = useT();
  const { state } = useDemo();
  const missing = !artwork.imageKey || state.flags.imageMissing;
  const pad = size === "hero" ? "p-6 sm:p-10" : size === "card" ? "p-4" : "p-1.5";

  if (artwork.image && !state.flags.imageMissing) {
    return (
      <SourceImage
        image={artwork.image}
        alt={
          artwork.image.alt ??
          `${artwork.creator ?? ""}, ${loc(artwork.title)}, ${artwork.dateLabel ?? ""}`
        }
        // Hero images fill the given height at full width; cards and thumbs stay square.
        className={cn(size === "hero" ? "w-full max-w-full" : "aspect-square", className)}
        priority={size === "hero"}
        creditLinks={creditLinks}
        showCredit={size !== "thumb"}
      />
    );
  }

  return (
    <div className={cn("relative flex items-center justify-center bg-frame", pad, className)}>
      {missing ? (
        // Quiet "image unavailable" state with the correct title (DESIGN_SYSTEM §6).
        <div className="flex max-w-full flex-col items-center gap-2 text-center text-ink-muted">
          <ImageOff aria-hidden className={size === "thumb" ? "size-4" : "size-6"} />
          {size === "thumb" ? (
            <span className="sr-only">{t("stop.imageMissing")}</span>
          ) : (
            <>
              {size === "hero" && (
                <span className="max-w-[24ch] text-[22px] font-bold leading-[1.15] tracking-[-0.02em] text-ink">
                  {loc(artwork.title)}
                </span>
              )}
              <span className="text-[13px]">{t("stop.imageMissing")}</span>
            </>
          )}
        </div>
      ) : (
        // Square, unshadowed artwork in original proportions (DESIGN_SYSTEM §6).
        <div className="h-full w-full">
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
