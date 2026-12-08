import { ArrowLeft, ChevronDown, CircleCheck, Eye } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { AskPanel } from "@/components/amuse/ask-panel";
import { SourcesSheet } from "@/components/amuse/sources-sheet";
import { Button } from "@/components/ui/button";
import { getAudioguide } from "@/data/madrid/audioguides";
import { toPreferences } from "@/data/survey-config";
import type { Artwork } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";
import { scanCopy } from "./copy";
import { LAS_MENINAS_ID, lasMeninas, lasMeninasSource } from "@/data/madrid/las-meninas";
import { ScanAudio } from "./scan-audio";

export type ResultOrigin = "matched" | "confirmed" | "catalogue";

export function ScanResult({
  artwork,
  origin,
  onReset,
}: {
  artwork: Artwork;
  origin: ResultOrigin;
  onReset: () => void;
}) {
  const { lang, loc, t } = useT();
  const { state } = useDemo();
  const copy = scanCopy[lang];
  const [detail, setDetail] = useState<number | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  const edition = artwork.id === LAS_MENINAS_ID ? lasMeninas : null;
  const museum = catalogueService.getCollection(artwork.collectionId);
  const status =
    origin === "matched"
      ? copy.identified
      : origin === "confirmed"
        ? copy.confirmed
        : copy.fromCatalogue;
  const hook = edition ? loc(edition.hook) : copy.firstLook;
  const metadata = [edition ? loc(edition.period) : artwork.genre, artwork.dateLabel]
    .filter(Boolean)
    .join(" · ");
  const storyLanguage = edition || artwork.translated !== false ? lang : "en";
  const recording = getAudioguide(artwork.id, lang);
  const audioLanguage = recording ? lang : storyLanguage;
  const story = edition ? loc(edition.story) : loc(artwork.summary);
  const observation = artwork.notice ? loc(artwork.notice) : null;
  const audio = recording?.paragraphs ?? [
    loc(artwork.title) + ".",
    story,
    ...(observation ? [observation] : []),
  ];
  const rate = state.draft.knowledge === "new" ? 0.9 : 1;
  const details = edition
    ? edition.details.map((item) => ({
        title: loc(item.title),
        text: loc(item.text),
        position: item.position,
      }))
    : [
        ...(observation ? [{ title: copy.observation, text: observation, position: null }] : []),
        ...(artwork.medium ? [{ title: copy.material, text: artwork.medium, position: null }] : []),
        { title: copy.comparison, text: copy.compareText, position: null },
      ];
  const expanded = detail === null ? null : details[detail];
  const sourceIds = edition ? [...artwork.sourceIds, lasMeninasSource.id] : artwork.sourceIds;
  return (
    <div className="mx-auto max-w-[1080px] px-4 py-5 sm:px-8 sm:py-8">
      <Button variant="ghost" size="touch-sm" className="mb-4 gap-2 pl-0" onClick={onReset}>
        <ArrowLeft aria-hidden /> {copy.another}
      </Button>
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-10">
        <div className="md:sticky md:top-28">
          <ArtworkImage
            artwork={artwork}
            size="hero"
            className="aspect-[5/4] max-h-[60dvh] md:aspect-[4/5]"
          />
        </div>
        <div className="space-y-7">
          <header>
            <p className="flex items-center gap-2 text-sm font-bold text-teal-text">
              {origin !== "catalogue" && <CircleCheck aria-hidden className="size-4" />} {status}
            </p>
            {metadata && (
              <p className="mt-4 text-xs font-bold tracking-[0.13em] text-ink-muted uppercase">
                {metadata}
              </p>
            )}
            <h1
              tabIndex={-1}
              ref={titleRef}
              className="mt-1 text-[36px] leading-[1.08] font-bold focus:outline-none sm:text-[52px]"
            >
              {loc(artwork.title)}
            </h1>
            <p className="mt-2 text-[16px] text-ink-muted">
              {[artwork.creator, museum?.venue?.officialName || (museum && loc(museum.title))]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </header>

          <section aria-label={hook} className="border-l-2 border-magenta pl-4">
            <h2 className="text-[23px] leading-snug">{hook}</h2>
            <p className="mt-2 leading-relaxed" lang={storyLanguage}>
              {story}
            </p>
            {edition && <p className="mt-3 font-medium leading-relaxed">{loc(edition.closing)}</p>}
          </section>

          <div>
            {lang === "es" && storyLanguage === "en" && (
              <p className="mb-2 text-sm text-ink-muted">
                {recording ? copy.catalogueEnglish : copy.contentEnglish}
              </p>
            )}
            <ScanAudio
              key={audioLanguage}
              paragraphs={audio}
              language={audioLanguage}
              rate={rate}
              {...(recording ? { recording } : {})}
            />
          </div>

          <section aria-labelledby="scan-closer-heading">
            <h2 id="scan-closer-heading" className="text-[22px]">
              {copy.closer}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {details.map((item, index) => (
                <Button
                  key={item.title}
                  variant={detail === index ? "default" : "outline"}
                  size="touch-sm"
                  aria-expanded={detail === index}
                  aria-controls={detail === index ? "scan-artwork-detail" : undefined}
                  onClick={() => setDetail(detail === index ? null : index)}
                >
                  <Eye aria-hidden /> {item.title}{" "}
                  <ChevronDown aria-hidden className={detail === index ? "rotate-180" : ""} />
                </Button>
              ))}
            </div>
            {expanded && (
              <div
                id="scan-artwork-detail"
                className="mt-3 flex items-start gap-4 rounded-lg bg-frame p-4"
              >
                {expanded.position && artwork.image && (
                  <span
                    aria-hidden
                    className="size-16 shrink-0 rounded bg-cover sm:size-20"
                    style={{
                      backgroundImage: `url("${artwork.image.url}")`,
                      backgroundSize: "340%",
                      backgroundPosition: expanded.position,
                    }}
                  />
                )}
                <p className="leading-relaxed">{expanded.text}</p>
              </div>
            )}
          </section>

          <AskPanel
            key={lang}
            title={copy.companion}
            artworkId={artwork.id}
            interests={toPreferences(state.draft).interests}
            knowledge={state.draft.knowledge}
            {...(edition
              ? {
                  prompts: edition.questions.map((q) => ({
                    label: loc(q.label),
                    reply: {
                      status: "answered" as const,
                      answerText: loc(q.answer),
                      sourceIds: [lasMeninasSource.id],
                      sample: false,
                      mode: "editorial" as const,
                    },
                  })),
                }
              : {})}
          />

          <SourcesSheet
            sourceIds={sourceIds}
            trigger={
              <Button variant="outline" size="touch-sm">
                {t("sources.title")}
              </Button>
            }
          />
        </div>
      </div>
    </div>
  );
}
