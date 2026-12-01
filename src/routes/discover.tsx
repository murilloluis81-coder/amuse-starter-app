import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPinOff, Search } from "lucide-react";
import { useState } from "react";

import { ArtworkImage } from "@/components/amuse/artwork-image";
import { Page } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { normalize } from "@/lib/text";
import { useT } from "@/i18n/use-t";
import { catalogueService } from "@/services";

export const Route = createFileRoute("/discover")({
  head: () => ({
    meta: [
      { title: "Discover Madrid — amuse" },
      { name: "description", content: "Museums and collections in amuse (design preview)." },
    ],
  }),
  component: Discover,
});

function Discover() {
  const { t } = useT();
  const [query, setQuery] = useState("");
  const all = catalogueService.listCollections();
  const q = normalize(query);
  const list = q
    ? all.filter((c) => normalize(`${c.title.en} ${c.title.es} ${c.subtitle.en}`).includes(q))
    : all;
  const [lead, ...rest] = list;

  return (
    <Page>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] leading-[1.12] md:text-[44px]">{t("discover.title")}</h1>
          <p className="mt-3 max-w-[640px] text-[16px] text-ink-muted md:text-[17px]">
            {t("discover.lead")}
          </p>
        </div>
        <Link to="/" className={buttonVariants({ size: "touch" })}>
          {t("discover.plan")}
        </Link>
      </div>

      <div className="relative mt-8 max-w-md">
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

      {list.length === 0 ? (
        <div className="mt-10">
          <p className="text-ink-muted">{t("discover.empty")}</p>
          <Button variant="outline" size="touch-sm" className="mt-3" onClick={() => setQuery("")}>
            {t("discover.clear")}
          </Button>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 md:grid-cols-[1.6fr_1fr] md:gap-12">
          {lead && <VenueItem id={lead.id} large />}
          <div className="space-y-10">
            {rest.map((c) => (
              <VenueItem key={c.id} id={c.id} />
            ))}
          </div>
        </div>
      )}
    </Page>
  );
}

function VenueItem({ id, large }: { id: string; large?: boolean }) {
  const { t, loc } = useT();
  const c = catalogueService.getCollection(id)!;
  const works = catalogueService.listArtworks(c.id);
  const routeReady = c.coverageLevel === "route-ready";
  const cover = works.find((w) => w.id === "d02") ?? works[0];

  return (
    <Link to="/collections/$collectionId" params={{ collectionId: c.id }} className="group block">
      {cover ? (
        <ArtworkImage
          artwork={cover}
          size="card"
          className={large ? "aspect-[4/3]" : "aspect-[16/9]"}
        />
      ) : (
        <div className="flex aspect-[16/9] items-center justify-center bg-frame text-ink-muted">
          <MapPinOff aria-hidden className="size-6" />
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
        <span>{routeReady ? t("venue.guided") : t("venue.discovery")}</span>
      </div>
      <h2
        className={
          large
            ? "mt-1 text-[24px] leading-[1.2] md:text-[30px]"
            : "mt-1 text-[20px] leading-[1.25]"
        }
      >
        <span className="group-hover:text-cobalt">{loc(c.title)}</span>
        <ArrowRight aria-hidden className="ml-2 inline size-5 align-[-3px] text-ink-muted" />
      </h2>
      <p className="mt-1 text-[15px] text-ink-muted">{loc(c.subtitle)} · Madrid</p>
      {large && <p className="mt-3 max-w-[640px] text-[16px]">{loc(c.description)}</p>}
      {routeReady && (
        <p className="mt-2 text-[14px]">
          {t("museum.works", { n: works.length })} · {t("museum.rooms", { n: 4 })}
        </p>
      )}
    </Link>
  );
}
