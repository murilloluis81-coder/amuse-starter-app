import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Users } from "lucide-react";

import { DemoBadge } from "@/components/amuse/app-shell";
import { useMapCopy } from "@/components/amuse/museum-map/copy";
import { MuseumMapSection, type MapSearch } from "@/components/amuse/museum-map/museum-map-section";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { buttonVariants } from "@/components/ui/button";
import { samplePeople } from "@/data/demo/friends";
import { useT } from "@/i18n/use-t";
import { backSearch, mapSearchSchema, merge, toMapSearch } from "@/lib/museum-map-search";
import { useDemo } from "@/state/demo-store";
import { friendMapData } from "@/state/museum-map-data";

export const Route = createFileRoute("/people/$personId")({
  validateSearch: mapSearchSchema,
  loader: ({ params }) => {
    const person = samplePeople.find((p) => p.id === params.personId);
    if (!person) throw notFound();
    return { name: person.name };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.name ?? "Profile"} — amuse` },
      { name: "description", content: "Museum map and rankings shared with you (sample profile)." },
      { property: "og:title", content: `${loaderData?.name ?? "Profile"} — amuse` },
      { property: "og:description", content: "Museum map and rankings shared with friends." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <HydrationGate>
      <Person />
    </HydrationGate>
  ),
  notFoundComponent: () => (
    <Page>
      <p>This person could not be found.</p>
      <Link to="/friends" className="mt-4 inline-block font-bold text-cobalt">Friends</Link>
    </Page>
  ),
  errorComponent: () => (
    <Page>
      <p>Something went wrong loading this profile.</p>
    </Page>
  ),
});

function Person() {
  const { m, lang } = useMapCopy();
  const { t } = useT();
  const { state, toggleFollow } = useDemo();
  const { personId } = Route.useParams();
  const person = samplePeople.find((p) => p.id === personId);
  const search = toMapSearch(Route.useSearch());
  const navigate = Route.useNavigate();
  if (!person) return null;
  // Following a sample person stands in for an approved friendship in this preview.
  const approved = state.following.includes(person.id);
  const setSearch = (patch: MapSearch) =>
    void navigate({ to: ".", search: (prev) => merge(prev, patch), replace: true, resetScroll: false });

  return (
    <Page className="max-w-3xl">
      <header className="flex items-center gap-4">
        <span aria-hidden className="flex size-16 items-center justify-center rounded-full bg-ink text-[22px] font-bold text-surface">
          {person.initials}
        </span>
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-[24px] leading-[1.2] md:text-[30px]">
            <span className="truncate">{person.name}</span> <DemoBadge />
          </h1>
          <p className="text-[14px] text-ink-muted">{person.note[lang]}</p>
        </div>
      </header>

      <div className="mt-8">
        {approved ? (
          <MuseumMapSection
            data={friendMapData(person.id, lang)}
            search={search}
            setSearch={setSearch}
            openCity={(countryCode, city) =>
              void navigate({
                to: "/people/$personId/city/$countryCode/$city",
                params: { personId: person.id, countryCode, city },
                search: backSearch(search),
              })
            }
            empty={<p className="mt-4 rounded-[12px] bg-cobalt-soft p-6 text-center text-[15px]">{m("friendEmpty")}</p>}
          />
        ) : (
          <StateMessage
            icon={<Users />}
            title={m("friendEmpty")}
            body={t("friends.lead")}
            action={
              <button type="button" onClick={() => toggleFollow(person.id)} className={buttonVariants({ size: "touch" })}>
                {t("friends.follow")}
              </button>
            }
          />
        )}
        <p className="mt-3 text-[12px] text-ink-muted">{m("demoNote")}</p>
      </div>
    </Page>
  );
}
