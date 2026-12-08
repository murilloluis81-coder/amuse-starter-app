import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Eye,
  FileText,
  ScanLine,
  SearchX,
} from "lucide-react";
import { useEffect } from "react";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { AskPanel } from "@/components/amuse/ask-panel";
import { Explanation } from "@/components/amuse/explanation";
import { ListenButton } from "@/components/amuse/listen-button";
import { FinishVisitDialog, useWhyLine } from "@/components/amuse/route-parts";
import { SourcesSheet } from "@/components/amuse/sources-sheet";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { getAudioguide } from "@/data/madrid/audioguides";
import { Button, buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/routes/$routeId/stops/$stopId")({
  head: () => ({
    meta: [
      { title: "Artwork — amuse" },
      { name: "description", content: "Artwork guide: listen, look closer and ask questions." },
    ],
  }),
  component: () => (
    <HydrationGate>
      <KeyedStop />
    </HydrationGate>
  ),
});

/** Remount per stop so expand state and the Q&A thread never carry over between artworks. */
function KeyedStop() {
  const { routeId, stopId } = Route.useParams();
  return <StopPage key={`${routeId}-${stopId}`} />;
}

function StopPage() {
  const { routeId, stopId } = Route.useParams();
  const { t, loc, lang } = useT();
  const { state, setStopStatus, toggleSavedArtwork, setCurrentStop, startRoute } = useDemo();
  const why = useWhyLine();
  const plan = state.routes[routeId];
  const index = Number(stopId) - 1;
  const stop = plan?.stops[index];
  const artwork = stop ? catalogueService.getArtwork(stop.artworkId) : undefined;

  // Remember where the visitor is, so Visit / Scan / back always return here.
  useEffect(() => {
    if (plan && stop) {
      if (!plan.started) startRoute(plan.id);
      setCurrentStop(plan.id, index);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan?.id, index, Boolean(stop)]);

  if (!plan || !stop || !artwork) {
    return (
      <Page>
        <StateMessage
          icon={<SearchX />}
          title={t("stop.notFound")}
          action={
            <Link
              to={plan ? "/routes/$routeId" : "/"}
              params={{ routeId }}
              className={buttonVariants({ variant: "outline", size: "touch-sm" })}
            >
              {plan ? t("stop.backToPlan") : t("visit.empty.cta")}
            </Link>
          }
        />
      </Page>
    );
  }

  const total = plan.stops.length;
  const done = plan.stops.filter((s) => s.status !== "planned").length;
  const room = artwork.roomId ? catalogueService.getRoom(artwork.roomId) : undefined;
  const isLast = index === total - 1;
  const saved = state.savedArtworkIds.includes(artwork.id);
  const explored = stop.status === "visited";
  const meta = [artwork.dateLabel, artwork.medium].filter(Boolean).join(" · ");
  const narration = [
    loc(artwork.title),
    artwork.creator ?? "",
    loc(artwork.summary),
    artwork.notice ? `${t("stop.notice")}. ${loc(artwork.notice)}` : "",
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <div className="pb-28">
      {/* Progress: where you are in the visit */}
      <div className="sticky top-16 z-30 border-b border-line bg-canvas md:top-[72px]">
        <div className="mx-auto flex max-w-[1280px] items-center gap-3 px-5 py-2 md:px-12">
          <Link
            to="/routes/$routeId"
            params={{ routeId: plan.id }}
            className="inline-flex min-h-11 items-center gap-1 text-[14px] text-ink-muted hover:text-ink"
          >
            <ArrowLeft aria-hidden className="size-4" /> {t("stop.backToPlan")}
          </Link>
          <span className="ml-auto text-[13px] font-medium tabular-nums">
            {t("stop.of", { n: index + 1, total })}
          </span>
        </div>
        <div className="h-1 bg-line" aria-hidden>
          <div
            className="h-full bg-teal transition-[width] duration-200"
            style={{ width: `${(done / total) * 100}%` }}
          />
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1280px] md:grid md:grid-cols-[1.2fr_1fr] md:gap-12 md:px-12 md:py-8">
        <div className="md:sticky md:top-32 md:self-start">
          <ArtworkImage
            artwork={artwork}
            size="hero"
            className="h-[52dvh] min-h-[300px] md:h-[calc(100dvh-220px)]"
          />
        </div>

        <article className="px-5 pt-5 md:px-0 md:pt-0">
          <h1 className="text-[32px] leading-[1.12] md:text-[40px]">{loc(artwork.title)}</h1>
          <p className="mt-1 text-[17px]">{artwork.creator ?? t("stop.unknownArtist")}</p>
          {meta && <p className="text-[14px] text-ink-muted">{meta}</p>}
          <p className="mt-2 flex flex-wrap items-center gap-x-3 text-[14px] text-ink-muted">
            <span>
              {room ? loc(room.label) : t("stop.noRoom")} ·{" "}
              {t("common.minutes", { n: stop.viewingMinutes })}
            </span>
            <SourcesSheet
              sourceIds={artwork.sourceIds}
              trigger={
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center gap-1 text-cobalt underline underline-offset-2"
                >
                  <FileText aria-hidden className="size-4" /> {t("stop.sources")}
                </button>
              }
            />
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              size="touch-sm"
              variant="outline"
              onClick={() => setStopStatus(plan.id, index, explored ? "planned" : "visited")}
              aria-pressed={explored}
              className={cn(explored && "border-success bg-success/10 text-success")}
            >
              <Check aria-hidden /> {explored ? t("stop.visited") : t("stop.markVisited")}
            </Button>
            <Button
              size="touch-sm"
              variant="outline"
              onClick={() => toggleSavedArtwork(artwork.id)}
              aria-pressed={saved}
              className={cn(saved && "border-magenta text-magenta")}
            >
              {saved ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
              {saved ? t("stop.saved") : t("stop.save")}
            </Button>
          </div>

          <section className="mt-6 border-t border-line pt-4" aria-labelledby="why-title">
            <h2 id="why-title" className="text-[13px] font-bold tracking-normal text-teal-text">
              {t("stop.why")}
            </h2>
            <p className="mt-0.5 text-[15px]">{why(stop, plan)}</p>
          </section>

          <div className="mt-5">
            <Explanation artwork={artwork} knowledge={state.draft.knowledge} />
          </div>

          {artwork.notice && (
            <section className="mt-6 border-l-2 border-cobalt pl-4" aria-labelledby="notice-title">
              <h2 id="notice-title" className="flex items-center gap-2 text-[20px] leading-[1.25]">
                <Eye aria-hidden className="size-5 text-cobalt" /> {t("stop.notice")}
              </h2>
              <p className="measure mt-1 text-[16px] leading-[1.5]">{loc(artwork.notice)}</p>
            </section>
          )}

          <div className="mt-10">
            <AskPanel
              artworkId={artwork.id}
              interests={plan.preferences.interests}
              knowledge={state.draft.knowledge}
            />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-[14px]">
            {index > 0 ? (
              <Link
                to="/routes/$routeId/stops/$stopId"
                params={{ routeId: plan.id, stopId: String(index) }}
                className="inline-flex min-h-11 items-center gap-1 text-ink-muted hover:text-ink"
              >
                <ArrowLeft aria-hidden className="size-4" /> {t("stop.prev")}
              </Link>
            ) : (
              <span />
            )}
            {stop.status !== "visited" && (
              <button
                type="button"
                onClick={() =>
                  setStopStatus(plan.id, index, stop.status === "skipped" ? "planned" : "skipped")
                }
                className="min-h-11 text-ink-muted underline underline-offset-2"
              >
                {stop.status === "skipped" ? t("stop.undoSkip") : t("stop.skip")}
              </button>
            )}
          </div>
        </article>
      </div>

      {/* Visit actions: always within thumb reach */}
      <nav
        aria-label={t("visit.actions")}
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas"
      >
        <div className="mx-auto flex max-w-[1280px] items-center gap-1 px-3 py-2 md:px-12">
          <ListenButton text={narration} recording={getAudioguide(artwork.id, lang)} />
          <Link
            to="/scan"
            className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-[6px] px-3 text-[12px] font-medium text-ink"
          >
            <ScanLine aria-hidden className="size-5" />
            {t("visit.scan")}
          </Link>
          <div className="ml-auto">
            {isLast ? (
              <FinishVisitDialog
                routeId={plan.id}
                trigger={<Button size="touch">{t("stop.finish")}</Button>}
              />
            ) : (
              <Link
                to="/routes/$routeId/stops/$stopId"
                params={{ routeId: plan.id, stopId: String(index + 2) }}
                className={buttonVariants({ size: "touch" })}
              >
                {t("stop.next")} <ArrowRight aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}
