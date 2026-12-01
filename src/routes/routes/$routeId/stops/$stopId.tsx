import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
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
      { title: "Artwork stop — amuse" },
      {
        name: "description",
        content: "Artwork explanation, observation prompt and sample Q&A (design preview).",
      },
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
  const { state, setStopStatus } = useDemo();
  const why = useWhyLine();
  const plan = state.routes[routeId];
  const index = Number(stopId) - 1;
  const stop = plan?.stops[index];
  const artwork = stop ? catalogueService.getArtwork(stop.artworkId) : undefined;
  const [deeperOpen, setDeeperOpen] = useState(plan?.preferences.depth !== "concise");

  if (!plan || !stop || !artwork) {
    return (
      <Page>
        <StateMessage
          icon={<SearchX />}
          title={t("stop.notFound")}
          action={
            plan ? (
              <Link
                to="/routes/$routeId"
                params={{ routeId }}
                className={buttonVariants({ variant: "outline", size: "touch-sm" })}
              >
                {t("stop.backToRoute")}
              </Link>
            ) : (
              <Link to="/" className={buttonVariants({ variant: "outline", size: "touch-sm" })}>
                {t("nav.explore")}
              </Link>
            )
          }
        />
      </Page>
    );
  }

  const total = plan.stops.length;
  const room = artwork.roomId ? catalogueService.getRoom(artwork.roomId) : undefined;
  const isLast = index === total - 1;
  const toggleVisited = () =>
    setStopStatus(plan.id, index, stop.status === "visited" ? "planned" : "visited");
  const toggleSkipped = () =>
    setStopStatus(plan.id, index, stop.status === "skipped" ? "planned" : "skipped");

  return (
    <div className="mx-auto w-full max-w-[1200px] md:grid md:grid-cols-[1.15fr_1fr] md:gap-10 md:px-10 md:py-10">
      <div className="md:sticky md:top-24 md:self-start">
        <ArtworkImage
          artwork={artwork}
          size="hero"
          className="h-[52dvh] min-h-[280px] md:h-[calc(100dvh-160px)] md:rounded-2xl"
        />
      </div>

      <article className="px-5 pb-10 pt-5 md:px-0 md:pt-0">
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <Link
            to="/routes/$routeId"
            params={{ routeId: plan.id }}
            className="inline-flex min-h-11 items-center gap-1 hover:text-ink"
          >
            <ArrowLeft aria-hidden className="size-4" /> {t("stop.backToRoute")}
          </Link>
          <span aria-hidden>·</span>
          <span>{t("stop.of", { n: index + 1, total })}</span>
          <DemoBadge />
        </div>

        <h1 className="mt-2 text-[32px] leading-[38px] md:text-[40px] md:leading-[46px]">
          {loc(artwork.title)}
        </h1>
        <p className="mt-1 text-[17px] text-ink-muted">
          {artwork.creator ?? t("stop.unknownArtist")}
        </p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-sm ring-1 ring-line">
          {room ? loc(room.label) : "—"} · {t("common.minutes", { n: stop.viewingMinutes })}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            size="touch-sm"
            variant={stop.status === "visited" ? "outline" : "default"}
            onClick={toggleVisited}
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
            variant="ghost"
            onClick={toggleSkipped}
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

        <section className="mt-6 rounded-2xl bg-cobalt-soft p-4" aria-labelledby="why-title">
          <h2 id="why-title" className="font-sans text-sm font-semibold text-cobalt">
            {t("stop.why")}
          </h2>
          <p className="mt-1 text-[15px]">{why(stop, plan)}</p>
        </section>

        <p className="measure mt-6 text-[17px] leading-[28px]">{loc(artwork.summary)}</p>

        <section className="mt-6 border-l-2 border-cobalt pl-4" aria-labelledby="notice-title">
          <h2 id="notice-title" className="flex items-center gap-2 text-[20px] leading-[26px]">
            <Eye aria-hidden className="size-5 text-cobalt" /> {t("stop.notice")}
          </h2>
          <p className="measure mt-1 text-[16px] leading-[25px]">{loc(artwork.notice)}</p>
        </section>

        <div className="mt-6">
          <button
            type="button"
            aria-expanded={deeperOpen}
            aria-controls="deeper"
            onClick={() => setDeeperOpen((o) => !o)}
            className="flex min-h-11 items-center gap-1 font-medium text-cobalt"
          >
            {deeperOpen ? t("stop.deeperHide") : t("stop.deeper")}
            <ChevronDown
              aria-hidden
              className={cn("size-4 transition-transform duration-200", deeperOpen && "rotate-180")}
            />
          </button>
          {deeperOpen && (
            <p id="deeper" className="measure mt-1 text-[16px] leading-[25px] text-ink-muted">
              {loc(artwork.deeper)}
            </p>
          )}
        </div>

        <SourcesSheet
          sourceIds={artwork.sourceIds}
          trigger={
            <Button variant="outline" size="touch-sm" className="mt-4">
              <FileText aria-hidden /> {t("stop.sources")} · {artwork.sourceIds.length}
            </Button>
          }
        />

        <div className="mt-8">
          <AskPanel artworkId={artwork.id} interests={plan.preferences.interests} />
        </div>

        <nav
          className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5"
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
