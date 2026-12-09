import { ArrowLeft } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { countryName } from "@/data/world/countries";
import { cityView, eligiblePosts, formatScore, type MuseumScore } from "@/domain/museum-map";
import type { ProfileMapData } from "@/state/museum-map-data";

import { useMapCopy } from "./copy";
import { MuseumList } from "./museum-map-section";
import { PaintAccent } from "./world-map";

export function CityView({
  data,
  countryCode,
  citySlug,
  back,
  museumLink,
}: {
  data: ProfileMapData;
  countryCode: string;
  citySlug: string;
  back: ReactNode;
  museumLink: (ms: MuseumScore) => ReactNode;
}) {
  const { m, lang } = useMapCopy();
  const view = cityView(data.visits, countryCode, citySlug);
  const keys = new Set(view.museums.map((x) => x.museum.key));
  const posts = eligiblePosts(data.posts, view.visits).filter((p) => keys.has(p.museumKey));
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const owner = data.viewer === "owner";
  const dateFmt = new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="relative">
      <PaintAccent className="absolute -top-2 right-0 h-20 w-28" />
      <div className="flex items-center gap-1 text-[15px]">
        <ArrowLeft aria-hidden className="size-4" />
        {back}
      </div>
      <p className="mt-6 text-[13px] font-bold uppercase tracking-[0.12em] text-ink-muted">{countryName(countryCode, lang)}</p>
      <h1 ref={heading} tabIndex={-1} className="mt-1 text-[40px] leading-[1.05] outline-hidden md:text-[52px]">
        {view.cityName ?? m("cityMissing")}
      </h1>
      {!owner && <p className="mt-2 text-[13px] text-ink-muted">{m("sharedWithYou")}</p>}

      {view.museums.length === 0 ? (
        <p className="mt-6 text-ink-muted">{m("cityMissingBody")}</p>
      ) : (
        <>
          <dl className="mt-6 grid grid-cols-3 border-y border-line">
            {[
              [m("stMuseums"), String(view.museums.length)],
              [m("stAvg"), formatScore(view.score) ?? m("unrated")],
              [m("stPosts"), String(posts.length)],
            ].map(([label, value]) => (
              <div key={label} className="border-line py-4 [&:not(:first-child)]:border-l [&:not(:first-child)]:pl-4">
                <dt className="text-[12px] text-ink-muted">{label}</dt>
                <dd className="mt-1 text-[24px] font-bold">{value}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-8 text-[20px] leading-[1.25]">{m("visited")}</h2>
          <MuseumList museums={view.museums} renderLink={museumLink} />

          <h2 className="mt-10 text-[20px] leading-[1.25]">{owner ? m("yourPosts") : m("posts")}</h2>
          {posts.length === 0 ? (
            <p className="mt-3 text-[15px] text-ink-muted">{m("noPosts")}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {posts.map((p) => {
                const museum = view.museums.find((x) => x.museum.key === p.museumKey)?.museum;
                return (
                  <li key={p.id} className="rounded-[12px] border border-line p-4">
                    <p className="text-[13px] text-ink-muted">{museum?.name} · {dateFmt.format(new Date(p.createdAt))}</p>
                    <p className="mt-1 text-[17px] font-bold">{p.title}</p>
                    {p.caption && <p className="mt-1 text-[15px]">{p.caption}</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
