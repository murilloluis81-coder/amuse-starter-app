import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, MapPinOff, SearchX } from "lucide-react";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { DemoBadge } from "@/components/amuse/app-shell";
import { SourcesSheet } from "@/components/amuse/sources-sheet";
import { Page, StateMessage } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { interestOptions } from "@/data/quiz-config";
import { useT } from "@/i18n/use-t";
import { catalogueService } from "@/services";

export const Route = createFileRoute("/collections/$collectionId")({
  head: () => ({
    meta: [
      { title: "Collection — amuse" },
      { name: "description", content: "Collection scope, coverage and sources (design preview)." },
    ],
  }),
  component: CollectionPage,
});

function CollectionPage() {
  const { collectionId } = Route.useParams();
  const { t, loc } = useT();
  const collection = catalogueService.getCollection(collectionId);

  if (!collection) {
    return (
      <Page>
        <StateMessage
          icon={<SearchX />}
          title={t("collection.notFound")}
          action={
            <Link to="/" className={buttonVariants({ variant: "outline", size: "touch-sm" })}>
              {t("nav.explore")}
            </Link>
          }
        />
      </Page>
    );
  }

  const works = catalogueService.listArtworks(collection.id);
  const routeReady = collection.coverageLevel === "route-ready";
  const themeLabel = (id: string) => interestOptions.find((o) => o.id === id)?.label;

  return (
    <Page>
      <Link
        to="/"
        className="inline-flex min-h-11 items-center gap-1 text-[15px] text-ink-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" /> {t("nav.explore")}
      </Link>
      <header className="mt-4 grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className={routeReady ? "font-medium text-cobalt" : "font-medium text-ink-muted"}>
              {routeReady ? t("explore.routeReady") : t("explore.discoveryOnly")}
            </span>
            <DemoBadge />
          </div>
          <h1 className="mt-3 text-[32px] leading-[38px] md:text-[44px] md:leading-[50px]">
            {loc(collection.title)}
          </h1>
          <p className="mt-1 text-[17px] text-ink-muted">{loc(collection.subtitle)}</p>
          <p className="measure mt-4 text-[16px] leading-[25px]">{loc(collection.description)}</p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          {routeReady ? (
            <Link to="/plan" search={{ step: 1 }} className={buttonVariants({ size: "touch" })}>
              {t("collection.start")} <ArrowRight aria-hidden />
            </Link>
          ) : (
            <p className="flex items-start gap-2 rounded-[10px] bg-frame p-4 text-[15px] text-ink-muted">
              <MapPinOff aria-hidden className="mt-0.5 size-4 shrink-0" />
              {t("collection.noRoute")}
            </p>
          )}
          <SourcesSheet
            sourceIds={collection.sourceIds}
            trigger={
              <Button variant="outline" size="touch-sm">
                {t("collection.sources")}
              </Button>
            }
          />
        </div>
      </header>

      <section className="mt-8" aria-labelledby="themes-title">
        <h2 id="themes-title" className="text-[20px] leading-[26px]">
          {t("collection.themes")}
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {collection.themes.map((th) => (
            <li key={th} className="rounded-full bg-surface px-3 py-1 text-sm ring-1 ring-line">
              {themeLabel(th) ? loc(themeLabel(th)!) : th}
            </li>
          ))}
        </ul>
      </section>

      {works.length > 0 && (
        <section className="mt-10" aria-labelledby="works-title">
          <h2 id="works-title" className="text-[25px] leading-[31px]">
            {t("collection.artworks")} · {t("collection.works", { n: works.length })}
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
            {works.map((w) => (
              <li key={w.id}>
                <ArtworkImage artwork={w} className="aspect-square rounded-2xl" />
                <p className="mt-2.5 font-serif text-[17px] leading-6">{loc(w.title)}</p>
                <p className="text-sm text-ink-muted">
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
