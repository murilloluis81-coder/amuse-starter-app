import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Eye,
  FileText,
  SearchX,
  SkipForward,
  Undo2,
} from "lucide-react";
import { useState } from "react";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { AskPanel } from "@/components/amuse/ask-panel";
import { DemoBadge } from "@/components/amuse/app-shell";
import { FinishVisitDialog, useWhyLine } from "@/components/amuse/route-parts";
import { SourcesSheet } from "@/components/amuse/sources-sheet";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/routes/$routeId/stops/$stopId")({
  head: () => ({
    meta: [
      { title: "Artwork — amuse" },
      { name: "description", content: "Artwork guide with sample Q&A (design preview)." },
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
  const { t, loc } = useT();
  const { state, setStopStatus, toggleSavedArtwork } = useDemo();
  const why = useWhyLine();
  const plan = state.routes[routeId];
  const index = Number(stopId) - 1;
  const stop = plan?.stops[index];
  const artwork = stop ? catalogueService.getArtwork(stop.artworkId) : undefined;
  const [simple, setSimple] = useState(state.draft.knowledge === "new");
  const [deeper, setDeeper] = useState(false);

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
  const room = artwork.roomId ? catalogueService.getRoom(artwork.roomId) : undefined;
  const isLast = index === total - 1;
  const saved = state.savedArtworkIds.includes(artwork.id);
  const meta = [artwork.dateLabel, artwork.medium].filter(Boolean).join(" · ");

  return (
    <div className="mx-auto w-full max-w-[1280px] md:grid md:grid-cols-[1.2fr_1fr] md:gap-12 md:px-12 md:py-10">
      <div className="md:sticky md:top-24 md:self-start">
        <ArtworkImage
          artwork={artwork}
          size="hero"
          className="h-[50dvh] min-h-[280px] md:h-[calc(100dvh-160px)]"
        />
      </div>

      <article className="px-5 pb-10 pt-5 md:px-0 md:pt-0">
        <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
          <Link
            to="/routes/$routeId"
            params={{ routeId: plan.id }}
            className="inline-flex min-h-11 items-center gap-1 hover:text-ink"
          >
            <ArrowLeft aria-hidden className="size-4" /> {t("stop.backToPlan")}
          </Link>
          <span aria-hidden>·</span>
          <span>{t("stop.of", { n: index + 1, total })}</span>
          <DemoBadge />
        </div>

        <h1 className="mt-2 text-[32px] leading-[1.12] md:text-[40px]">{loc(artwork.title)}</h1>
        <p className="mt-1 text-[17px]">{artwork.creator ?? t("stop.unknownArtist")}</p>
        {meta && <p className="text-[14px] text-ink-muted">{meta}</p>}
        <p className="mt-2 flex flex-wrap items-center gap-x-3 text-[14px] text-ink-muted">
          <span>
            {room ? loc(room.label) : "—"} · {t("common.minutes", { n: stop.viewingMinutes })}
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
            variant={stop.status === "visited" ? "outline" : "default"}
            onClick={() =>
              setStopStatus(plan.id, index, stop.status === "visited" ? "planned" : "visited")
            }
            aria-pressed={stop.status === "visited"}
            className={cn(stop.status === "visited" && "border-success text-success")}
          >
            {stop.status === "visited" ? (
              <>
                <Check aria-hidden /> {t("stop.visited")} ·{" "}
                <Undo2 aria-hidden className="!size-3.5" /> {t("stop.undo")}
              </>
            ) : (
              t("stop.markVisited")
            )}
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
          <Button
            size="touch-sm"
            variant="ghost"
            onClick={() =>
              setStopStatus(plan.id, index, stop.status === "skipped" ? "planned" : "skipped")
            }
            aria-pressed={stop.status === "skipped"}
          >
            {stop.status === "skipped" ? (
              <>
                {t("stop.skipped")} · <Undo2 aria-hidden className="!size-3.5" /> {t("stop.undo")}
              </>
            ) : (
              <>
                <SkipForward aria-hidden /> {t("stop.skip")}
              </>
            )}
          </Button>
        </div>

        <section className="mt-6 border-t border-line pt-4" aria-labelledby="why-title">
          <h2 id="why-title" className="text-[13px] font-bold tracking-normal text-teal-text">
            {t("stop.why")}
          </h2>
          <p className="mt-0.5 text-[15px]">{why(stop, plan)}</p>
        </section>

        <p className="measure mt-5 text-[17px] leading-[1.55]" aria-live="polite">
          {simple ? loc(artwork.simple) : loc(artwork.summary)}
        </p>

        <div className="mt-3 flex flex-wrap gap-x-5">
          <button
            type="button"
            aria-pressed={simple}
            onClick={() => setSimple((v) => !v)}
            className="min-h-11 text-[15px] font-medium text-cobalt underline underline-offset-2"
          >
            {simple ? t("stop.simplerHide") : t("stop.simpler")}
          </button>
          <button
            type="button"
            aria-expanded={deeper}
            aria-controls="deeper"
            onClick={() => setDeeper((v) => !v)}
            className="min-h-11 text-[15px] font-medium text-cobalt underline underline-offset-2"
          >
            {deeper ? t("stop.deeperHide") : t("stop.deeper")}
          </button>
        </div>
        {deeper && (
          <p id="deeper" className="measure mt-2 text-[16px] leading-[1.5] text-ink-muted">
            {loc(artwork.deeper)}
          </p>
        )}

        <section className="mt-6 border-l-2 border-cobalt pl-4" aria-labelledby="notice-title">
          <h2 id="notice-title" className="flex items-center gap-2 text-[20px] leading-[1.25]">
            <Eye aria-hidden className="size-5 text-cobalt" /> {t("stop.notice")}
          </h2>
          <p className="measure mt-1 text-[16px] leading-[1.5]">{loc(artwork.notice)}</p>
        </section>

        <div className="mt-10">
          <AskPanel artworkId={artwork.id} interests={plan.preferences.interests} />
        </div>

        <nav
          className="mt-10 flex items-center justify-between gap-3 border-t border-line pt-5"
          aria-label={t("stop.of", { n: index + 1, total })}
        >
          {index > 0 ? (
            <Link
              to="/routes/$routeId/stops/$stopId"
              params={{ routeId: plan.id, stopId: String(index) }}
              className={buttonVariants({ variant: "ghost", size: "touch-sm" })}
            >
              <ArrowLeft aria-hidden /> {t("stop.prev")}
            </Link>
          ) : (
            <span />
          )}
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
        </nav>
      </article>
    </div>
  );
}
