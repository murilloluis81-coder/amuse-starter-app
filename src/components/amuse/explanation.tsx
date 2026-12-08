import { Loader2, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import type { Artwork, QAResponse } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { guideService, type Knowledge } from "@/services";
import { SourcesSheet } from "./sources-sheet";

type Kind = "simpler" | "deeper" | "translate";

const GUIDE_LABELS = {
  model: "guide.model",
  web: "guide.web",
  gemini: "guide.gemini",
  editorial: "guide.editorial",
} as const;

/** Shows where the guide got its information. */
export function GuideLabel({ reply }: { reply: QAResponse }) {
  const { t } = useT();
  const mode = reply.mode ?? "extractive";
  if (
    mode === "sample" ||
    (mode === "extractive" && reply.status === "insufficient-evidence" && !reply.sourceIds.length)
  )
    return null;
  const label =
    mode === "historical-context"
      ? reply.sourceIds.length
        ? "guide.historicalSource"
        : "guide.historicalContext"
      : mode === "extractive"
        ? reply.fallback
          ? "guide.fallback"
          : "guide.extractive"
        : GUIDE_LABELS[mode];
  return (
    <p className="mt-1 flex items-center gap-1 text-[12px] text-ink-muted">
      <Sparkles aria-hidden className="size-3" /> {t(label)}
    </p>
  );
}

/**
 * Main explanation with "Explain more simply" and "Go deeper". Demo works use their written
 * fixtures; real works ask the guide, which only uses this museum's retrieved sources.
 */
export function Explanation({ artwork, knowledge }: { artwork: Artwork; knowledge: Knowledge }) {
  const { t, loc, lang } = useT();
  const real = !artwork.demo;
  const [open, setOpen] = useState<Kind | null>(real ? null : knowledge === "new" ? "simpler" : null);
  const [replies, setReplies] = useState<Partial<Record<Kind, QAResponse>>>({});
  const [loading, setLoading] = useState<Kind | null>(null);
  const [error, setError] = useState(false);
  const needsTranslation = real && lang === "es" && !artwork.translated;

  // Replies are language-specific: clear them when the language changes.
  useEffect(() => {
    setReplies({});
    setOpen((o) => (o === "translate" ? null : o));
  }, [lang]);

  async function toggle(kind: Kind) {
    if (open === kind) return setOpen(null);
    setOpen(kind);
    setError(false);
    if (!real || replies[kind]) return;
    setLoading(kind);
    const reply = await guideService.explain({ artworkId: artwork.id, kind, lang, knowledge });
    setLoading(null);
    if (reply.fallback === "error" && !reply.answerText) setError(true);
    setReplies((r) => ({ ...r, [kind]: reply }));
  }

  const main =
    open === "simpler" && !real && artwork.simple
      ? loc(artwork.simple)
      : open === "translate" && replies.translate?.status === "answered"
        ? replies.translate.answerText
        : loc(artwork.summary);
  const generated = open && real ? replies[open] : undefined;

  return (
    <div>
      <p className="measure text-[17px] leading-[1.55]" aria-live="polite">
        {main}
      </p>
      {open === "translate" && replies.translate?.status === "insufficient-evidence" && (
        <p className="mt-2 text-[14px] text-ink-muted">{replies.translate.answerText}</p>
      )}
      {open === "translate" && replies.translate?.status === "answered" && <GuideLabel reply={replies.translate} />}
      {needsTranslation && open !== "translate" && (
        <p className="mt-1 text-[13px] text-ink-muted">{t("guide.englishOnly")}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-x-5">
        {needsTranslation && (
          <LinkButton pressed={open === "translate"} onClick={() => toggle("translate")}>
            {open === "translate" ? t("guide.showOriginal") : t("guide.translate")}
          </LinkButton>
        )}
        <LinkButton pressed={open === "simpler"} onClick={() => toggle("simpler")}>
          {open === "simpler" ? t("stop.simplerHide") : t("stop.simpler")}
        </LinkButton>
        <LinkButton pressed={open === "deeper"} onClick={() => toggle("deeper")}>
          {open === "deeper" ? t("stop.deeperHide") : t("stop.deeper")}
        </LinkButton>
      </div>

      {open === "deeper" && !real && artwork.deeper && (
        <p className="measure mt-2 text-[16px] leading-[1.5] text-ink-muted">{loc(artwork.deeper)}</p>
      )}

      {loading && (
        <p role="status" className="mt-3 flex items-center gap-2 text-[14px] text-ink-muted">
          <Loader2 aria-hidden className="size-4 animate-spin" /> {t("guide.loading")}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-[14px] text-danger">
          {t("guide.error")}
        </p>
      )}
      {generated && open !== "translate" && !loading && (
        <div className="measure mt-3 border-l-2 border-line pl-4">
          <p className="whitespace-pre-line text-[16px] leading-[1.5]">{generated.answerText}</p>
          <GuideLabel reply={generated} />
          {generated.sourceIds.length > 0 && (
            <SourcesSheet
              sourceIds={generated.sourceIds}
              trigger={
                <button type="button" className="mt-1 text-[13px] text-cobalt underline underline-offset-2">
                  {t("stop.sources")} · {generated.sourceIds.length}
                </button>
              }
            />
          )}
        </div>
      )}
    </div>
  );
}

function LinkButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "min-h-11 text-[15px] font-medium text-cobalt underline underline-offset-2",
        pressed && "font-bold",
      )}
    >
      {children}
    </button>
  );
}
