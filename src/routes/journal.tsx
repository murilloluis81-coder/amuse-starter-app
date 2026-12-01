import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen } from "lucide-react";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import type { Visit } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/journal")({
  head: () => ({
    meta: [
      { title: "Journal — amuse" },
      { name: "description", content: "Saved routes and completed visits (design preview)." },
    ],
  }),
  component: () => (
    <HydrationGate>
      <Journal />
    </HydrationGate>
  ),
});

function Journal() {
  const { t, loc, lang } = useT();
  const { state, loadSampleJourney } = useDemo();
  const saved = state.savedRouteIds.map((id) => state.routes[id]).filter((r) => r !== undefined);
  const visits = Object.values(state.visits).sort((a, b) =>
    b.finishedAt.localeCompare(a.finishedAt),
  );
  const dateFmt = new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  if (!saved.length && !visits.length) {
    return (
      <Page>
        <h1 className="mb-8 text-[32px] leading-[38px] md:text-[44px] md:leading-[50px]">
          {t("journal.title")}
        </h1>
        <StateMessage
          icon={<BookOpen />}
          title={t("journal.empty.title")}
          body={t("journal.empty.body")}
          action={
            <>
              <Link to="/plan" search={{ step: 1 }} className={buttonVariants({ size: "touch" })}>
                {t("journal.empty.cta")}
              </Link>
              <Button variant="ghost" size="touch" onClick={loadSampleJourney}>
                {t("demo.loadSample")}
              </Button>
            </>
          }
        />
      </Page>
    );
  }

  return (
    <Page className="space-y-12">
      <h1 className="text-[32px] leading-[38px] md:text-[44px] md:leading-[50px]">
        {t("journal.title")}
      </h1>

      <section aria-labelledby="visits-title">
        <h2 id="visits-title" className="text-[25px] leading-[31px]">
          {t("journal.visits")}
        </h2>
        {visits.length === 0 ? (
          <p className="mt-3 text-ink-muted">{t("journal.noVisits")}</p>
        ) : (
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {visits.map((v) => (
              <li key={v.id}>
                <VisitCard visit={v} date={dateFmt.format(new Date(v.finishedAt))} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="saved-title">
        <h2 id="saved-title" className="text-[25px] leading-[31px]">
          {t("journal.planned")}
        </h2>
        {saved.length === 0 ? (
          <p className="mt-3 text-ink-muted">{t("journal.noSaved")}</p>
        ) : (
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {saved.map((r) => {
              const first = catalogueService.getArtwork(r.stops[0]?.artworkId ?? "");
              return (
                <li key={r.id}>
                  <Link
                    to="/routes/$routeId"
                    params={{ routeId: r.id }}
                    className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 hover:shadow-sm"
                  >
                    {first && (
                      <ArtworkImage
                        artwork={first}
                        size="thumb"
                        className="size-16 rounded-[10px]"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-[19px] leading-6">
                        {loc(catalogueService.getCollection(r.collectionId)!.title)}
                      </p>
                      <p className="text-sm text-ink-muted">
                        {t("common.about", { n: r.breakdown.total })} ·{" "}
                        {t("route.stops", { n: r.stops.length })} · {t("demo.badge")}
                      </p>
                    </div>
                    <ArrowRight aria-hidden className="size-4 text-ink-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </Page>
  );
}

function VisitCard({ visit, date }: { visit: Visit; date: string }) {
  const { t, loc } = useT();
  const visited = visit.stops.filter((s) => s.status === "visited");
  const collection = catalogueService.getCollection(visit.collectionId);
  return (
    <Link
      to="/visits/$visitId"
      params={{ visitId: visit.id }}
      className="block rounded-2xl border border-line bg-surface p-4 hover:shadow-sm"
    >
      <div className="flex gap-1">
        {visited.slice(0, 4).map((s) => {
          const art = catalogueService.getArtwork(s.artworkId);
          return art ? (
            <ArtworkImage
              key={s.artworkId}
              artwork={art}
              size="thumb"
              className="size-14 rounded-[8px]"
            />
          ) : null;
        })}
      </div>
      <p className="mt-3 font-serif text-[19px] leading-6">
        {collection ? loc(collection.title) : ""}
      </p>
      <p className="text-sm text-ink-muted">
        {visit.sample ? `${t("journal.sampleVisit")} · ` : ""}
        {date} · {t("journal.visitedCount", { n: visited.length })}
      </p>
    </Link>
  );
}
