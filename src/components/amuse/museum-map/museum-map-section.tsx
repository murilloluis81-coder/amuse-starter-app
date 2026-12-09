import { ArrowRight, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { countryName } from "@/data/world/countries";
import {
  countriesWithCities,
  formatScore,
  groupScores,
  sortGroups,
  summary,
  type GroupBy,
  type MuseumScore,
  type SortBy,
} from "@/domain/museum-map";
import { cn } from "@/lib/utils";
import type { ProfileMapData } from "@/state/museum-map-data";

import { useMapCopy } from "./copy";
import { PaintAccent, WorldMap } from "./world-map";

export type RankTab = "categories" | "cities" | "countries";
export interface MapSearch {
  rank?: RankTab | undefined;
  sort?: SortBy | undefined;
  country?: string | undefined;
  cat?: string | undefined;
}

const TAB_GROUP: Record<RankTab, GroupBy> = { categories: "category", cities: "city", countries: "country" };

export function ScoreChip({ score }: { score: number | null }) {
  const { m } = useMapCopy();
  const f = formatScore(score);
  return f === null ? (
    <span className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[13px] text-ink-muted">{m("unrated")}</span>
  ) : (
    <span className="shrink-0 rounded-full bg-cobalt-soft px-2.5 py-1 text-[14px] font-bold text-cobalt" aria-label={m("outOf10", { s: f })}>
      {f}
    </span>
  );
}

function Row({ title, sub, score, onClick }: { title: string; sub: string; score: number | null; onClick: () => void }) {
  return (
    <li className="border-b border-line">
      <button type="button" onClick={onClick} className="grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 py-3.5 text-left outline-hidden focus-visible:ring-2 focus-visible:ring-ink">
        <span className="min-w-0">
          <span className="block truncate text-[16px] font-bold">{title}</span>
          <span className="block text-[13px] text-ink-muted">{sub}</span>
        </span>
        <ScoreChip score={score} />
        <ArrowRight aria-hidden className="size-4 text-ink-muted" />
      </button>
    </li>
  );
}

function Panel({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { m } = useMapCopy();
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), [title]);
  return (
    <section className="relative mt-4 rounded-[12px] border border-line p-4">
      <PaintAccent className="absolute -top-3 right-10 h-8 w-12" />
      <div className="flex items-center justify-between gap-3">
        <h3 ref={ref} tabIndex={-1} className="text-[18px] font-bold outline-hidden">{title}</h3>
        <button type="button" onClick={onClose} aria-label={m("close")} className="grid size-11 place-items-center rounded-full hover:bg-muted">
          <X aria-hidden className="size-4" />
        </button>
      </div>
      {children}
    </section>
  );
}

export function MuseumMapSection({
  data,
  search,
  setSearch,
  openCity,
  heading,
  actions,
  empty,
}: {
  data: ProfileMapData;
  search: MapSearch;
  setSearch: (patch: MapSearch) => void;
  openCity: (countryCode: string, citySlug: string) => void;
  heading?: ReactNode;
  actions?: ReactNode;
  empty: ReactNode;
}) {
  const { m, cat, count, lang } = useMapCopy();
  const rank = search.rank ?? "categories";
  const sort = search.sort ?? "rating";
  const countries = countriesWithCities(data.visits);
  const s = summary(data.visits);
  const owner = data.viewer === "owner";

  const openCountry = (code: string) => {
    const c = countries.find((x) => x.code === code);
    if (!c) return;
    if (c.cities.length === 1 && c.cities[0]) openCity(code, c.cities[0].slug);
    else setSearch({ country: code, cat: undefined });
  };

  const labelFor = (by: GroupBy) => (key: string, sample: { city: string; countryCode: string }) =>
    by === "category" ? cat(key) : by === "country" ? countryName(key, lang) : `${sample.city}, ${countryName(sample.countryCode, lang)}`;
  const groupBy = TAB_GROUP[rank];
  const groups = sortGroups(groupScores(data.visits, groupBy, labelFor(groupBy)), sort);
  const pickerCountry = search.country ? countries.find((c) => c.code === search.country) : undefined;
  const cityGroups = pickerCountry
    ? sortGroups(groupScores(data.visits.filter((v) => v.museum.countryCode.toUpperCase() === pickerCountry.code), "city", labelFor("city")), sort)
    : [];
  const catGroup = search.cat ? groupScores(data.visits, "category", labelFor("category")).find((g) => g.key === search.cat) : undefined;

  return (
    <section aria-labelledby="museum-map-title">
      {heading}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <div className="min-w-0">
          <h2 id="museum-map-title" className="text-[24px] leading-[1.2]">{m("title")}</h2>
          {data.visits.length > 0 && (
            <p className="mt-1 text-[14px] text-ink-muted">{m("summary", { m: s.museums, c: s.cities, k: s.countries })}</p>
          )}
        </div>
        {actions}
      </div>
      {!owner && <p className="mt-1 text-[13px] text-ink-muted">{m("sharedWithYou")}</p>}

      {data.visits.length === 0 ? (
        empty
      ) : (
        <>
          <WorldMap countries={countries} onOpen={openCountry} />

          {pickerCountry && (
            <Panel title={m("chooseCity", { country: countryName(pickerCountry.code, lang) })} onClose={() => setSearch({ country: undefined })}>
              <ul className="mt-1">
                {cityGroups.map((g) => {
                  const slug = pickerCountry.cities.find((c) => c.key === g.key)?.slug ?? "";
                  return <Row key={g.key} title={g.museums[0]?.museum.city ?? g.label} sub={count(g.museumCount)} score={g.score} onClick={() => openCity(pickerCountry.code, slug)} />;
                })}
              </ul>
            </Panel>
          )}

          {catGroup && (
            <Panel title={cat(catGroup.key)} onClose={() => setSearch({ cat: undefined })}>
              <MuseumList museums={catGroup.museums} withCity />
            </Panel>
          )}

          <div className="mt-8">
            <h3 className="text-[20px] leading-[1.25]">{owner ? m("yourRankings") : m("rankings")}</h3>
            <div className="mt-3 grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div role="tablist" aria-label={owner ? m("yourRankings") : m("rankings")} className="flex gap-1 overflow-x-auto">
                {(["categories", "cities", "countries"] as const).map((tab) => (
                  <button
                    key={tab}
                    role="tab"
                    type="button"
                    aria-selected={rank === tab}
                    onClick={() => setSearch({ rank: tab })}
                    className={cn(
                      "h-10 shrink-0 rounded-full px-3.5 text-[14px] outline-hidden focus-visible:ring-2 focus-visible:ring-ink",
                      rank === tab ? "bg-cobalt-soft font-bold text-cobalt" : "text-ink hover:bg-muted",
                    )}
                  >
                    {m(tab)}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-[13px] text-ink-muted">
                <span className="sr-only">{m("sortLabel")}</span>
                <select
                  value={sort}
                  onChange={(e) => setSearch({ sort: e.target.value === "count" ? "count" : "rating" })}
                  className="h-10 rounded-full border border-line bg-surface px-3 text-[14px] text-ink"
                >
                  <option value="rating">{m("sortRating")}</option>
                  <option value="count">{m("sortCount")}</option>
                </select>
              </label>
            </div>
            <ul className="mt-2" role="tabpanel">
              {groups.map((g) => (
                <Row
                  key={g.key}
                  title={g.label}
                  sub={count(g.museumCount)}
                  score={g.score}
                  onClick={() => {
                    if (rank === "categories") setSearch({ cat: g.key, country: undefined });
                    else if (rank === "countries") openCountry(g.key);
                    else {
                      const mu = g.museums[0]?.museum;
                      if (mu) openCity(mu.countryCode.toUpperCase(), g.key.split(":")[1] ?? "");
                    }
                  }}
                />
              ))}
            </ul>
          </div>
        </>
      )}
    </section>
  );
}

export function MuseumList({ museums, withCity, renderLink }: { museums: MuseumScore[]; withCity?: boolean; renderLink?: (ms: MuseumScore) => ReactNode }) {
  const { m, cat, lang } = useMapCopy();
  return (
    <ol className="mt-1">
      {museums.map((ms) => (
        <li key={ms.museum.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-line py-3.5">
          <div className="min-w-0">
            <p className="truncate text-[16px] font-bold">{ms.museum.name}</p>
            <p className="text-[13px] text-ink-muted">
              {cat(ms.museum.category)}
              {withCity && ` · ${ms.museum.city}, ${countryName(ms.museum.countryCode, lang)}`}
              {ms.ratedVisits > 1 && ` · ${m("ratedVisits", { n: ms.ratedVisits })}`}
              {ms.ratedVisits === 0 && ms.visits.length > 1 && ` · ${m("visitsN", { n: ms.visits.length })}`}
            </p>
            {renderLink?.(ms)}
          </div>
          <ScoreChip score={ms.score} />
        </li>
      ))}
    </ol>
  );
}
