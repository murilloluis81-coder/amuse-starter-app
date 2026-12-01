import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, MapPinOff, SearchX } from "lucide-react";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { DemoBadge } from "@/components/amuse/app-shell";
import { SourcesSheet } from "@/components/amuse/sources-sheet";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { interestOptions } from "@/data/quiz-config";
import { toPreferences } from "@/data/survey-config";
import { useT } from "@/i18n/use-t";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/collections/$collectionId")({
  head: () => ({
    meta: [
      { title: "Museum — amuse" },
      { name: "description", content: "Museum identity, coverage and sources (design preview)." },
    ],
  }),
  component: () => (
    <HydrationGate>
      <MuseumPage />
    </HydrationGate>
  ),
});

function MuseumPage() {
  const { collectionId } = Route.useParams();
  const { t, loc } = useT();
  const { state, setDraft } = useDemo();
  const navigate = useNavigate();
  const collection = catalogueService.getCollection(collectionId);

  if (!collection) {
    return (
      <Page>
        <StateMessage
          icon={<SearchX />}
          title={t("museum.notFound")}
          action={
            <Link
              to="/discover"
              className={buttonVariants({ variant: "outline", size: "touch-sm" })}
            >
              {t("nav.discover")}
            </Link>
          }
        />
      </Page>
    );
  }

  const works = catalogueService.listArtworks(collection.id);
  const routeReady = collection.coverageLevel === "route-ready";
  const label = (id: string) => interestOptions.find((o) => o.id === id)?.label;
  const hasAnswers = state.draft.branch !== null;
  const matched = toPreferences(state.draft).interests.filter((th) =>
    collection.themes.includes(th),
  );
  const identity = works.find((w) => w.id === "d02") ?? works[0];

  function plan() {
    setDraft({ branch: "known", venueId: collection!.id });
    void navigate({
      to: "/plan",
      search: { branch: "known", step: hasAnswers ? "review" : "time" },
    });
  }

  return (
    <Page>
      <Link
        to="/discover"
        className="inline-flex min-h-11 items-center gap-1 text-[15px] text-ink-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" /> {t("nav.discover")}
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-[1.4fr_1fr] md:gap-12">
        {identity ? (
          <ArtworkImage artwork={identity} size="hero" className="aspect-[4/3]" />
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center bg-frame text-ink-muted">
            <MapPinOff aria-hidden className="size-8" />
          </div>
        )}
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
            <span>{routeReady ? t("venue.guided") : t("venue.discovery")}</span>
            <DemoBadge />
          </div>
          <h1 className="mt-2 text-[32px] leading-[1.12] md:text-[44px]">
            {loc(collection.title)}
          </h1>
          <p className="mt-1 text-[15px] text-ink-muted">{loc(collection.subtitle)} · Madrid</p>
          <p className="mt-4 text-[16px] md:text-[17px]">{loc(collection.description)}</p>
          {routeReady && (
            <p className="mt-3 text-[14px]">
              {t("museum.works", { n: works.length })} · {t("museum.rooms", { n: 4 })}
            </p>
          )}

          {routeReady && hasAnswers && (
            <div className="mt-6 border-t border-line pt-4">
              <h2 className="text-[17px]">{t("museum.whyFits")}</h2>
              <p className="mt-1 text-[15px]">
                {matched.length
                  ? t("sugg.reason", {
                      themes: matched
                        .map((m) => (label(m) ? loc(label(m)!) : m).toLowerCase())
                        .join(", "),
                      minutes: state.draft.minutes,
                    })
                  : t("sugg.reasonOpen", { minutes: state.draft.minutes })}
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            {routeReady ? (
              <Button size="touch" onClick={plan}>
                {hasAnswers ? t("museum.build") : t("museum.plan")} <ArrowRight aria-hidden />
              </Button>
            ) : (
              <p className="flex items-start gap-2 text-[15px] text-ink-muted">
                <MapPinOff aria-hidden className="mt-0.5 size-4 shrink-0" />
                {t("museum.noRoute")}
              </p>
            )}
            <SourcesSheet
              sourceIds={collection.sourceIds}
              trigger={
                <Button variant="outline" size="touch">
                  {t("museum.sources")}
                </Button>
              }
            />
          </div>
        </div>
      </div>

      {works.length > 0 && (
        <section className="mt-14" aria-labelledby="works-title">
          <h2 id="works-title" className="text-[24px] leading-[1.2] md:text-[30px]">
            {t("museum.artworks")}
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
            {works.map((w) => (
              <li key={w.id}>
                <ArtworkImage artwork={w} className="aspect-square" />
                <p className="mt-3 text-[16px] font-bold leading-[1.25]">{loc(w.title)}</p>
                <p className="text-[14px] text-ink-muted">
                  {w.creator ?? t("stop.unknownArtist")} · {t("stop.room")} {w.roomId}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  );
}
