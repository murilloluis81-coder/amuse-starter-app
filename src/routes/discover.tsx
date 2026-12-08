import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { useState } from "react";

import { DataBadge } from "@/components/amuse/app-shell";
import { Page } from "@/components/amuse/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import type { Collection } from "@/domain/types";
import { OPERA_ID } from "@/data/opera";
import { REINA_ID } from "@/data/reina";
import { SourceImage } from "@/components/amuse/source-image";
import { normalize } from "@/lib/text";
import { useT } from "@/i18n/use-t";
import { venueLabel } from "@/i18n/venue-label";
import { catalogueService } from "@/services";

export const Route = createFileRoute("/discover")({
  head: () => ({
    meta: [
      { title: "Discover Madrid — amuse" },
      { name: "description", content: "Madrid museums and guided visits in amuse." },
      { property: "og:title", content: "Discover Madrid — amuse" },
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
  const q = normalize(query);
  const matches = (c: Collection) =>
    !q ||
    normalize(`${c.title.en} ${c.title.es} ${c.subtitle.en} ${c.venue?.address ?? ""}`).includes(q);
  const all = catalogueService.listCollections().filter(matches);
  const hasLookingGuides = (c: Collection) => c.id === OPERA_ID || c.id === REINA_ID;
  const guided = all.filter((c) => c.coverageLevel !== "discovery" || hasLookingGuides(c));
  const more = all.filter((c) => c.coverageLevel === "discovery" && !hasLookingGuides(c));
  const visible = showAll || q ? more : more.slice(0, PAGE);

  return (
    <Page>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] leading-[1.12] md:text-[44px]">{t("discover.title")}</h1>
          <p className="mt-3 max-w-[640px] text-[16px] text-ink-muted md:text-[17px]">
            {t("discover.lead")}
          </p>
        </div>
        <Link to="/plan" className={buttonVariants({ size: "touch" })}>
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

      {all.length === 0 && (
        <div className="mt-10">
          <p className="text-ink-muted">{t("discover.empty")}</p>
          <Button variant="outline" size="touch-sm" className="mt-3" onClick={() => setQuery("")}>
            {t("discover.clear")}
          </Button>
        </div>
      )}

      {guided.length > 0 && (
        <section aria-labelledby="guided-title" className="mt-10">
          <h2 id="guided-title" className="text-[24px] leading-[1.2] md:text-[30px]">
            {t("discover.guided")}
          </h2>
          <ul className="mt-5 grid gap-x-8 border-t border-line md:grid-cols-2">
            {guided.map((c) => {
              const works = catalogueService
                .listArtworks(c.id)
                .filter((a) => a.displayStatus !== "unavailable");
              return (
                <li key={c.id} className="border-b border-line">
                  <Link
                    to="/collections/$collectionId"
                    params={{ collectionId: c.id }}
                    className="group block py-6"
                  >
                    {c.image && (
                      <SourceImage
                        image={c.image}
                        alt={c.image.alt ?? loc(c.title)}
                        className="mb-5 aspect-[16/9]"
                        creditLinks={false}
                      />
                    )}
                    <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
                      <span>{venueLabel(c, t)}</span>
                      <DataBadge status={c.dataStatus} />
                    </div>
                    <h3 className="mt-2 text-[24px] leading-[1.2] md:text-[28px]">
                      <span className="group-hover:text-cobalt">{loc(c.title)}</span>
                      <ArrowRight
                        aria-hidden
                        className="ml-2 inline size-5 align-[-2px] text-ink-muted"
                      />
                    </h3>
                    <p className="mt-1 text-[15px] text-ink-muted">{loc(c.subtitle)} · Madrid</p>
                    <p className="mt-3 line-clamp-3 max-w-[560px] text-[16px]">
                      {loc(c.description)}
                    </p>
                    <p className="mt-3 text-[14px] font-medium">
                      {c.id === OPERA_ID
                        ? lang === "es"
                          ? "Visitas autoguiadas · 15 o 30 minutos"
                          : "Self-guided looking visits · 15 or 30 minutes"
                        : c.id === REINA_ID
                          ? lang === "es"
                            ? "Guías de colección · 30–90 minutos"
                            : "Collection looking guides · 30–90 minutes"
                          : t("museum.guidedWorks", { n: works.length })}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {more.length > 0 && (
        <section aria-labelledby="more-title" className="mt-14">
          <h2 id="more-title" className="text-[24px] leading-[1.2] md:text-[30px]">
            {t("discover.more")}
          </h2>
          <p className="mt-2 max-w-[640px] text-[14px] text-ink-muted">{t("discover.moreNote")}</p>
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
        </section>
      )}
    </Page>
  );
}
