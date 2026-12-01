import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPinOff } from "lucide-react";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { Page } from "@/components/amuse/ui";
import { buttonVariants } from "@/components/ui/button";
import { DEMO_COLLECTION_ID } from "@/data/demo/collection";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { catalogueService } from "@/services";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "amuse — art at your pace" },
      {
        name: "description",
        content: "Plan a personal museum route. Design preview with fictional sample content.",
      },
      { property: "og:title", content: "amuse — art at your pace" },
      { property: "og:description", content: "Plan a personal museum route (design preview)." },
    ],
  }),
  component: Explore,
});

function Explore() {
  const { t, loc } = useT();
  const collections = catalogueService.listCollections();
  const featured = collections.find((c) => c.coverageLevel === "route-ready");
  const discovery = collections.filter((c) => c.coverageLevel === "discovery");
  const works = catalogueService.listArtworks(DEMO_COLLECTION_ID);
  const hero = ["d02", "d08", "d11"]
    .map((id) => works.find((w) => w.id === id))
    .filter((w) => w !== undefined);

  return (
    <>
      <section className="border-b border-line">
        <Page className="grid items-center gap-10 md:grid-cols-[1.05fr_1fr] md:py-16">
          <div>
            <p className="text-[15px] text-ink-muted">{t("explore.eyebrow")}</p>
            <h1 className="mt-3 text-[40px] leading-[46px] md:text-[56px] md:leading-[60px]">
              {t("explore.title")}
            </h1>
            <p className="measure mt-5 text-[17px] leading-7 text-ink-muted">{t("explore.lead")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/plan" search={{ step: 1 }} className={buttonVariants({ size: "touch" })}>
                {t("explore.plan")}
                <ArrowRight aria-hidden />
              </Link>
              {featured && (
                <Link
                  to="/collections/$collectionId"
                  params={{ collectionId: featured.id }}
                  className={buttonVariants({ variant: "outline", size: "touch" })}
                >
                  {t("explore.viewCollection")}
                </Link>
              )}
            </div>
          </div>
          <div className="grid grid-cols-[1.3fr_1fr] grid-rows-2 gap-3" aria-hidden>
            {hero[0] && (
              <ArtworkImage
                artwork={hero[0]}
                size="card"
                className="col-span-2 h-48 rounded-2xl md:h-56"
              />
            )}
            {hero[1] && (
              <ArtworkImage artwork={hero[1]} size="card" className="h-40 rounded-2xl md:h-48" />
            )}
            {hero[2] && (
              <ArtworkImage artwork={hero[2]} size="card" className="h-40 rounded-2xl md:h-48" />
            )}
          </div>
        </Page>
      </section>

      <Page className="space-y-14">
        {featured && (
          <section aria-labelledby="featured-title">
            <h2 id="featured-title" className="text-[25px] leading-[31px] md:text-[30px]">
              {t("explore.featured")}
            </h2>
            <Link
              to="/collections/$collectionId"
              params={{ collectionId: featured.id }}
              className="group mt-5 grid overflow-hidden rounded-2xl border border-line bg-surface transition-shadow hover:shadow-md md:grid-cols-[1fr_1.2fr]"
            >
              <div className="grid grid-cols-3 gap-1 bg-frame p-1">
                {works.slice(0, 6).map((w) => (
                  <ArtworkImage key={w.id} artwork={w} size="thumb" className="aspect-square" />
                ))}
              </div>
              <div className="flex flex-col justify-center gap-2 p-6">
                <span className="text-sm font-medium text-cobalt">{t("explore.routeReady")}</span>
                <h3 className="text-[24px] leading-[30px]">{loc(featured.title)}</h3>
                <p className="text-ink-muted">{loc(featured.subtitle)}</p>
                <p className="text-[15px] text-ink-muted">
                  {t("collection.works", { n: works.length })} · {t("collection.rooms", { n: 4 })}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 font-medium text-cobalt group-hover:underline">
                  {t("explore.viewCollection")} <ArrowRight aria-hidden className="size-4" />
                </span>
              </div>
            </Link>
          </section>
        )}

        <section aria-labelledby="preview-title">
          <h2 id="preview-title" className="text-[25px] leading-[31px] md:text-[30px]">
            {t("explore.preview")}
          </h2>
          <ul className="-mx-5 mt-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
            {works.slice(0, 8).map((w) => (
              <li key={w.id} className="w-56 shrink-0 snap-start md:w-auto">
                <ArtworkImage artwork={w} className="aspect-[4/3] rounded-2xl" />
                <p className="mt-3 font-serif text-[18px] leading-6">{loc(w.title)}</p>
                <p className="text-sm text-ink-muted">
                  {w.creator} · {t("stop.room")} {w.roomId}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {discovery.length > 0 && (
          <section aria-labelledby="discovery-title">
            <h2 id="discovery-title" className="text-[25px] leading-[31px] md:text-[30px]">
              {t("explore.discovery")}
            </h2>
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {discovery.map((c) => (
                <li key={c.id}>
                  <Link
                    to="/collections/$collectionId"
                    params={{ collectionId: c.id }}
                    className="flex h-full gap-4 rounded-2xl border border-dashed border-control-line bg-canvas p-5 hover:bg-surface"
                  >
                    <MapPinOff aria-hidden className="mt-1 size-5 shrink-0 text-ink-muted" />
                    <div>
                      <span className="text-sm font-medium text-ink-muted">
                        {t("explore.discoveryOnly")} · {t("demo.badge")}
                      </span>
                      <h3 className="mt-1 text-[20px] leading-[26px]">{loc(c.title)}</h3>
                      <p className="mt-1 text-[15px] text-ink-muted">
                        {t("explore.discoveryNote")}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="how-title" className="rounded-2xl bg-surface p-6 md:p-8">
          <h2 id="how-title" className="text-[25px] leading-[31px]">
            {t("explore.how")}
          </h2>
          <ol className="mt-5 grid gap-5 md:grid-cols-3">
            {(["explore.step1", "explore.step2", "explore.step3"] as const).map((k, i) => (
              <li key={k} className="flex gap-3">
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full font-serif text-[17px]",
                    i === 0 ? "bg-cobalt text-primary-foreground" : "bg-cobalt-soft text-cobalt",
                  )}
                >
                  {i + 1}
                </span>
                <p className="pt-1 text-[15px]">{t(k)}</p>
              </li>
            ))}
          </ol>
        </section>
      </Page>
    </>
  );
}
