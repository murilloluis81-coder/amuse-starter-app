import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Footprints, List, Map as MapIcon, Repeat, SearchX } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { DemoBadge } from "@/components/amuse/app-shell";
import { FinishVisitDialog, SaveRouteSheet, useWhyLine } from "@/components/amuse/route-parts";
import { RouteMap } from "@/components/amuse/route-map";
import { Breakdown, HydrationGate, Page, StateMessage, StatusPill } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { buildGraph, shortestMinutes } from "@/domain/route";
import type { RoutePlan } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { catalogueService, plannerService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/routes/$routeId/")({
  head: () => ({
    meta: [
      { title: "Your route — amuse" },
      { name: "description", content: "Ordered stops with estimated time (design preview)." },
    ],
  }),
  component: () => (
    <HydrationGate>
      <RouteOverview />
    </HydrationGate>
  ),
});

function RouteOverview() {
  const { routeId } = Route.useParams();
  const { t, loc } = useT();
  const { state, updateRoute, startRoute } = useDemo();
  const plan = state.routes[routeId];
  const [view, setView] = useState<"list" | "map">("list");

  if (!plan) {
    return (
      <Page>
        <StateMessage
          icon={<SearchX />}
          title={t("route.notFound")}
          action={
            <Link to="/plan" search={{ step: 1 }} className={buttonVariants({ size: "touch-sm" })}>
              {t("explore.plan")}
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

  function replace(index: number) {
    if (!plan) return;
    const result = plannerService.replace(plan, index);
    if (result.ok) {
      updateRoute(result.plan);
      const art = catalogueService.getArtwork(result.replacementId);
      toast(t("route.replaced", { title: art ? loc(art.title) : result.replacementId }));
    } else {
      toast(result.reason === "over-budget" ? t("route.replace.over") : t("route.replace.none"));
    }
  }

  return (
    <Page>
      <header className="grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <span>{collection ? loc(collection.title) : ""}</span>
            <DemoBadge />
            <span aria-hidden>·</span>
            <span>{plan.selection === "sample-plan" ? t("route.sample") : t("route.fixture")}</span>
          </div>
          <h1 className="mt-3 text-[32px] leading-[38px] md:text-[44px] md:leading-[50px]">
            {t("route.title")}
          </h1>
          <p className="mt-3 font-serif text-[28px] leading-[34px] text-cobalt">
            {t("common.about", { n: plan.breakdown.total })}
          </p>
          <p className="mt-1 text-[15px] text-ink-muted">
            {t("route.available", { n: plan.shortenedTo ?? plan.availableMinutes })}
            {spare > 0 && !plan.shortenedTo && <> · {t("route.unused", { n: spare })}</>} ·{" "}
            {t("route.stops", { n: plan.stops.length })}
          </p>
        </div>
        <div className="space-y-3">
          <Breakdown breakdown={plan.breakdown} />
          <p className="text-sm text-ink-muted">{t("route.scope")}</p>
        </div>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {finishedVisit ? (
          <Link
            to="/visits/$visitId"
            params={{ visitId: finishedVisit.id }}
            className={buttonVariants({ size: "touch" })}
          >
            {t("route.viewSummary")} <ArrowRight aria-hidden />
          </Link>
        ) : (
          <Link
            to="/routes/$routeId/stops/$stopId"
            params={{ routeId: plan.id, stopId: String(nextStop) }}
            onClick={() => startRoute(plan.id)}
            className={buttonVariants({ size: "touch" })}
          >
            {plan.started ? t("route.continue") : t("route.start")} <ArrowRight aria-hidden />
          </Link>
        )}
        <SaveRouteSheet routeId={plan.id} />
        {!plan.started && (
          <Link
            to="/plan"
            search={{ step: 4 }}
            className={buttonVariants({ variant: "ghost", size: "touch" })}
          >
            {t("route.edit")}
          </Link>
        )}
      </div>

      {plan.started && !finishedVisit && (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[15px] font-medium">
              {t("route.progress", { done, total: plan.stops.length })}
            </p>
            <FinishVisitDialog
              routeId={plan.id}
              trigger={
                <Button variant="outline" size="touch-sm">
                  {t("route.finish")}
                </Button>
              }
            />
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
            <div
              className="h-full rounded-full bg-cobalt"
              style={{ width: `${(done / plan.stops.length) * 100}%` }}
            />
          </div>
          <ShortenForm plan={plan} />
        </div>
      )}

      <div className="mt-8 flex gap-2 md:hidden" role="group" aria-label={t("route.map")}>
        <Button
          variant={view === "list" ? "default" : "outline"}
          size="touch-sm"
          aria-pressed={view === "list"}
          onClick={() => setView("list")}
        >
          <List aria-hidden /> {t("route.list")}
        </Button>
        <Button
          variant={view === "map" ? "default" : "outline"}
          size="touch-sm"
          aria-pressed={view === "map"}
          onClick={() => setView("map")}
        >
          <MapIcon aria-hidden /> {t("route.map")}
        </Button>
      </div>

      <div className="mt-6 grid gap-8 md:mt-10 md:grid-cols-[1.5fr_1fr]">
        <div className={cn(view === "map" && "hidden md:block")}>
          <StopList plan={plan} onReplace={replace} />
        </div>
        <aside
          className={cn("md:sticky md:top-24 md:self-start", view === "list" && "hidden md:block")}
        >
          <RouteMap plan={plan} />
        </aside>
      </div>
    </Page>
  );
}

function StopList({ plan, onReplace }: { plan: RoutePlan; onReplace: (i: number) => void }) {
  const { t, loc } = useT();
  const why = useWhyLine();
  const catalogue = catalogueService.getRouteCatalogue(plan.collectionId);
  const graph = buildGraph(catalogue?.edges ?? []);
  let prevRoom = plan.startRoomId;

  return (
    <ol className="space-y-0">
      {plan.stops.map((s, i) => {
        const art = catalogueService.getArtwork(s.artworkId);
        if (!art) return null;
        const walk = shortestMinutes(graph, prevRoom, art.roomId ?? "") ?? 0;
        prevRoom = art.roomId ?? prevRoom;
        const room = art.roomId ? catalogueService.getRoom(art.roomId) : undefined;
        return (
          <li key={`${s.artworkId}-${i}`}>
            <p className="flex items-center gap-2 py-2 pl-[22px] text-sm text-ink-muted">
              <span className="h-6 border-l-2 border-dashed border-control-line" aria-hidden />
              <Footprints aria-hidden className="size-4" />
              {i === 0 ? `${loc(catalogueService.getRoom(plan.startRoomId)!.label)} → ` : ""}
              {walk === 0 ? t("route.sameRoom") : t("route.walk", { n: walk })}
            </p>
            <div
              className={cn(
                "flex gap-4 rounded-2xl border border-line bg-surface p-3 sm:p-4",
                s.status === "skipped" && "opacity-70",
              )}
            >
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full font-serif text-[17px]",
                    s.status === "visited"
                      ? "bg-success text-primary-foreground"
                      : "bg-cobalt-soft text-cobalt",
                  )}
                >
                  {i + 1}
                </span>
              </div>
              <Link
                to="/routes/$routeId/stops/$stopId"
                params={{ routeId: plan.id, stopId: String(i + 1) }}
                className="shrink-0"
              >
                <ArtworkImage
                  artwork={art}
                  size="thumb"
                  className="size-20 rounded-[10px] sm:size-24"
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  to="/routes/$routeId/stops/$stopId"
                  params={{ routeId: plan.id, stopId: String(i + 1) }}
                  className="font-serif text-[19px] leading-6 hover:underline"
                >
                  {loc(art.title)}
                </Link>
                <p className="text-sm text-ink-muted">{art.creator ?? t("stop.unknownArtist")}</p>
                <p className="mt-1 text-sm">
                  {room ? loc(room.label) : "—"} · {t("common.minutes", { n: s.viewingMinutes })}
                </p>
                <p className="mt-1 text-sm text-ink-muted">{why(s, plan)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {plan.started && <StatusPill status={s.status} />}
                  {s.status === "planned" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="-ml-2 h-9 text-cobalt"
                      onClick={() => onReplace(i)}
                    >
                      <Repeat aria-hidden /> {t("route.replace")}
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
    const minutes = Number(value);
    const result = plannerService.shorten(plan, minutes, fromRoom);
    if (result.ok) {
      updateRoute(result.plan);
      setMessage(
        result.removed.length
          ? t("route.shorten.done", { n: result.removed.length })
          : t("route.shorten.same"),
      );
    } else {
      setMessage(
        result.reason === "nothing-fits" ? t("route.shorten.nothing") : t("plan.error.minutes"),
      );
    }
  }

  if (!plan.stops.some((s) => s.status === "planned")) return null;

  return (
    <div className="mt-4 border-t border-line pt-4">
      {!open ? (
        <Button
          variant="ghost"
          size="touch-sm"
          className="-ml-3 text-cobalt"
          onClick={() => setOpen(true)}
          aria-expanded={false}
        >
          {t("route.shorten")}
        </Button>
      ) : (
        <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="remaining" className="block text-[15px] font-medium">
              {t("route.shorten.q")}
            </label>
            <input
              id="remaining"
              inputMode="numeric"
              value={value}
              onChange={(e) => setValue(e.target.value.replace(/[^\d]/g, "").slice(0, 3))}
              className="mt-2 h-11 w-28 rounded-[10px] border border-control-line bg-surface px-3"
            />
          </div>
          <Button type="submit" size="touch-sm" disabled={!value}>
            {t("route.shorten.apply")}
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
