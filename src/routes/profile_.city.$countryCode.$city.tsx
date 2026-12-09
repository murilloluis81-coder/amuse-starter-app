import { createFileRoute, Link } from "@tanstack/react-router";

import { CityView } from "@/components/amuse/museum-map/city-view";
import { useMapCopy } from "@/components/amuse/museum-map/copy";
import { HydrationGate, Page } from "@/components/amuse/ui";
import { backSearch, mapSearchSchema, toMapSearch } from "@/lib/museum-map-search";
import { useDemo } from "@/state/demo-store";
import { ownerMapData } from "@/state/museum-map-data";

export const Route = createFileRoute("/profile_/city/$countryCode/$city")({
  validateSearch: mapSearchSchema,
  head: () => ({
    meta: [
      { title: "City — Museum map — amuse" },
      { name: "description", content: "Museums you visited in this city, ranked by your ratings." },
      { property: "og:title", content: "Museum map — amuse" },
      { property: "og:description", content: "Museums visited in this city, ranked." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <HydrationGate>
      <OwnerCity />
    </HydrationGate>
  ),
});

function OwnerCity() {
  const { m, lang } = useMapCopy();
  const { state } = useDemo();
  const { countryCode, city } = Route.useParams();
  const search = toMapSearch(Route.useSearch());
  return (
    <Page className="max-w-3xl">
      <CityView
        data={ownerMapData(state, lang)}
        countryCode={countryCode}
        citySlug={city}
        back={
          <Link to="/profile" search={backSearch(search)} className="font-bold hover:text-cobalt">
            {m("back")}
          </Link>
        }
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
