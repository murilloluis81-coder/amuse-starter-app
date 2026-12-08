import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Footprints, List, Map as MapIcon, Repeat, SearchX } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { DataBadge } from "@/components/amuse/app-shell";
import { FinishVisitDialog, SaveRouteSheet, useWhyLine } from "@/components/amuse/route-parts";
import { RouteMap } from "@/components/amuse/route-map";
import { Breakdown, HydrationGate, Page, StateMessage, StatusPill } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { interestOptions } from "@/data/quiz-config";
import { explorationOptions } from "@/data/survey-config";
import { buildGraph, shortestMinutes } from "@/domain/route";
import type { RoutePlan } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { catalogueService, plannerService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/routes/$routeId/")({
  head: () => ({
    meta: [
      { title: "Your visit — amuse" },
      {
        name: "description",
        content: "Ordered artwork stops with estimated time (design preview).",
      },
    ],
  }),
  component: () => (
    <HydrationGate>
      <VisitPlan />
    </HydrationGate>
  ),
});

function VisitPlan() {
  const { routeId } = Route.useParams();
  const { t, loc } = useT();
  const navigate = useNavigate();
  const { state, updateRoute, startRoute, setDraft } = useDemo();
  const plan = state.routes[routeId];
  const [view, setView] = useState<"list" | "map">("list");

  if (!plan) {
    return (
      <Page>
        <StateMessage
          icon={<SearchX />}
          title={t("visit.notFound")}
          action={
            <Link to="/plan" className={buttonVariants({ size: "touch-sm" })}>
              {t("visit.empty.cta")}
            </Link>
          }
        />
      </Page>
    );
  }

  const collection = catalogueService.getCollection(plan.collectionId);
  const done = plan.stops.filter((s) => s.status !== "planned").length;
  const firstPlanned = plan.stops.findIndex((s) => s.status === "planned");
  const nextStop = firstPlanned === -1 ? plan.stops.length : firstPlanned + 1;
  const spare = plan.availableMinutes - plan.breakdown.total;
  const finishedVisit = Object.values(state.visits).find((v) => v.routeId === plan.id);
  const hasMap = plan.breakdown.walkingKnown;

  function replace(index: number) {
    if (!plan) return;
    const result = plannerService.replace(plan, index);
    if (result.ok) {
      updateRoute(result.plan);
      const art = catalogueService.getArtwork(result.replacementId);
      toast(t("visit.replaced", { title: art ? loc(art.title) : result.replacementId }));
    } else {
      toast(result.reason === "over-budget" ? t("visit.replaceOver") : t("visit.replaceNone"));
    }
  }

  const editAnswers = () =>
    navigate({ to: "/plan", search: { branch: state.draft.branch ?? "known", step: "review" } });
  const changeMuseum = () => {
    setDraft({ branch: "known", venueId: null });
    void navigate({ to: "/plan", search: { branch: "known", step: "venue" } });
  };

  return (
    <Page>
      <header className="grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
            <span>{t("visit.collection")}</span>
            <span aria-hidden>·</span>
            <span>
              {plan.selection === "sample-plan"
                ? t("visit.sample")
                : collection?.demo
                  ? t("visit.fixture")
                  : t("visit.matchedReal")}
            </span>
            {collection && <DataBadge status={collection.dataStatus} />}
          </div>
          <h1 className="mt-2 text-[32px] leading-[1.12] md:text-[44px]">
            {t("visit.title", { museum: collection ? loc(collection.title) : "" })}
          </h1>
          <p className="mt-4 text-[28px] font-bold leading-[1.1] tracking-[-0.03em] text-cobalt md:text-[36px]">
            {t("common.about", { n: plan.breakdown.total })}
          </p>
          <p className="mt-1 text-[15px] text-ink-muted">
            {t("visit.available", { n: plan.shortenedTo ?? plan.availableMinutes })}
            {spare > 0 && !plan.shortenedTo && <> · {t("visit.unused", { n: spare })}</>} ·{" "}
            {t("visit.stops", { n: plan.stops.length })}
          </p>
        </div>
        <div className="space-y-3">
          <Breakdown breakdown={plan.breakdown} />
          <p className="text-[13px] text-ink-muted">
            {plan.breakdown.walkingKnown ? t("visit.scope") : t("visit.walkingUnknown")}
          </p>
        </div>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {finishedVisit ? (
          <Link
            to="/visits/$visitId"
            params={{ visitId: finishedVisit.id }}
            className={buttonVariants({ size: "touch" })}
          >
            {t("visit.viewSummary")} <ArrowRight aria-hidden />
          </Link>
        ) : (
          <Link
            to="/routes/$routeId/stops/$stopId"
            params={{ routeId: plan.id, stopId: String(nextStop) }}
            onClick={() => startRoute(plan.id)}
            className={buttonVariants({ size: "touch" })}
          >
            {plan.started ? t("visit.continue") : t("visit.start")} <ArrowRight aria-hidden />
          </Link>
        )}
        <SaveRouteSheet routeId={plan.id} />
      </div>
      <div className="mt-2 flex flex-wrap gap-x-5">
        <WhySheet plan={plan} />
        {!plan.started && (
          <>
            <Button variant="link" className="h-11 px-0 text-[15px]" onClick={editAnswers}>
              {t("visit.editAnswers")}
            </Button>
            <Button variant="link" className="h-11 px-0 text-[15px]" onClick={changeMuseum}>
              {t("visit.changeMuseum")}
            </Button>
          </>
        )}
      </div>

      {plan.started && !finishedVisit && (
        <div className="mt-6 border-y border-line py-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[15px] font-bold">
              {t("visit.progress", { done, total: plan.stops.length })}
            </p>
            <FinishVisitDialog
              routeId={plan.id}
              trigger={
                <Button variant="outline" size="touch-sm">
                  {t("visit.finish")}
                </Button>
              }
            />
          </div>
          <div className="mt-3 h-1 bg-line" aria-hidden>
            <div
              className="h-full bg-teal"
              style={{ width: `${(done / plan.stops.length) * 100}%` }}
            />
          </div>
          <ShortenForm plan={plan} />
        </div>
      )}

      {hasMap && (
        <div className="mt-8 flex gap-2 md:hidden" role="group" aria-label={t("visit.map")}>
          <Button
            variant={view === "list" ? "default" : "outline"}
            size="touch-sm"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
          >
            <List aria-hidden /> {t("visit.list")}
          </Button>
          <Button
            variant={view === "map" ? "default" : "outline"}
            size="touch-sm"
            aria-pressed={view === "map"}
            onClick={() => setView("map")}
          >
            <MapIcon aria-hidden /> {t("visit.map")}
          </Button>
        </div>
      )}

      <div className={cn("mt-6 grid gap-10 md:mt-10", hasMap && "md:grid-cols-[1.6fr_1fr]")}>
        <div className={cn(view === "map" && "hidden md:block")}>
          <StopList plan={plan} onReplace={replace} />
        </div>
        {hasMap && (
          <aside
            className={cn(
              "md:sticky md:top-24 md:self-start",
              view === "list" && "hidden md:block",
            )}
          >
            <RouteMap plan={plan} />
          </aside>
        )}
      </div>
    </Page>
  );
}

function WhySheet({ plan }: { plan: RoutePlan }) {
  const { t, loc } = useT();
  const { state } = useDemo();
  const themes = plan.preferences.interests
    .map((id) => interestOptions.find((o) => o.id === id))
    .filter((o) => o !== undefined)
    .map((o) => loc(o.label).toLowerCase());
  const exploration = explorationOptions.find((o) => o.id === state.draft.exploration);
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="link" className="h-11 px-0 text-[15px]">
          {t("visit.why")}
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="mx-auto max-w-xl rounded-t-[16px] bg-surface">
        <SheetHeader className="text-left">
          <SheetTitle className="text-2xl font-bold">{t("visit.why")}</SheetTitle>
          <SheetDescription>{t("visit.whyIntro")}</SheetDescription>
        </SheetHeader>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px]">
          <li>
            {themes.length
              ? t("visit.whyThemes", { themes: themes.join(", ") })
              : t("visit.whyOpen")}
          </li>
          {exploration && (
            <li>
              {t("visit.whyPace", {
                exploration: loc(exploration.label),
                n: plan.stops[0]?.viewingMinutes ?? 0,
              })}
            </li>
          )}
          <li>{t("visit.whyTime", { n: plan.availableMinutes })}</li>
        </ul>
      </SheetContent>
    </Sheet>
  );
}

function StopList({ plan, onReplace }: { plan: RoutePlan; onReplace: (i: number) => void }) {
  const { t, loc } = useT();
  const why = useWhyLine();
  const catalogue = catalogueService.getRouteCatalogue(plan.collectionId);
  const graph = buildGraph(catalogue?.edges ?? []);
  let prevRoom = plan.startRoomId;

  return (
    <ol className="border-t border-line">
      {plan.stops.map((s, i) => {
        const art = catalogueService.getArtwork(s.artworkId);
        if (!art) return null;
        const walk = shortestMinutes(graph, prevRoom, art.roomId ?? "") ?? 0;
        prevRoom = art.roomId ?? prevRoom;
        const room = art.roomId ? catalogueService.getRoom(art.roomId) : undefined;
        const href = { routeId: plan.id, stopId: String(i + 1) };
        return (
          <li key={`${s.artworkId}-${i}`} className="border-b border-line">
            {plan.breakdown.walkingKnown && (
              <p className="flex items-center gap-2 pt-3 text-[13px] text-ink-muted">
                <Footprints aria-hidden className="size-4" />
                {i === 0 ? `${loc(catalogueService.getRoom(plan.startRoomId)!.label)} → ` : ""}
                {walk === 0 ? t("visit.sameRoom") : t("visit.walk", { n: walk })}
              </p>
            )}
            <div className={cn("flex gap-4 py-4", s.status === "skipped" && "opacity-60")}>
              <span
                className={cn(
                  "w-6 shrink-0 pt-0.5 text-[20px] font-bold tabular-nums",
                  s.status === "visited" ? "text-success" : "text-ink",
                )}
              >
                {i + 1}
              </span>
              <Link to="/routes/$routeId/stops/$stopId" params={href} className="shrink-0">
                <ArtworkImage
                  artwork={art}
                  size="thumb"
                  className="size-20 sm:size-24"
                  creditLinks={false}
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  to="/routes/$routeId/stops/$stopId"
                  params={href}
                  className="text-[18px] font-bold leading-[1.25] tracking-[-0.02em] hover:text-cobalt"
                >
                  {loc(art.title)}
                </Link>
                <p className="text-[14px] text-ink-muted">
                  {art.creator ?? t("stop.unknownArtist")}
                </p>
                <p className="mt-1 text-[14px]">
                  {room ? loc(room.label) : t("stop.noRoom")} ·{" "}
                  {t("common.minutes", { n: s.viewingMinutes })}
                </p>
                <p className="mt-1 text-[14px] text-teal-text">{why(s, plan)}</p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  {plan.started && <StatusPill status={s.status} />}
                  {s.status === "planned" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="-ml-3 h-10 text-cobalt"
                      onClick={() => onReplace(i)}
                    >
                      <Repeat aria-hidden /> {t("visit.replace")}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function ShortenForm({ plan }: { plan: RoutePlan }) {
  const { t } = useT();
  const { updateRoute } = useDemo();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  // Replanning starts from the room of the last completed or skipped stop (or the entrance).
  const lastDone = [...plan.stops].reverse().find((s) => s.status !== "planned");
  const fromRoom =
    (lastDone && catalogueService.getArtwork(lastDone.artworkId)?.roomId) ?? plan.startRoomId;

  function submit(e: FormEvent) {
    e.preventDefault();
    const result = plannerService.shorten(plan, Number(value), fromRoom);
    if (result.ok) {
      updateRoute(result.plan);
      setMessage(
        result.removed.length
          ? t("visit.shortenDone", { n: result.removed.length })
          : t("visit.shortenSame"),
      );
    } else {
      setMessage(result.reason === "nothing-fits" ? t("visit.shortenNothing") : t("error.minutes"));
    }
  }

  if (!plan.stops.some((s) => s.status === "planned")) return null;

  return (
    <div className="mt-3">
      {!open ? (
        <Button variant="link" className="h-11 px-0 text-[15px]" onClick={() => setOpen(true)}>
          {t("visit.shorten")}
        </Button>
      ) : (
        <form onSubmit={submit} className="flex flex-wrap items-end gap-3 pt-2">
          <div>
            <label htmlFor="remaining" className="block text-[15px] font-medium">
              {t("visit.shortenQ")}
            </label>
            <input
              id="remaining"
              inputMode="numeric"
              value={value}
              onChange={(e) => setValue(e.target.value.replace(/[^\d]/g, "").slice(0, 3))}
              className="mt-2 h-11 w-28 rounded-[6px] border border-control-line bg-canvas px-3"
            />
          </div>
          <Button type="submit" size="touch-sm" disabled={!value}>
            {t("visit.shortenApply")}
          </Button>
        </form>
      )}
      {message && (
        <p role="status" className="mt-3 text-[15px] text-ink-muted">
          {message}
        </p>
      )}
    </div>
  );
}
