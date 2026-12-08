import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Plus, Search } from "lucide-react";
import { useState } from "react";

import { DataBadge } from "@/components/amuse/app-shell";
import { Page } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import type { Collection } from "@/domain/types";
import { OPERA_ID } from "@/data/opera";
import { REINA_ID } from "@/data/reina";
import { isAlbarranId } from "@/data/albarran";
import { cityLabel, DESTINATIONS, inDestination, resolveDestination } from "@/domain/destination";
import { SourceImage } from "@/components/amuse/source-image";
import { coverFor } from "@/data/discover-covers";
import { normalize } from "@/lib/text";
import { useT } from "@/i18n/use-t";
import { venueLabel } from "@/i18n/venue-label";
import { catalogueService } from "@/services";
import { cn } from "@/lib/utils";
import { useDemo } from "@/state/demo-store";
import { Tour } from "@/components/amuse/tour";
import { PaintFold, TAB_PAINT } from "@/components/amuse/paint";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "amuse — Plan your museum visit in Madrid" },
      { name: "description", content: "Madrid museums and guided visits in amuse." },
      { property: "og:title", content: "amuse — Plan your museum visit in Madrid" },
      {
        property: "og:description",
        content: "Explore Madrid museums, galleries and self-guided visits.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Discover,
});

const PAGE = 20;

function Discover() {
  const { t, loc, lang } = useT();
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [tour, setTour] = useState(false);
  const [openFold, setOpenFold] = useState<"how" | "guided" | "more" | null>("guided");
  const fold = (k: "how" | "guided" | "more") => ({
    open: openFold === k || (Boolean(q) && k !== "how"),
    onToggle: () => setOpenFold((cur) => (cur === k ? null : k)),
  });
  const { state, hydrated, setDraft } = useDemo();
  const active = state.activeRouteId ? state.routes[state.activeRouteId] : undefined;
  const activeVenue = active ? catalogueService.getCollection(active.collectionId) : undefined;
  const q = normalize(query);
  // Typing a destination (Maó, Mahón, Menorca, Madrid) switches the city instead of filtering text.
  const typedCity = resolveDestination(query);
  const destination = typedCity ?? resolveDestination(state.draft.destination) ?? "madrid";
  const matches = (c: Collection) =>
    !q ||
    Boolean(typedCity) ||
    normalize(`${c.title.en} ${c.title.es} ${c.subtitle.en} ${c.venue?.address ?? ""}`).includes(q);
  const all = catalogueService
    .listCollections()
    .filter((c) => inDestination(c, destination) && matches(c));
  const hasLookingGuides = (c: Collection) =>
    c.id === OPERA_ID || c.id === REINA_ID || isAlbarranId(c.id);
  const guided = all.filter((c) => c.coverageLevel !== "discovery" || hasLookingGuides(c));
  const more = all.filter((c) => c.coverageLevel === "discovery" && !hasLookingGuides(c));
  const visible = showAll || q ? more : more.slice(0, PAGE);

  return (
    <Page className="pt-6 md:pt-10">
      <section id="welcome" aria-labelledby="welcome-title" className="max-w-[640px] pr-16 md:pr-0">
        <h1 id="welcome-title" className="text-[32px] leading-[1.12] md:text-[44px]">
          {t("home.title")}
        </h1>
        <p className="mt-3 text-[16px] text-ink-muted md:text-[17px]">{t("home.lead")}</p>
      </section>
      <div className="mt-6 flex max-w-[640px] flex-col gap-3 sm:flex-row sm:items-center">
        <Link
          to="/plan"
          className={cn(
            buttonVariants({ size: "touch" }),
            "w-full bg-ink text-canvas hover:bg-ink/90 sm:w-auto",
          )}
        >
          <Plus aria-hidden /> {t("feed.plan")}
        </Link>
        <a
          href="#browse"
          className="min-h-11 content-center text-center text-[15px] font-medium underline underline-offset-4 sm:text-left"
        >
          {t("home.browse")}
        </a>
      </div>
      {hydrated && active && (
        <div className="mt-4 flex max-w-[640px] items-center justify-between gap-3 rounded-[6px] border border-ink px-4 py-3">
          <div className="min-w-0">
            <p className="text-[15px] font-bold">{t("home.resumeNote")}</p>
            {activeVenue && (
              <p className="truncate text-[14px] text-ink-muted">{loc(activeVenue.title)}</p>
            )}
          </div>
          <Link
            to="/routes/$routeId"
            params={{ routeId: active.id }}
            className={buttonVariants({
              variant: "outline",
              size: "touch-sm",
              className: "shrink-0",
            })}
          >
            {t("feed.resume")} <ArrowRight aria-hidden />
          </Link>
        </div>
      )}
      <div className="mt-8 max-w-[640px] border-t border-line">
        <PaintFold id="how" title={t("home.how")} paint={TAB_PAINT["/plan"]} {...fold("how")}>
          <ol className="mt-3 grid gap-2 sm:grid-cols-3">
            {(["home.step1", "home.step2", "home.step3"] as const).map((k, n) => (
              <li key={k} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-[15px]">
                <span
                  aria-hidden
                  className="grid size-6 place-items-center rounded-full bg-ink text-[13px] font-bold text-canvas"
                >
                  {n + 1}
                </span>
                <span className="min-w-0">{t(k)}</span>
              </li>
            ))}
          </ol>
          <Button variant="link" className="mt-2 h-11 px-0" onClick={() => setTour(true)}>
            {t("home.tour")}
          </Button>
        </PaintFold>
      </div>
      <Tour open={tour} onClose={() => setTour(false)} />

      <h2 id="browse" className="mt-10 scroll-mt-20 text-[24px] leading-[1.2] md:text-[30px]">
        {t("discover.title")}
      </h2>
      <p className="mt-2 max-w-[640px] text-[15px] text-ink-muted">{t("discover.lead")}</p>

      <div role="group" aria-label="Destination" className="mt-6 flex flex-wrap gap-2">
        {DESTINATIONS.map((d) => (
          <Button
            key={d.id}
            variant={destination === d.id ? "default" : "outline"}
            size="touch-sm"
            aria-pressed={destination === d.id}
            onClick={() => {
              setQuery("");
              setDraft({ destination: d.id });
            }}
          >
            {d.label}
          </Button>
        ))}
      </div>

      <div className="relative mt-4 max-w-md">
        <label htmlFor="discover-search" className="sr-only">
          {t("discover.search")}
        </label>
        <Search
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-ink-muted"
        />
        <input
          id="discover-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("discover.search")}
          className="h-12 w-full rounded-[6px] border border-control-line bg-canvas pl-10 pr-3 text-[16px]"
        />
      </div>

      {all.length === 0 && (
        <div className="mt-10">
          <p className="text-ink-muted">{t("discover.empty")}</p>
          <Button variant="outline" size="touch-sm" className="mt-3" onClick={() => setQuery("")}>
            {t("discover.clear")}
          </Button>
        </div>
      )}

      {guided.length > 0 && (
        <div className="mt-8 border-t border-line">
          <PaintFold
            id="guided"
            title={t("discover.guided")}
            meta={guided.length}
            {...fold("guided")}
          >
            <ul className="grid gap-5 pt-2 md:grid-cols-2 md:gap-6">
              {guided.map((c) => {
                const works = catalogueService
                  .listArtworks(c.id)
                  .filter((a) => a.displayStatus !== "unavailable");
                const cover = coverFor(c);
                return (
                  <li key={c.id}>
                    <Link
                      to="/collections/$collectionId"
                      params={{ collectionId: c.id }}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-canvas"
                    >
                      {cover ? (
                        <SourceImage
                          image={cover.image}
                          alt={cover.image.alt ?? loc(c.title)}
                          fit="cover"
                          focal={cover.focal}
                          className="w-full"
                          frameClassName="aspect-[16/9] w-full flex-none"
                          captionClassName="px-4 md:px-5"
                          creditLinks={false}
                        />
                      ) : (
                        <div aria-hidden className="aspect-[16/9] w-full bg-frame" />
                      )}
                      <div className="flex flex-1 flex-col px-4 pb-4 pt-3 md:px-5">
                        <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
                          <span>{venueLabel(c, t)}</span>
                          <DataBadge status={c.dataStatus} />
                        </div>
                        <h3 className="mt-1 text-[22px] leading-[1.2] md:text-[24px]">
                          <span className="group-hover:text-cobalt">{loc(c.title)}</span>
                          <ArrowRight
                            aria-hidden
                            className="ml-2 inline size-5 align-[-2px] text-ink-muted"
                          />
                        </h3>
                        <p className="mt-1 text-[15px] text-ink-muted">
                          {loc(c.subtitle)} · {cityLabel(c)}
                        </p>
                        <p className="mt-2 line-clamp-2 text-[15px]">{loc(c.description)}</p>
                        <p className="mt-2 text-[14px] font-medium">
                          {c.id === OPERA_ID
                            ? lang === "es"
                              ? "Visitas autoguiadas · 15 o 30 minutos"
                              : "Self-guided looking visits · 15 or 30 minutes"
                            : isAlbarranId(c.id)
                              ? lang === "es"
                                ? "Visitas autoguiadas · 15 o 30 minutos"
                                : "Self-guided looking visits · 15 or 30 minutes"
                              : c.id === REINA_ID
                                ? lang === "es"
                                  ? "Guías de colección · 30–90 minutos"
                                  : "Collection looking guides · 30–90 minutes"
                                : t("museum.guidedWorks", { n: works.length })}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </PaintFold>
        </div>
      )}

      {more.length > 0 && (
        <div className="border-line">
          <PaintFold
            id="more"
            title={t("discover.more")}
            meta={more.length}
            paint={TAB_PAINT["/friends"]}
            {...fold("more")}
          >
            <p className="max-w-[640px] text-[14px] text-ink-muted">{t("discover.moreNote")}</p>
            <ul className="mt-4 grid gap-x-8 border-t border-line md:grid-cols-2">
              {visible.map((c) => (
                <li key={c.id} className="border-b border-line">
                  <Link
                    to="/collections/$collectionId"
                    params={{ collectionId: c.id }}
                    className="group block py-4"
                  >
                    <p className="text-[17px] font-bold leading-[1.3] group-hover:text-cobalt">
                      {loc(c.title)}
                    </p>
                    <p className="text-[14px] text-ink-muted">
                      {loc(c.subtitle)}
                      {c.venue?.address ? ` · ${c.venue.address}` : ""}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
            {!showAll && !q && more.length > PAGE && (
              <Button
                variant="outline"
                size="touch-sm"
                className="mt-5"
                onClick={() => setShowAll(true)}
              >
                {t("discover.showAll", { n: more.length })}
              </Button>
            )}
          </PaintFold>
        </div>
      )}
    </Page>
  );
}
