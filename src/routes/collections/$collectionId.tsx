import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, MapPinOff, SearchX } from "lucide-react";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { OperaGalleryPage } from "@/components/amuse/opera-gallery";
import { OPERA_ID } from "@/data/opera";
import { REINA_ID } from "@/data/reina";
import { ReinaSofiaPage } from "@/components/amuse/reina-sofia";
import { DataBadge } from "@/components/amuse/app-shell";
import { SourcesSheet } from "@/components/amuse/sources-sheet";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { interestOptions } from "@/data/quiz-config";
import { toPreferences } from "@/data/survey-config";
import { useT } from "@/i18n/use-t";
import { venueLabel } from "@/i18n/venue-label";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";

export const Route = createFileRoute("/collections/$collectionId")({
  head: () => ({
    meta: [
      { title: "Museum — amuse" },
      { name: "description", content: "Museum identity, coverage and sources (design preview)." },
      { property: "og:title", content: "Museums and galleries — amuse" },
      {
        property: "og:description",
        content: "Discover Madrid venues, exhibition dates and self-guided visits.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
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

  if (collectionId === OPERA_ID) return <OperaGalleryPage />;
  if (collectionId === REINA_ID || collection?.id === REINA_ID) return <ReinaSofiaPage />;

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

  const works = catalogueService
    .listArtworks(collection.id)
    .filter((w) => w.displayStatus !== "unavailable");
  const guided = collection.coverageLevel !== "discovery";
  const label = (id: string) => interestOptions.find((o) => o.id === id)?.label;
  const hasAnswers = state.draft.branch !== null;
  const matched = toPreferences(state.draft).interests.filter((th) =>
    collection.themes.includes(th),
  );
  const identity = collection.demo ? (works.find((w) => w.id === "d02") ?? works[0]) : undefined;
  const v = collection.venue;
  const info: [string, string | undefined][] = v
    ? [
        [t("museum.address"), v.address],
        [t("museum.hours"), v.hours],
        [t("museum.admission"), [v.admission, v.admissionNote].filter(Boolean).join(". ")],
        [t("museum.metro"), v.metro],
      ]
    : [];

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

      <div
        className={
          identity ? "mt-4 grid gap-8 md:grid-cols-[1.4fr_1fr] md:gap-12" : "mt-4 max-w-3xl"
        }
      >
        {identity && <ArtworkImage artwork={identity} size="hero" className="aspect-[4/3]" />}
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
            <span>{venueLabel(collection, t)}</span>
            <DataBadge status={collection.dataStatus} />
          </div>
          <h1 className="mt-2 text-[32px] leading-[1.12] md:text-[44px]">
            {loc(collection.title)}
          </h1>
          <p className="mt-1 text-[15px] text-ink-muted">{loc(collection.subtitle)} · Madrid</p>
          <p className="mt-4 text-[16px] md:text-[17px]">{loc(collection.description)}</p>
          {guided && (
            <p className="mt-3 text-[14px]">
              {collection.demo
                ? `${t("museum.works", { n: works.length })} · ${t("museum.rooms", { n: 4 })}`
                : t("museum.guidedWorks", { n: works.length })}
            </p>
          )}

          {guided && hasAnswers && (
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
            {guided ? (
              <Button size="touch" onClick={plan}>
                {hasAnswers ? t("museum.build") : t("museum.plan")} <ArrowRight aria-hidden />
              </Button>
            ) : (
              <p className="flex items-start gap-2 text-[15px] text-ink-muted">
                <MapPinOff aria-hidden className="mt-0.5 size-4 shrink-0" />
                {t("museum.noRoute")}
              </p>
            )}
            {collection.sourceIds.length > 0 && (
              <SourcesSheet
                sourceIds={collection.sourceIds}
                trigger={
                  <Button variant="outline" size="touch">
                    {t("museum.sources")}
                  </Button>
                }
              />
            )}
          </div>

          {v && (
            <dl className="mt-8 border-t border-line">
              {info
                .filter(([, value]) => value)
                .map(([k, value]) => (
                  <div
                    key={k}
                    className="grid gap-1 border-b border-line py-3 sm:grid-cols-[140px_1fr]"
                  >
                    <dt className="text-[13px] font-bold">{k}</dt>
                    <dd className="text-[15px]">{value}</dd>
                  </div>
                ))}
              {v.url && (
                <div className="grid gap-1 border-b border-line py-3 sm:grid-cols-[140px_1fr]">
                  <dt className="text-[13px] font-bold">{t("museum.website")}</dt>
                  <dd className="text-[15px]">
                    <a
                      href={v.url}
                      target="_blank"
                      rel="noreferrer"
                      className="break-all text-cobalt underline underline-offset-2"
                    >
                      {v.url.replace(/^https?:\/\//, "").split("/")[0]}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          )}
          {v?.checkedAt && (
            <p className="mt-3 text-[13px] text-ink-muted">
              {t("museum.checked", { date: v.checkedAt })}
            </p>
          )}
          {collection.dataStatus === "unreviewed" && (
            <p className="mt-1 text-[13px] text-ink-muted">{t("data.unreviewedNote")}</p>
          )}
        </div>
      </div>

      {works.length > 0 && (
        <section className="mt-14" aria-labelledby="works-title">
          <h2 id="works-title" className="text-[24px] leading-[1.2] md:text-[30px]">
            {t("museum.artworks")}
          </h2>
          {collection.demo ? (
            <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
              {works.map((w) => (
                <li key={w.id}>
                  <ArtworkImage artwork={w} className="aspect-square" />
                  <p className="mt-3 text-[16px] font-bold leading-[1.25]">{loc(w.title)}</p>
                  <p className="text-[14px] text-ink-muted">
                    {w.creator ?? t("stop.unknownArtist")} · {t("stop.room")} {w.roomLabel}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="mt-4 grid gap-x-8 border-t border-line md:grid-cols-2">
              {works.map((w) => (
                <li key={w.id} className="border-b border-line py-3">
                  <p className="text-[16px] font-bold leading-[1.3]">{loc(w.title)}</p>
                  <p className="text-[14px] text-ink-muted">
                    {[
                      w.creator ?? t("stop.unknownArtist"),
                      w.dateLabel,
                      w.roomLabel ? `${t("stop.room")} ${w.roomLabel}` : t("stop.noRoom"),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </Page>
  );
}
