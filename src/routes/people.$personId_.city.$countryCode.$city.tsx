import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { CityView } from "@/components/amuse/museum-map/city-view";
import { useMapCopy } from "@/components/amuse/museum-map/copy";
import { HydrationGate, Page } from "@/components/amuse/ui";
import { samplePeople } from "@/data/demo/friends";
import { backSearch, mapSearchSchema, toMapSearch } from "@/lib/museum-map-search";
import { useDemo } from "@/state/demo-store";
import { friendMapData } from "@/state/museum-map-data";

export const Route = createFileRoute("/people/$personId_/city/$countryCode/$city")({
  validateSearch: mapSearchSchema,
  loader: ({ params }) => {
    if (!samplePeople.some((p) => p.id === params.personId)) throw notFound();
    return null;
  },
  head: () => ({
    meta: [
      { title: "City — Museum map — amuse" },
      { name: "description", content: "Museums shared with you in this city (sample profile)." },
      { property: "og:title", content: "Museum map — amuse" },
      { property: "og:description", content: "Museums shared with friends in this city." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <HydrationGate>
      <FriendCity />
    </HydrationGate>
  ),
  notFoundComponent: () => (
    <Page>
      <p>This person could not be found.</p>
    </Page>
  ),
  errorComponent: () => (
    <Page>
      <p>Something went wrong loading this city.</p>
    </Page>
  ),
});

function FriendCity() {
  const { m, lang } = useMapCopy();
  const { state } = useDemo();
  const { personId, countryCode, city } = Route.useParams();
  const search = toMapSearch(Route.useSearch());
  const approved = state.following.includes(personId);
  const back = (
    <Link to="/people/$personId" params={{ personId }} search={backSearch(search)} className="font-bold hover:text-cobalt">
      {m("back")}
    </Link>
  );
  return (
    <Page className="max-w-3xl">
      <CityView
        data={approved ? friendMapData(personId, lang) : { viewer: "friend", visits: [], posts: [] }}
        countryCode={countryCode}
        citySlug={city}
        back={back}
        museumLink={(ms) =>
          ms.museum.collectionId ? (
            <Link to="/collections/$collectionId" params={{ collectionId: ms.museum.collectionId }} className="text-[13px] font-bold text-cobalt underline-offset-2 hover:underline">
              {m("open")}
            </Link>
          ) : null
        }
      />
    </Page>
  );
}
