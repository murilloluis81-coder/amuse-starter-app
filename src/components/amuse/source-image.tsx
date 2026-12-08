import { useState } from "react";
import { ImageOff } from "lucide-react";
import type { ArtworkPhoto } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";

/** Reserve a calm frame, preserve the whole image and retain its source credit. */
export function SourceImage({
  image,
  alt,
  className,
  priority = false,
  creditLinks = true,
  showCredit = true,
  fit = "contain",
  focal,
  frameClassName,
  captionClassName,
}: {
  image: ArtworkPhoto;
  alt: string;
  className?: string;
  priority?: boolean;
  /** Disable nested links when the whole card already links to an artwork or collection. */
  creditLinks?: boolean;
  /** Thumbnails omit the caption; the credit stays on the full-size image. */
  showCredit?: boolean;
  /** "cover" fills the frame edge to edge, cropped around `focal`. */
  fit?: "contain" | "cover";
  focal?: string;
  frameClassName?: string;
  captionClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const { t } = useT();
  return (
    <figure className={cn("flex flex-col", className)}>
      <div className={cn("relative min-h-0 flex-1 bg-frame", frameClassName)}>
        {failed ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-ink-muted">
            <ImageOff aria-hidden className="size-6" />
            <span className="text-[13px]">{t("stop.imageMissing")}</span>
          </div>
        ) : (
          <img
            src={image.url}
            alt={alt}
            width={image.width}
            height={image.height}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            onError={() => setFailed(true)}
            style={focal ? { objectPosition: focal } : undefined}
            className={cn(
              "absolute inset-0 size-full",
              fit === "cover" ? "object-cover" : "object-contain",
            )}
          />
        )}
      </div>
      {showCredit && (
        <figcaption
          className={cn(
            "mt-2 break-words px-5 text-[11px] leading-snug text-ink-muted md:px-0",
            captionClassName,
          )}
        >
          {image.caption && <>{image.caption} · </>}
          {image.credit}
          {image.licenceLabel && (
            <>
              {" · "}
              {image.licenceUrl && creditLinks ? (
                <a
                  href={image.licenceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2"
                >
                  {image.licenceLabel}
                </a>
              ) : (
                image.licenceLabel
              )}
            </>
          )}
          {" · "}
          {creditLinks ? (
            <a
              href={image.sourcePage}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              {t("image.originalTerms")}
            </a>
          ) : (
            <span>{t("image.originalTerms")}</span>
          )}
          {image.changes && <span className="mt-1 block">{image.changes}</span>}
        </figcaption>
      )}
    </figure>
  );
}
